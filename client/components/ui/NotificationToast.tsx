'use client'

import { useEffect, useState } from 'react'

interface Toast {
    id: string
    type: 'message' | 'joined'
    senderName: string
    content: string
    avatar: string
}

export default function NotificationToast() {
    const [toasts, setToasts] = useState<Toast[]>([])

    const dismiss = (id: string) =>
        setToasts((prev) => prev.filter((t) => t.id !== id))

    const addToast = (toast: Toast) => {
        setToasts((prev) => [...prev, toast])
        setTimeout(() => dismiss(toast.id), 4500)
    }

    useEffect(() => {
        // 💬 New chat message from another user
        const onMessage = (e: CustomEvent) => {
            addToast({
                id: Date.now().toString(),
                type: 'message',
                senderName: e.detail.senderName,
                content: e.detail.content,
                avatar: e.detail.senderName?.[0]?.toUpperCase() || '?',
            })
        }

        // 🎉 New user joined
        const onJoined = (e: CustomEvent) => {
            addToast({
                id: (Date.now() + 1).toString(),
                type: 'joined',
                senderName: e.detail.username,
                content: e.detail.message,
                avatar: e.detail.username?.[0]?.toUpperCase() || '?',
            })
        }

        window.addEventListener('show_message_notification', onMessage as EventListener)
        window.addEventListener('show_notification', onJoined as EventListener)
        return () => {
            window.removeEventListener('show_message_notification', onMessage as EventListener)
            window.removeEventListener('show_notification', onJoined as EventListener)
        }
    }, [])

    if (toasts.length === 0) return null

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className="pointer-events-auto animate-slide-in flex items-center gap-3 bg-gray-800/95 backdrop-blur-sm border border-gray-600/60 text-white px-4 py-3 rounded-2xl shadow-2xl min-w-[300px] max-w-sm"
                >
                    {/* Avatar */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${toast.type === 'message' ? 'bg-blue-600' : 'bg-purple-600'}`}>
                        {toast.avatar}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-white leading-tight">
                            {toast.type === 'message' ? toast.senderName : '🎉 New member'}
                        </p>
                        <p className="text-gray-300 text-xs mt-0.5 truncate">
                            {toast.content}
                        </p>
                    </div>

                    {/* Chat bubble icon for messages */}
                    {toast.type === 'message' && (
                        <span className="text-blue-400 text-lg flex-shrink-0">💬</span>
                    )}

                    {/* Close */}
                    <button
                        onClick={() => dismiss(toast.id)}
                        className="text-gray-500 hover:text-white transition text-xl leading-none flex-shrink-0 ml-1"
                    >
                        ×
                    </button>
                </div>
            ))}
        </div>
    )
}
