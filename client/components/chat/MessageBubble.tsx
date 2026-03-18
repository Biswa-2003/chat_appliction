'use client'

import EmojiReactionPicker from './EmojiReactionPicker'
import MessageReactions from './MessageReactions'

interface Reaction {
    emoji: string
    count: number
    users: { userId: string; username: string }[]
}

interface MessageBubbleProps {
    message: {
        id: string
        senderId: string
        content: string
        createdAt: string
        status?: 'SENT' | 'DELIVERED' | 'READ'
        reactions?: Reaction[]
    }
    isOwn: boolean
}

// ── WhatsApp-style SVG tick ──────────────────────────────────
const MessageTick = ({ status }: { status?: string }) => {
    if (status === 'READ') {
        return (
            <svg width="16" height="11" viewBox="0 0 16 11" fill="none">
                <path d="M1 5.5L5 9.5L11 1.5" stroke="#53BDEB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 5.5L9 9.5L15 1.5" stroke="#53BDEB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        )
    }
    if (status === 'DELIVERED') {
        return (
            <svg width="16" height="11" viewBox="0 0 16 11" fill="none">
                <path d="M1 5.5L5 9.5L11 1.5" stroke="#9CA3AF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 5.5L9 9.5L15 1.5" stroke="#9CA3AF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        )
    }
    return (
        <svg width="10" height="11" viewBox="0 0 10 11" fill="none">
            <path d="M1 5.5L4 8.5L9 1.5" stroke="#9CA3AF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export default function MessageBubble({ message, isOwn }: MessageBubbleProps) {
    const time = new Date(message.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    })

    return (
        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3`}>
            <div className="relative group max-w-xs lg:max-w-md">

                {/* 😊 Emoji reaction picker — appears on hover */}
                <EmojiReactionPicker
                    messageId={message.id}
                    reactions={message.reactions || []}
                    isOwn={isOwn}
                />

                {/* Message bubble */}
                <div className={`px-4 py-2 rounded-2xl ${isOwn
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-gray-700 text-white rounded-bl-none'
                    }`}>
                    <p className="text-sm break-words">{message.content}</p>
                    <div className="flex items-center justify-end gap-1 mt-1">
                        <span className="text-xs opacity-70">{time}</span>
                        {isOwn && <MessageTick status={message.status} />}
                    </div>
                </div>

                {/* Reaction pills below bubble */}
                <MessageReactions
                    messageId={message.id}
                    reactions={message.reactions || []}
                    isOwn={isOwn}
                />
            </div>
        </div>
    )
}
