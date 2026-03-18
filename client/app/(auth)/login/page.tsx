'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '../../../lib/axios'
import { useChatStore } from '../../../store/chatStore'

export default function LoginPage() {
    const router = useRouter()
    const setUser = useChatStore((s) => s.setUser)
    const setToken = useChatStore((s) => s.setToken)

    const [form, setForm] = useState({
        email: '',
        password: '',
    })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const res = await api.post('/api/auth/login', form)
            const { user, token } = res.data.data

            sessionStorage.setItem('token', token)
            setUser({
                id: user.id,
                username: user.username,
                email: user.email,
                avatarUrl: user.avatar_url ?? user.avatarUrl ?? null,
                isOnline: user.is_online ?? user.isOnline ?? true,
            })
            setToken(token)

            router.push('/chat')
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center">
            <div className="bg-gray-800 p-8 rounded-2xl w-full max-w-md">

                <h1 className="text-3xl font-bold text-white text-center mb-2">
                    Welcome Back 👋
                </h1>
                <p className="text-gray-400 text-center mb-8">
                    Login to continue chatting
                </p>

                {error && (
                    <div className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="text-gray-400 text-sm mb-1 block">
                            Email
                        </label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="john@gmail.com"
                        />
                    </div>

                    <div>
                        <label className="text-gray-400 text-sm mb-1 block">
                            Password
                        </label>
                        <input
                            type="password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </div>

                <p className="text-gray-400 text-center mt-6">
                    Don't have an account?{' '}
                    <Link href="/register" className="text-blue-400 hover:underline">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    )
}
