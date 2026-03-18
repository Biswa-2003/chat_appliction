import { Server, Socket } from 'socket.io'
import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import pool from '../../config/db'

interface AuthSocket extends Socket {
    user?: {
        id: string
        email: string
        username: string
    }
}

// JWT auth middleware for socket
const socketAuthMiddleware = (socket: AuthSocket, next: Function) => {
    try {
        const token = socket.handshake.auth.token

        if (!token) {
            return next(new Error('Authentication error - no token'))
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET as string
        ) as { id: string; email: string; username: string }

        socket.user = decoded
        next()
    } catch (err) {
        next(new Error('Authentication error - invalid token'))
    }
}

export const initializeSocket = (io: Server) => {

    io.use(socketAuthMiddleware)

    io.on('connection', async (socket: AuthSocket) => {
        const user = socket.user!
        console.log(`✅ User connected: ${user.username} (${socket.id})`)

        // Broadcast online status
        io.emit('user_presence', { userId: user.id, isOnline: true })

        // Update user online status in DB (best-effort)
        pool.query(
            `UPDATE users SET is_online = true, last_seen = NOW() WHERE id = $1`,
            [user.id]
        ).catch(() => { })

        // ─────────────────────────────────
        // Join a conversation room
        // ─────────────────────────────────
        socket.on('join_room', (conversationId: string) => {
            socket.join(conversationId)
            console.log(`${user.username} joined room: ${conversationId}`)
            socket.emit('joined_room', { conversationId })
        })

        // ─────────────────────────────────
        // Leave a conversation room
        // ─────────────────────────────────
        socket.on('leave_room', (conversationId: string) => {
            socket.leave(conversationId)
            console.log(`${user.username} left room: ${conversationId}`)
        })

        // ─────────────────────────────────
        // Send a message — save to DB, broadcast via Socket.io
        // ─────────────────────────────────
        socket.on('send_message', async (data: {
            conversationId: string
            content: string
            messageType?: string
        }) => {
            try {
                const message = {
                    id: uuidv4(),
                    conversationId: data.conversationId,
                    senderId: user.id,
                    senderUsername: user.username,
                    content: data.content,
                    messageType: data.messageType || 'TEXT',
                    createdAt: new Date().toISOString(),
                    status: 'SENT'
                }

                // Save message directly to PostgreSQL
                await pool.query(
                    `INSERT INTO messages
            (id, conversation_id, sender_id, content, message_type, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
                    [
                        message.id,
                        message.conversationId,
                        message.senderId,
                        message.content,
                        message.messageType,
                        message.createdAt
                    ]
                )

                // Broadcast to conversation room via Socket.io
                io.to(message.conversationId).emit('new_message', message)

                console.log(`📨 Message saved & sent by ${user.username}`)
            } catch (error) {
                console.error('❌ Error sending message:', error)
                socket.emit('error', { message: 'Failed to send message' })
            }
        })

        // ─────────────────────────────────
        // Typing indicator
        // ─────────────────────────────────
        socket.on('typing', (data: { conversationId: string; isTyping: boolean }) => {
            socket.to(data.conversationId).emit('user_typing', {
                userId: user.id,
                username: user.username,
                isTyping: data.isTyping
            })
        })

        // ─────────────────────────────────
        // Message delivered (receiver's device received it)
        // ─────────────────────────────────
        socket.on('message_delivered', async (data: { messageId: string; conversationId: string }) => {
            try {
                await pool.query(
                    `INSERT INTO message_status (message_id, user_id, status)
                     VALUES ($1, $2, 'DELIVERED'::"DeliveryStatus")
                     ON CONFLICT (message_id, user_id)
                     DO UPDATE SET status = CASE
                       WHEN message_status.status = 'READ'::"DeliveryStatus" THEN 'READ'::"DeliveryStatus"
                       ELSE 'DELIVERED'::"DeliveryStatus"
                     END, updated_at = NOW()`,
                    [data.messageId, user.id]
                )
                // Broadcast to all in room so sender's tick updates to ✓✓
                io.to(data.conversationId).emit('message_status_updated', {
                    messageId: data.messageId,
                    userId: user.id,
                    conversationId: data.conversationId,
                    status: 'DELIVERED'
                })
            } catch (err) {
                console.error('Error marking delivered:', err)
            }
        })

        // ─────────────────────────────────
        // Message read (receiver opened chat)
        // ─────────────────────────────────
        socket.on('message_read', async (data: { messageId: string; conversationId: string }) => {
            try {
                await pool.query(
                    `INSERT INTO message_status (message_id, user_id, status)
                     VALUES ($1, $2, 'READ'::"DeliveryStatus")
                     ON CONFLICT (message_id, user_id)
                     DO UPDATE SET status = 'READ'::"DeliveryStatus", updated_at = NOW()`,
                    [data.messageId, user.id]
                )
                // Broadcast to all in room so sender's tick updates to 💙✓✓
                io.to(data.conversationId).emit('message_status_updated', {
                    messageId: data.messageId,
                    userId: user.id,
                    conversationId: data.conversationId,
                    status: 'READ'
                })
            } catch (err) {
                console.error('Error marking read:', err)
            }
        })

        // ─────────────────────────────────
        // Emoji reaction (add or remove)
        // ─────────────────────────────────
        socket.on('add_reaction', async (data: {
            messageId: string
            emoji: string
            conversationId: string
            action: 'ADD' | 'REMOVE'
        }) => {
            try {
                if (data.action === 'ADD') {
                    await pool.query(
                        `INSERT INTO message_reactions (message_id, user_id, emoji)
                         VALUES ($1, $2, $3)
                         ON CONFLICT (message_id, user_id, emoji) DO NOTHING`,
                        [data.messageId, user.id, data.emoji]
                    )
                } else {
                    await pool.query(
                        `DELETE FROM message_reactions
                         WHERE message_id = $1 AND user_id = $2 AND emoji = $3`,
                        [data.messageId, user.id, data.emoji]
                    )
                }

                // Get updated reaction counts with user lists
                const result = await pool.query(
                    `SELECT
                        mr.emoji,
                        COUNT(*)::int AS count,
                        json_agg(json_build_object(
                            'userId',   mr.user_id,
                            'username', u.username
                        )) AS users
                     FROM message_reactions mr
                     JOIN users u ON u.id = mr.user_id
                     WHERE mr.message_id = $1
                     GROUP BY mr.emoji
                     ORDER BY count DESC`,
                    [data.messageId]
                )

                // Broadcast updated reactions to everyone in the room
                io.to(data.conversationId).emit('reaction_updated', {
                    messageId: data.messageId,
                    reactions: result.rows,
                })

                console.log(`${user.username} ${data.action === 'ADD' ? 'reacted' : 'removed'} ${data.emoji}`)
            } catch (err) {
                console.error('Error processing reaction:', err)
            }
        })

        // ─────────────────────────────────
        // Disconnect
        // ─────────────────────────────────
        socket.on('disconnect', () => {
            console.log(`❌ User disconnected: ${user.username}`)
            io.emit('user_presence', { userId: user.id, isOnline: false })

            pool.query(
                `UPDATE users SET is_online = false, last_seen = NOW() WHERE id = $1`,
                [user.id]
            ).catch(() => { })
        })
    })
}
