'use client'

import { useEffect, useRef } from 'react'
import { useChatStore } from '../../store/chatStore'
import { useSocket } from '../../hooks/useSocket'
import { useChat } from '../../hooks/useChat'
import MessageBubble from './MessageBubble'
import MessageInput from './MessageInput'

// Animated 3-dot typing bubble (like WhatsApp / Telegram)
function TypingBubble({ names }: { names: string[] }) {
    const label =
        names.length === 1
            ? names[0]
            : names.length === 2
                ? `${names[0]} & ${names[1]}`
                : `${names[0]} & ${names.length - 1} others`

    return (
        <div className="typing-bubble-enter flex items-end gap-2 px-4 pb-2">
            <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                {names[0][0].toUpperCase()}
            </div>
            <div className="flex flex-col gap-0.5">
                <span className="text-gray-500 text-xs ml-1">{label}</span>
                <div className="bg-gray-700 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5 w-fit">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                </div>
            </div>
        </div>
    )
}

export default function ChatWindow() {
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const { messages, activeConversation, user, typingUsers } = useChatStore()
    const { joinRoom, markAsRead } = useChat()

    useSocket()

    // Join room when conversation changes
    useEffect(() => {
        if (activeConversation) {
            joinRoom(activeConversation.id)
        }
    }, [activeConversation])

    // ✅ Auto mark messages as READ when chat is open
    useEffect(() => {
        if (!activeConversation || !user) return

        messages.forEach((message) => {
            // Only mark messages from the OTHER person that aren't already read
            if (message.senderId !== user.id && message.status !== 'READ') {
                markAsRead(message.id)
            }
        })
    }, [messages, activeConversation])

    // Scroll to bottom on new message or typing indicator appears
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, typingUsers])

    if (!activeConversation) {
        return (
            <div className="flex-1 flex items-center justify-center bg-gray-900">
                <div className="text-center">
                    <p className="text-6xl mb-4">💬</p>
                    <p className="text-gray-400 text-xl">
                        Select a conversation to start chatting
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex-1 flex flex-col bg-gray-900">

            {/* Header */}
            <div className="p-4 bg-gray-800 border-b border-gray-700 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                    {activeConversation.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                    <p className="text-white font-semibold">
                        {activeConversation.name || 'Chat'}
                    </p>
                    {typingUsers.length > 0 ? (
                        <div className="flex items-center gap-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                            </span>
                            <p className="text-green-400 text-xs">typing...</p>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-xs">Online</p>
                    )}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
                {messages.map((message) => (
                    <MessageBubble
                        key={message.id}
                        message={message}
                        isOwn={message.senderId === user?.id}
                    />
                ))}

                {/* Typing bubble */}
                {typingUsers.length > 0 && (
                    <TypingBubble names={typingUsers} />
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <MessageInput />
        </div>
    )
}
