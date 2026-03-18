import { getSocket } from '../lib/socket'
import { useChatStore } from '../store/chatStore'

export const useReaction = () => {
    const { activeConversation, user } = useChatStore()
    const socket = getSocket()

    const addReaction = (messageId: string, emoji: string) => {
        if (!activeConversation) return
        socket.emit('add_reaction', {
            messageId,
            emoji,
            conversationId: activeConversation.id,
            action: 'ADD',
        })
    }

    const removeReaction = (messageId: string, emoji: string) => {
        if (!activeConversation) return
        socket.emit('add_reaction', {
            messageId,
            emoji,
            conversationId: activeConversation.id,
            action: 'REMOVE',
        })
    }

    const hasReacted = (reactions: any[], emoji: string): boolean => {
        if (!reactions || !user) return false
        const reaction = reactions.find((r) => r.emoji === emoji)
        if (!reaction) return false
        return reaction.users.some((u: any) => u.userId === user.id)
    }

    return { addReaction, removeReaction, hasReacted }
}
