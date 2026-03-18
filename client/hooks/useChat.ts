import { getSocket } from '../lib/socket'
import { useChatStore } from '../store/chatStore'

export const useChat = () => {
    const { activeConversation, user } = useChatStore()
    const socket = getSocket()

    const joinRoom = (conversationId: string) => {
        socket.emit('join_room', conversationId)
    }

    const sendMessage = (content: string) => {
        if (!activeConversation) return

        socket.emit('send_message', {
            conversationId: activeConversation.id,
            content,
            messageType: 'TEXT',
        })
    }

    const sendTyping = (isTyping: boolean) => {
        if (!activeConversation) return

        socket.emit('typing', {
            conversationId: activeConversation.id,
            isTyping,
        })
    }

    const markAsRead = (messageId: string) => {
        if (!activeConversation) return

        socket.emit('message_read', {
            messageId,
            conversationId: activeConversation.id,
        })
    }

    return {
        joinRoom,
        sendMessage,
        sendTyping,
        markAsRead,
    }
}
