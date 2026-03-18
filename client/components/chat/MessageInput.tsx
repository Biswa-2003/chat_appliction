'use client'

import { useState, useRef, useEffect } from 'react'
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react'
import { useChat } from '../../hooks/useChat'

export default function MessageInput() {
    const [message, setMessage] = useState('')
    const [showEmoji, setShowEmoji] = useState(false)
    const typingTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const emojiPickerRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const { sendMessage, sendTyping } = useChat()

    // Close emoji picker on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
                setShowEmoji(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    const onEmojiClick = (emojiData: EmojiClickData) => {
        setMessage((prev) => prev + emojiData.emoji)
        inputRef.current?.focus()
    }

    const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMessage(e.target.value)
        sendTyping(true)
        clearTimeout(typingTimeout.current)
        typingTimeout.current = setTimeout(() => sendTyping(false), 2000)
    }

    const handleSend = () => {
        if (!message.trim()) return
        sendMessage(message.trim())
        setMessage('')
        sendTyping(false)
        setShowEmoji(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    return (
        <div className="relative p-4 bg-gray-800 border-t border-gray-700">

            {/* Full emoji picker */}
            {showEmoji && (
                <div ref={emojiPickerRef} className="absolute bottom-20 left-4 z-50">
                    <EmojiPicker
                        onEmojiClick={onEmojiClick}
                        theme={'dark' as any}
                        searchPlaceholder="Search emoji..."
                        width={320}
                        height={400}
                        previewConfig={{ showPreview: false }}
                    />
                </div>
            )}

            {/* Input row */}
            <div className="flex items-center gap-3">

                {/* Emoji toggle */}
                <button
                    onClick={() => setShowEmoji(!showEmoji)}
                    className={`text-2xl p-2 rounded-full transition hover:bg-gray-700 ${showEmoji ? 'text-yellow-400 bg-gray-700' : 'text-gray-400'}`}
                    title="Emoji"
                >
                    😊
                </button>

                {/* Text input */}
                <input
                    ref={inputRef}
                    type="text"
                    value={message}
                    onChange={handleTyping}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    className="flex-1 bg-gray-700 text-white rounded-full px-5 py-3 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />

                {/* Send button */}
                <button
                    onClick={handleSend}
                    disabled={!message.trim()}
                    className={`p-3 rounded-full transition ${message.trim() ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
                    title="Send"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            </div>
        </div>
    )
}
