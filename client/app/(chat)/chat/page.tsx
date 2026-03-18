'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useChatStore } from '../../../store/chatStore'
import ChatWindow from '../../../components/chat/ChatWindow'
import ConversationList from '../../../components/chat/ConversationList'
import NotificationToast from '../../../components/ui/NotificationToast'
import api from '../../../lib/axios'

export default function ChatPage() {
    const router = useRouter()
    const setUser = useChatStore((s) => s.setUser)
    const user = useChatStore((s) => s.user)

    useEffect(() => {
        const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null

        if (!token) {
            router.push('/login')
            return
        }

        // Load current user
        const loadUser = async () => {
            try {
                const res = await api.get('/api/auth/me')
                const raw = res.data.data
                // Normalize snake_case DB fields → camelCase
                setUser({
                    id: raw.id,
                    username: raw.username,
                    email: raw.email,
                    avatarUrl: raw.avatar_url ?? raw.avatarUrl ?? null,
                    isOnline: raw.is_online ?? raw.isOnline ?? true,
                })
            } catch {
                router.push('/login')
            }
        }

        if (!user) loadUser()
    }, [])

    return (
        <div className="h-screen flex bg-gray-900">
            {/* 🔔 Notification Toast — always visible */}
            <NotificationToast />
            <ConversationList />
            <ChatWindow />
        </div>
    )
}
