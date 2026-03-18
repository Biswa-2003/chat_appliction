'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useChatStore } from '../../store/chatStore'
import api from '../../lib/axios'

export default function ConversationList() {
    const router = useRouter()
    const {
        conversations,
        setConversations,
        setActiveConversation,
        setMessages,
        activeConversation,
        user,
        onlineUsers,
        logout,
    } = useChatStore()

    const [showNewChat, setShowNewChat] = useState(false)
    const [loading, setLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState<any[]>([])
    const [searching, setSearching] = useState(false)

    useEffect(() => { fetchConversations() }, [])

    const fetchConversations = async () => {
        try {
            const res = await api.get('/api/chats')
            setConversations(res.data.data)
        } catch (error) {
            console.error('Failed to fetch conversations:', error)
        }
    }

    const handleSearch = async (query: string) => {
        setSearchQuery(query)
        if (query.trim().length < 2) { setSearchResults([]); return }
        setSearching(true)
        try {
            const res = await api.get(`/api/chats/search?q=${encodeURIComponent(query)}`)
            setSearchResults(res.data.data)
        } catch { } finally { setSearching(false) }
    }

    const openChat = async (otherUser: any) => {
        setLoading(true)
        try {
            const res = await api.post('/api/chats', { memberIds: [otherUser.id] })
            const conversation = { ...res.data.data, name: otherUser.username, members: [otherUser] }
            setActiveConversation(conversation)
            loadMessages(conversation.id)
            setShowNewChat(false)
            setSearchQuery('')
            setSearchResults([])
        } catch (error) {
            console.error('Failed to open chat:', error)
        } finally { setLoading(false) }
    }

    const loadMessages = async (conversationId: string) => {
        try {
            const res = await api.get(`/api/chats/${conversationId}/messages`)
            setMessages(res.data.data)
        } catch (error) {
            console.error('Failed to load messages:', error)
        }
    }

    const selectConversation = (conv: any) => {
        const otherMember = conv.members?.find((m: any) => m.id !== user?.id)
        const name = conv.is_group ? conv.name : otherMember?.username
        setActiveConversation({ ...conv, name })
        loadMessages(conv.id)
    }

    const handleLogout = () => {
        sessionStorage.removeItem('token')
        logout()
        router.push('/login')
    }

    const initials = user?.username?.[0]?.toUpperCase() || '?'

    return (
        <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col h-full">

            {/* ── TOP: Profile Card ─────────────────────────────── */}
            <div className="relative overflow-hidden">
                {/* Gradient banner */}
                <div className="h-16 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600" />

                {/* Avatar + info row */}
                <div className="px-4 pb-4 -mt-7 flex items-end justify-between">
                    <div className="flex items-end gap-3">
                        {/* Avatar with online ring */}
                        <div className="relative">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-xl font-black shadow-lg border-2 border-gray-800 ring-2 ring-blue-500/50">
                                {initials}
                            </div>
                            {/* Online dot */}
                            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800 flex items-center justify-center">
                                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                            </div>
                        </div>

                        {/* Username + status */}
                        <div className="mb-1">
                            <p className="text-white font-bold text-sm leading-tight">{user?.username}</p>
                            <p className="text-gray-400 text-xs truncate max-w-[130px]">{user?.email}</p>
                            <p className="text-green-400 text-xs font-medium flex items-center gap-1 mt-0.5">
                                <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                                Online
                            </p>
                        </div>
                    </div>

                    {/* Logout button */}
                    <button
                        onClick={handleLogout}
                        title="Logout"
                        className="mb-1 p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-gray-700 transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* ── Chats header + new chat button ───────────────── */}
            <div className="px-4 py-3 border-t border-b border-gray-700 flex items-center justify-between">
                <h2 className="text-white font-bold text-base flex items-center gap-2">
                    <span className="text-blue-400">💬</span> Chats
                    {conversations.length > 0 && (
                        <span className="bg-blue-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                            {conversations.length}
                        </span>
                    )}
                </h2>
                <button
                    onClick={() => { setShowNewChat(!showNewChat); setSearchQuery(''); setSearchResults([]) }}
                    className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:scale-105"
                >
                    <span className="text-base leading-none">+</span> New
                </button>
            </div>

            {/* ── Search / New Chat ────────────────────────────── */}
            {showNewChat && (
                <div className="border-b border-gray-700 p-3 bg-gray-800/50">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="🔍  Search by username or email..."
                        autoFocus
                        className="w-full bg-gray-700 text-white rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
                    />
                    <div className="mt-2 space-y-1">
                        {searching && <p className="text-gray-500 text-xs text-center py-2">Searching...</p>}
                        {!searching && searchQuery.trim().length < 2 && (
                            <p className="text-gray-500 text-xs text-center py-2">Type at least 2 characters</p>
                        )}
                        {!searching && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
                            <p className="text-gray-500 text-xs text-center py-2">No users found</p>
                        )}
                        {searchResults.map((u) => (
                            <div
                                key={u.id}
                                onClick={() => openChat(u)}
                                className="flex items-center gap-3 px-2 py-2 hover:bg-gray-700 rounded-xl cursor-pointer transition"
                            >
                                <div className="relative">
                                    <div className="w-9 h-9 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                        {u.username[0].toUpperCase()}
                                    </div>
                                    {onlineUsers.includes(u.id) && (
                                        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-gray-800" />
                                    )}
                                </div>
                                <div>
                                    <p className="text-white text-sm font-medium">{u.username}</p>
                                    <p className="text-gray-400 text-xs">{u.email}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Conversation list ────────────────────────────── */}
            <div className="flex-1 overflow-y-auto">
                {conversations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-center px-4">
                        <p className="text-4xl mb-2">💬</p>
                        <p className="text-gray-500 text-sm">No conversations yet.</p>
                        <p className="text-gray-600 text-xs mt-1">Click <strong className="text-blue-400">+ New</strong> to start chatting</p>
                    </div>
                ) : (
                    conversations.map((conv: any) => {
                        const otherMember = conv.members?.find((m: any) => m.id !== user?.id)
                        const name = conv.is_group ? conv.name : otherMember?.username
                        const isActive = activeConversation?.id === conv.id
                        const isOnline = onlineUsers.includes(otherMember?.id)

                        return (
                            <div
                                key={conv.id}
                                onClick={() => selectConversation(conv)}
                                className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all ${isActive ? 'bg-blue-600/20 border-l-2 border-blue-500' : 'hover:bg-gray-700/50 border-l-2 border-transparent'}`}
                            >
                                <div className="relative">
                                    <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                                        {name?.[0]?.toUpperCase() || '?'}
                                    </div>
                                    {isOnline && (
                                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-800" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-medium truncate text-sm">{name}</p>
                                    <p className="text-gray-400 text-xs truncate mt-0.5">
                                        {conv.last_message || 'No messages yet'}
                                    </p>
                                </div>
                                {isOnline && (
                                    <span className="text-green-400 text-xs font-medium shrink-0">
                                        Online
                                    </span>
                                )}
                            </div>
                        )
                    })
                )}
            </div>
        </div>
    )
}
