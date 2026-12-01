'use client'

import { useState } from 'react'
import { login, signup } from '@/lib/actions/auth-actions'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'

interface AuthFormProps {
    mode: 'login' | 'signup'
    defaultUserType?: 'customer' | 'braider'
}

export default function AuthForm({ mode, defaultUserType = 'customer' }: AuthFormProps) {
    const [error, setError] = useState<string | null>(null)
    const [message, setMessage] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoading(true)
        setError(null)
        setMessage(null)

        const formData = new FormData(event.currentTarget)

        if (mode === 'login') {
            const result = await login(formData)
            if (result?.error) {
                setError(result.error)
                setLoading(false)
            }
        } else {
            const result = await signup(formData)
            if (result?.error) {
                setError(result.error)
                setLoading(false)
            }
            // If no error, the server action will redirect
        }
    }

    return (
        <div className="w-full max-w-md p-10 space-y-8 bg-white rounded-[32px] shadow-[0px_12px_40px_0px_rgba(0,0,0,0.08)] border border-[#E5E5E5]">
            <div className="space-y-2 text-center">
                <h1 className="text-[32px] font-bold tracking-tight text-[#141414]">
                    {mode === 'login' ? 'Welcome back' : 'Create an account'}
                </h1>
                <p className="text-[#767676] text-[16px]">
                    {mode === 'login'
                        ? 'Enter your credentials to access your account'
                        : 'Join BraidBook today and start booking'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {mode === 'login' ? (
                    <input type="hidden" name="userType" value={defaultUserType} />
                ) : null}
                {mode === 'signup' && (
                    <>
                        <div className="space-y-2">
                            <label htmlFor="fullName" className="text-[14px] font-medium text-[#141414]">Full Name</label>
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                required
                                placeholder="Jane Doe"
                                className="w-full px-4 py-3.5 bg-[#F9F9F9] border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#EF6997] focus:border-transparent outline-none transition-all placeholder:text-[#767676]"
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="userType" className="text-[14px] font-medium text-[#141414]">I am a...</label>
                            <select
                                id="userType"
                                name="userType"
                                required
                                className="w-full px-4 py-3.5 bg-[#F9F9F9] border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#EF6997] focus:border-transparent outline-none transition-all"
                            >
                                <option value="customer">Customer (looking to book)</option>
                                <option value="braider">Braider (looking to manage business)</option>
                            </select>
                        </div>
                    </>
                )}

                <div className="space-y-2">
                    <label htmlFor="email" className="text-[14px] font-medium text-[#141414]">Email Address</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="jane@example.com"
                        className="w-full px-4 py-3.5 bg-[#F9F9F9] border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#EF6997] focus:border-transparent outline-none transition-all placeholder:text-[#767676]"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="password" className="text-[14px] font-medium text-[#141414]">Password</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        placeholder="••••••••"
                        className="w-full px-4 py-3.5 bg-[#F9F9F9] border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#EF6997] focus:border-transparent outline-none transition-all placeholder:text-[#767676]"
                    />
                </div>

                {error && (
                    <div className="p-4 text-[14px] text-[#DC2626] bg-[#FEF2F2] rounded-xl border border-[#FECACA]">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="p-4 text-[14px] text-[#059669] bg-[#ECFDF5] rounded-xl border border-[#A7F3D0]">
                        {message}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 px-4 vibrant-section text-white font-semibold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center disabled:opacity-50 text-[16px]"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (mode === 'login' ? 'Sign In' : 'Sign Up')}
                </button>
            </form>

            <div className="text-center text-[15px]">
                <span className="text-[#767676]">
                    {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
                </span>
                <Link
                    href={mode === 'login' ? '/signup' : '/login'}
                    className="font-semibold text-[#141414] hover:underline"
                >
                    {mode === 'login' ? 'Sign up' : 'Log in'}
                </Link>
            </div>
        </div>
    )
}
