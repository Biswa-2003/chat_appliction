'use client'

import { useState, useRef, useEffect } from 'react'
import { useReaction } from '../../hooks/useReaction'

const QUICK_EMOJIS = ['❤️', '😂', '😮', '😢', '👍', '🔥']

interface Props {
    messageId: string
    reactions: any[]
    isOwn: boolean
}

export default function EmojiReactionPicker({ messageId, reactions, isOwn }: Props) {
    const [showPicker, setShowPicker] = useState(false)
    const pickerRef = useRef<HTMLDivElement>(null)
    const { addReaction, removeReaction, hasReacted } = useReaction()

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
                setShowPicker(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    const handleEmoji = (emoji: string) => {
        if (hasReacted(reactions, emoji)) removeReaction(messageId, emoji)
        else addReaction(messageId, emoji)
        setShowPicker(false)
    }

    return (
        <div
            ref={pickerRef}
            className={`absolute top-0 z-10 ${isOwn ? 'right-full mr-2' : 'left-full ml-2'}`}
        >
            {/* Hover trigger button */}
            <button
                onClick={() => setShowPicker(!showPicker)}
                className="opacity-0 group-hover:opacity-100 transition-all duration-150 bg-gray-700 hover:bg-gray-600 rounded-full w-7 h-7 flex items-center justify-center text-sm shadow-md"
                title="React"
            >
                😊
            </button>

            {/* Quick emoji bar */}
            {showPicker && (
                <div className={`
                    absolute top-9 z-20
                    ${isOwn ? 'right-0' : 'left-0'}
                    bg-gray-800 border border-gray-600/60
                    rounded-2xl shadow-2xl p-2
                    flex items-center gap-1
                    backdrop-blur-sm
                `}>
                    {QUICK_EMOJIS.map((emoji) => (
                        <button
                            key={emoji}
                            onClick={() => handleEmoji(emoji)}
                            className={`
                                text-xl p-1.5 rounded-xl
                                hover:bg-gray-600 transition-all
                                hover:scale-125 active:scale-110
                                ${hasReacted(reactions, emoji) ? 'bg-blue-600/30 scale-110 ring-1 ring-blue-500' : ''}
                            `}
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
