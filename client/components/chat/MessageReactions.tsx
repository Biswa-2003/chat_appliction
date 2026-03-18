'use client'

import { useReaction } from '../../hooks/useReaction'

interface Reaction {
    emoji: string
    count: number
    users: { userId: string; username: string }[]
}

interface Props {
    messageId: string
    reactions: Reaction[]
    isOwn: boolean
}

export default function MessageReactions({ messageId, reactions, isOwn }: Props) {
    const { addReaction, removeReaction, hasReacted } = useReaction()

    if (!reactions || reactions.length === 0) return null

    const handleClick = (emoji: string) => {
        if (hasReacted(reactions, emoji)) removeReaction(messageId, emoji)
        else addReaction(messageId, emoji)
    }

    return (
        <div className={`flex flex-wrap gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
            {reactions.map((reaction) => (
                <button
                    key={reaction.emoji}
                    onClick={() => handleClick(reaction.emoji)}
                    title={reaction.users.map((u) => u.username).join(', ')}
                    className={`
                        flex items-center gap-1 px-2 py-0.5 rounded-full
                        text-xs border transition-all hover:scale-110 active:scale-95
                        ${hasReacted(reactions, reaction.emoji)
                            ? 'bg-blue-600/30 border-blue-500 text-white'
                            : 'bg-gray-700/80 border-gray-600 text-gray-300 hover:border-gray-400'
                        }
                    `}
                >
                    <span>{reaction.emoji}</span>
                    <span className="font-medium">{reaction.count}</span>
                </button>
            ))}
        </div>
    )
}
