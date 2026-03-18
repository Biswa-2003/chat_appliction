import pool from '../../config/db'

// ─────────────────────────────────
// Create a new conversation
// ─────────────────────────────────
export const createConversation = async (
    createdBy: string,
    memberIds: string[],
    name?: string,
    isGroup: boolean = false
) => {
    const client = await pool.connect()

    try {
        await client.query('BEGIN')

        // Create conversation
        const convResult = await client.query(
            `INSERT INTO conversations (name, is_group, created_by)
       VALUES ($1, $2, $3)
       RETURNING *`,
            [name || null, isGroup, createdBy]
        )

        const conversation = convResult.rows[0]

        // Add all members including creator
        const allMembers = [...new Set([createdBy, ...memberIds])]

        for (const memberId of allMembers) {
            await client.query(
                `INSERT INTO conversation_members
          (conversation_id, user_id, is_admin)
         VALUES ($1, $2, $3)`,
                [conversation.id, memberId, memberId === createdBy]
            )
        }

        await client.query('COMMIT')

        return conversation
    } catch (error) {
        await client.query('ROLLBACK')
        throw error
    } finally {
        client.release()
    }
}

// ─────────────────────────────────
// Get all conversations of a user
// ─────────────────────────────────
export const getUserConversations = async (userId: string) => {
    const result = await pool.query(
        `SELECT
       c.id,
       c.name,
       c.is_group,
       c.created_at,
       -- Get last message
       (SELECT content FROM messages m
        WHERE m.conversation_id = c.id
        ORDER BY m.created_at DESC
        LIMIT 1) as last_message,
       -- Get last message time
       (SELECT created_at FROM messages m
        WHERE m.conversation_id = c.id
        ORDER BY m.created_at DESC
        LIMIT 1) as last_message_time,
       -- Get members
       json_agg(
         json_build_object(
           'id',        u.id,
           'username',  u.username,
           'avatarUrl', u.avatar_url,
           'isOnline',  u.is_online
         )
       ) as members
     FROM conversations c
     JOIN conversation_members cm ON cm.conversation_id = c.id
     JOIN users u ON u.id = cm.user_id
     WHERE c.id IN (
       SELECT conversation_id
       FROM conversation_members
       WHERE user_id = $1
     )
     GROUP BY c.id
     ORDER BY last_message_time DESC NULLS LAST`,
        [userId]
    )

    return result.rows
}

// ─────────────────────────────────
// Get all messages of a conversation
// ─────────────────────────────────
export const getConversationMessages = async (
    conversationId: string,
    userId: string
) => {
    // Check if user is member of this conversation
    const memberCheck = await pool.query(
        `SELECT id FROM conversation_members
     WHERE conversation_id = $1 AND user_id = $2`,
        [conversationId, userId]
    )

    if (memberCheck.rows.length === 0) {
        throw new Error('You are not a member of this conversation')
    }

    const result = await pool.query(
        `SELECT
       m.id,
       m.conversation_id,
       m.sender_id,
       m.content,
       m.message_type,
       m.is_deleted,
       m.created_at,
       u.username   as sender_username,
       u.avatar_url as sender_avatar,
       -- Get message status
       (SELECT status FROM message_status ms
        WHERE ms.message_id = m.id
        AND ms.user_id = $2
        LIMIT 1) as status
     FROM messages m
     JOIN users u ON u.id = m.sender_id
     WHERE m.conversation_id = $1
     ORDER BY m.created_at ASC`,
        [conversationId, userId]
    )

    return result.rows
}

// ─────────────────────────────────
// Get all users (to start new chat)
// ─────────────────────────────────
export const getAllUsers = async (currentUserId: string) => {
    const result = await pool.query(
        `SELECT id, username, email, avatar_url, is_online, last_seen
     FROM users
     WHERE id != $1
     ORDER BY username ASC`,
        [currentUserId]
    )

    return result.rows
}

// ─────────────────────────────────
// Search users by username or email
// ─────────────────────────────────
export const searchUsers = async (
    query: string,
    currentUserId: string
) => {
    const result = await pool.query(
        `SELECT id, username, email, avatar_url, is_online, last_seen
     FROM users
     WHERE (
       LOWER(username) LIKE LOWER($1)
       OR
       LOWER(email) LIKE LOWER($1)
     )
     AND id != $2
     ORDER BY username ASC
     LIMIT 10`,
        [`%${query}%`, currentUserId]
    )

    return result.rows
}
