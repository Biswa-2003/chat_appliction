import { getConsumer } from '../config/kafka'
import pool from '../config/db'
import redis from '../config/redis'
import { Server } from 'socket.io'

export const startMessageConsumer = async (io: Server) => {
    const consumer = await getConsumer('chat-group')

    await consumer.subscribe({
        topics: ['chat-messages', 'message-status', 'user-presence', 'user-joined'],
        fromBeginning: false
    })

    await consumer.run({
        eachMessage: async ({ topic, message }) => {
            const data = JSON.parse(message.value?.toString() || '{}')

            // ─────────────────────────────────
            // Handle new chat messages
            // ─────────────────────────────────
            if (topic === 'chat-messages') {
                console.log('📨 New message received from Kafka:', data)

                // 1. Save message to PostgreSQL
                await pool.query(
                    `INSERT INTO messages
            (id, conversation_id, sender_id, content, message_type, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
                    [
                        data.id,
                        data.conversationId,
                        data.senderId,
                        data.content,
                        data.messageType,
                        data.createdAt
                    ]
                )

                // 2. Cache latest message in Redis
                await redis.setex(
                    `lastMessage:${data.conversationId}`,
                    3600,
                    JSON.stringify(data)
                )

                // 3. Emit message to conversation room via Socket.io
                io.to(data.conversationId).emit('new_message', data)

                console.log('✅ Message saved to DB and emitted to room!')
            }

            // ─────────────────────────────────
            // Handle message status updates
            // ─────────────────────────────────
            if (topic === 'message-status') {
                console.log('✅ Status update from Kafka:', data)

                // Update status in PostgreSQL
                await pool.query(
                    `INSERT INTO message_status (message_id, user_id, status)
           VALUES ($1, $2, $3)
           ON CONFLICT (message_id, user_id)
           DO UPDATE SET status = $3, updated_at = NOW()`,
                    [data.messageId, data.userId, data.status]
                )

                // Emit status to conversation room
                io.to(data.conversationId).emit('message_status_updated', data)
            }

            // ─────────────────────────────────
            // Handle user presence
            // ─────────────────────────────────
            if (topic === 'user-presence') {
                console.log('🟢 Presence update from Kafka:', data)

                // Update in PostgreSQL
                await pool.query(
                    `UPDATE users
           SET is_online = $1, last_seen = $2
           WHERE id = $3`,
                    [data.isOnline, data.lastSeen, data.userId]
                )

                // Update in Redis (expires in 1 hour)
                if (data.isOnline) {
                    await redis.setex(
                        `user:online:${data.userId}`,
                        3600,
                        'true'
                    )
                } else {
                    await redis.del(`user:online:${data.userId}`)
                }

                // Broadcast presence to everyone
                io.emit('user_presence', {
                    userId: data.userId,
                    isOnline: data.isOnline,
                    lastSeen: data.lastSeen
                })
            }

            // ─────────────────────────────────
            // Handle new user joined
            // ─────────────────────────────────
            if (topic === 'user-joined') {
                console.log('🎉 New user joined:', data)

                // Broadcast to ALL online users
                io.emit('user_joined_notification', {
                    userId: data.userId,
                    username: data.username,
                    joinedAt: data.joinedAt,
                    message: `🎉 ${data.username} just joined ChatApp!`
                })
            }
        }
    })
}
