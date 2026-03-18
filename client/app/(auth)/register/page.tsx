'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '../../../lib/axios'

export default function RegisterPage() {
    const router = useRouter()

    const [form, setForm] = useState({
        username: '',
        email: '',
        password: '',
    })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess('')

        try {
            await api.post('/api/auth/register', form)

            setSuccess('Account created! Redirecting to login...')
            setTimeout(() => {
                router.push('/login')
            }, 1500)
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center">
            <div className="bg-gray-800 p-8 rounded-2xl w-full max-w-md">

                <h1 className="text-3xl font-bold text-white text-center mb-2">
                    Create Account 🚀
                </h1>
                <p className="text-gray-400 text-center mb-8">
                    Start chatting with your friends
                </p>

                {error && (
                    <div className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-500/20 text-green-400 p-3 rounded-lg mb-4">
                        ✅ {success}
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="text-gray-400 text-sm mb-1 block">
                            Username
                        </label>
                        <input
                            type="text"
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="biswajit"
                        />
                    </div>

                    <div>
                        <label className="text-gray-400 text-sm mb-1 block">
                            Email
                        </label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="biswajit@gmail.com"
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
                        {loading ? 'Creating account...' : 'Register'}
                    </button>
                </div>

                <p className="text-gray-400 text-center mt-6">
                    Already have an account?{' '}
                    <Link href="/login" className="text-blue-400 hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    )
}
