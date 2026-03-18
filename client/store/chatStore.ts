import { create } from 'zustand'

interface User {
    id: string
    username: string
    email: string
    avatarUrl: string | null
    isOnline: boolean
}

interface Reaction {
    emoji: string
    count: number
    users: { userId: string; username: string }[]
}

interface Message {
    id: string
    conversationId: string
    senderId: string
    senderUsername?: string
    content: string
    messageType: string
    createdAt: string
    status?: 'SENT' | 'DELIVERED' | 'READ'
    reactions?: Reaction[]
}

interface Conversation {
    id: string
    name: string | null
    isGroup: boolean
    lastMessage: string | null
    members: User[]
}

interface ChatStore {
    // Auth
    user: User | null
    token: string | null
    setUser: (user: User) => void
    setToken: (token: string) => void
    logout: () => void

    // Conversations
    conversations: Conversation[]
    activeConversation: Conversation | null
    setConversations: (convs: Conversation[]) => void
    setActiveConversation: (conv: Conversation) => void

    // Messages
    messages: Message[]
    setMessages: (messages: any[]) => void
    addMessage: (message: Message) => void
    updateMessageStatus: (messageId: string, status: 'SENT' | 'DELIVERED' | 'READ') => void
    updateMessageReactions: (messageId: string, reactions: Reaction[]) => void

    // Typing
    typingUsers: string[]
    setTyping: (username: string, isTyping: boolean) => void

    // Online users
    onlineUsers: string[]
    setUserOnline: (userId: string) => void
    setUserOffline: (userId: string) => void
}

export const useChatStore = create<ChatStore>((set) => ({
    // Auth
    user: null,
    token: null,
    setUser: (user) => set({ user }),
    setToken: (token) => set({ token }),
    logout: () => set({ user: null, token: null }),

    // Conversations
    conversations: [],
    activeConversation: null,
    setConversations: (conversations) => set({ conversations }),
    setActiveConversation: (activeConversation) => set({ activeConversation }),

    // Messages
    messages: [],
    setMessages: (messages) => set({
        messages: messages.map((m: any) => ({
            id: m.id,
            conversationId: m.conversationId ?? m.conversation_id,
            senderId: m.senderId ?? m.sender_id,
            senderUsername: m.senderUsername ?? m.sender_username,
            content: m.content,
            messageType: m.messageType ?? m.message_type,
            createdAt: m.createdAt ?? m.created_at,
            status: m.status ?? 'SENT',
            reactions: m.reactions ?? [],
        }))
    }),
    addMessage: (message) => set((state) => ({
        messages: [...state.messages, message]
    })),
    updateMessageStatus: (messageId, status) =>
        set((state) => ({
            messages: state.messages.map((msg) =>
                msg.id === messageId ? { ...msg, status } : msg
            )
        })),
    updateMessageReactions: (messageId, reactions) =>
        set((state) => ({
            messages: state.messages.map((msg) =>
                msg.id === messageId ? { ...msg, reactions } : msg
            )
        })),

    // Typing
    typingUsers: [],
    setTyping: (username, isTyping) => set((state) => ({
        typingUsers: isTyping
            ? [...state.typingUsers, username]
            : state.typingUsers.filter((u) => u !== username)
    })),

    // Online users
    onlineUsers: [],
    setUserOnline: (userId) => set((state) => ({
        onlineUsers: [...new Set([...state.onlineUsers, userId])]
    })),
    setUserOffline: (userId) => set((state) => ({
        onlineUsers: state.onlineUsers.filter((id) => id !== userId)
    })),
}))
