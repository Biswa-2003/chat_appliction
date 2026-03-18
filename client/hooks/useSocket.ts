import { useEffect } from 'react'
import { getSocket } from '../lib/socket'
import { useChatStore } from '../store/chatStore'

export const useSocket = () => {
    const {
        addMessage,
        setTyping,
        setUserOnline,
        setUserOffline,
        updateMessageStatus,
        updateMessageReactions,
        user,
    } = useChatStore()

    useEffect(() => {
        const socket = getSocket()

        // 📨 Receive new message
        socket.on('new_message', (message) => {
            console.log('📨 New message:', message)
            addMessage(message)

            // 🔔 Show popup notification only for messages from OTHER people
            if (message.senderId !== user?.id) {
                window.dispatchEvent(
                    new CustomEvent('show_message_notification', {
                        detail: {
                            senderName: message.senderUsername || 'Someone',
                            content: message.content,
                        }
                    })
                )
            }

            // Tell sender the message was delivered
            socket.emit('message_delivered', {
                messageId: message.id,
                conversationId: message.conversationId,
            })
        })

        // ⌨️ Typing indicator
        socket.on('user_typing', ({ username, isTyping }) => {
            setTyping(username, isTyping)
        })

        // 🟢 Online/offline presence
        socket.on('user_presence', ({ userId, isOnline }) => {
            if (isOnline) setUserOnline(userId)
            else setUserOffline(userId)
        })

        // ✅ Tick status update
        socket.on('message_status_updated', (data) => {
            updateMessageStatus(data.messageId, data.status)
        })

        // 😊 Emoji reaction updated
        socket.on('reaction_updated', (data) => {
            console.log('😊 Reaction:', data)
            updateMessageReactions(data.messageId, data.reactions)
        })

        // 🎉 New user joined notification
        socket.on('user_joined_notification', (data) => {
            window.dispatchEvent(
                new CustomEvent('show_notification', {
                    detail: { message: data.message, username: data.username }
                })
            )
        })

        return () => {
            socket.off('new_message')
            socket.off('user_typing')
            socket.off('user_presence')
            socket.off('message_status_updated')
            socket.off('reaction_updated')
            socket.off('user_joined_notification')
        }
    }, [])
}
