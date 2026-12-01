'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Globe, HelpCircle, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { signup, signInWithGoogle } from '@/lib/actions/auth-actions'

type Step = 'choose-type' | 'auth-method' | 'email-form'

export default function LoginPageClient() {
    const searchParams = useSearchParams()
    const typeParam = searchParams.get('type')
    const hasUrlType = typeParam === 'customer' || typeParam === 'braider'
    const authFailed = searchParams.get('error') === 'auth_failed'

    const [step, setStep] = useState<Step>(() =>
        hasUrlType || authFailed ? 'auth-method' : 'choose-type'
    )
    const [userType, setUserType] = useState<'customer' | 'braider'>(() =>
        typeParam === 'braider' ? 'braider' : 'customer'
    )
    const [email, setEmail] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(() =>
        authFailed ? 'Google sign-in failed. Check Supabase redirect URLs and try again.' : null
    )

    const handleChooseType = (type: 'customer' | 'braider') => {
        setUserType(type)
        setStep('auth-method')
    }

    const handleGoogleSignIn = async () => {
        setLoading(true)
        await signInWithGoogle(userType)
    }

    const handleEmailContinue = () => {
        if (email) {
            setStep('email-form')
        }
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        formData.append('userType', userType)

        const result = await signup(formData)
        if (result?.error) {
            setError(result.error)
            setLoading(false)
        }
    }

    const goBack = () => {
        if (step === 'email-form') setStep('auth-method')
        else if (step === 'auth-method') setStep('choose-type')
    }

    return (
        <div className="min-h-screen flex">
            <div className="w-full lg:w-1/2 flex flex-col p-8 lg:p-16 relative">
                {step !== 'choose-type' && (
                    <button
                        onClick={goBack}
                        className="absolute top-8 left-8 p-2 hover:bg-[#F9F9F9] rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-[#141414]" />
                    </button>
                )}

                <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
                    {step === 'choose-type' && (
                        <div className="space-y-8">
                            <h1 className="text-[32px] font-bold text-[#141414] text-center">Sign up/log in</h1>

                            <div className="space-y-4">
                                <button
                                    onClick={() => handleChooseType('customer')}
                                    className="w-full p-6 border border-[#E5E5E5] rounded-xl flex items-center justify-between hover:border-[#141414] transition-colors group"
                                >
                                    <div className="text-left">
                                        <h3 className="font-semibold text-[17px] text-[#141414]">BraidBook for customers</h3>
                                        <p className="text-[15px] text-[#767676]">Book salons and spas near you</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-[#767676] group-hover:text-[#141414]" />
                                </button>

                                <button
                                    onClick={() => handleChooseType('braider')}
                                    className="w-full p-6 border border-[#E5E5E5] rounded-xl flex items-center justify-between hover:border-[#141414] transition-colors group"
                                >
                                    <div className="text-left">
                                        <h3 className="font-semibold text-[17px] text-[#141414]">BraidBook for professionals</h3>
                                        <p className="text-[15px] text-[#767676]">Manage and grow your business</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-[#767676] group-hover:text-[#141414]" />
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 'auth-method' && (
                        <div className="space-y-8">
                            <div className="text-center space-y-2">
                                <h1 className="text-[28px] font-bold text-[#141414]">
                                    {userType === 'customer' ? 'BraidBook for customers' : 'BraidBook for professionals'}
                                </h1>
                                <p className="text-[15px] text-[#767676]">
                                    Create an account or log in to {userType === 'customer' ? 'book and manage your appointments' : 'manage and grow your business'}.
                                </p>
                            </div>

                            <div className="space-y-3">
                                <button
                                    onClick={handleGoogleSignIn}
                                    disabled={loading}
                                    className="w-full p-4 border border-[#E5E5E5] rounded-full flex items-center justify-center gap-3 hover:bg-[#F9F9F9] transition-colors font-medium"
                                >
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    Continue with Google
                                </button>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex-1 h-px bg-[#E5E5E5]"></div>
                                <span className="text-[13px] text-[#767676] uppercase">or</span>
                                <div className="flex-1 h-px bg-[#E5E5E5]"></div>
                            </div>

                            <div className="space-y-4">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Email address"
                                    className="w-full p-4 border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#141414] focus:border-transparent outline-none transition-all placeholder:text-[#767676]"
                                />
                                <button
                                    onClick={handleEmailContinue}
                                    disabled={!email}
                                    className="w-full py-4 px-4 bg-[#141414] text-white font-semibold rounded-full hover:bg-[#333] transition-colors disabled:opacity-50"
                                >
                                    Continue
                                </button>
                            </div>

                            <div className="text-center">
                                <p className="text-[15px] text-[#767676]">
                                    {userType === 'customer'
                                        ? 'Have a business account?'
                                        : 'Looking to book an appointment?'}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setUserType(userType === 'customer' ? 'braider' : 'customer')
                                        setStep('auth-method')
                                    }}
                                    className="text-[#6950F3] font-medium hover:underline"
                                >
                                    {userType === 'customer'
                                        ? 'Sign in as a professional'
                                        : 'Sign in as a customer'}
                                </button>
                            </div>

                            {error && (
                                <div className="p-4 text-[14px] text-[#DC2626] bg-[#FEF2F2] rounded-xl border border-[#FECACA]">
                                    {error}
                                </div>
                            )}
                        </div>
                    )}

                    {step === 'email-form' && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="text-center space-y-2">
                                <h1 className="text-[28px] font-bold text-[#141414]">Create account</h1>
                                <p className="text-[15px] text-[#767676]">
                                    You&apos;re almost there! Create your new account for<br />
                                    <span className="font-semibold text-[#141414]">{email}</span> by completing these details
                                </p>
                            </div>

                            <input type="hidden" name="email" value={email} />

                            <div className="space-y-4">
                                <div>
                                    <label className="text-[14px] font-medium text-[#141414]">First name *</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        required
                                        className="w-full p-4 border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#141414] focus:border-transparent outline-none transition-all mt-1"
                                    />
                                </div>

                                <div>
                                    <label className="text-[14px] font-medium text-[#141414]">Last name *</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        required
                                        className="w-full p-4 border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#141414] focus:border-transparent outline-none transition-all mt-1"
                                    />
                                </div>

                                <div>
                                    <label className="text-[14px] font-medium text-[#141414]">Password *</label>
                                    <div className="relative mt-1">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            required
                                            className="w-full p-4 pr-12 border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#141414] focus:border-transparent outline-none transition-all"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#767676] hover:text-[#141414]"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-[14px] font-medium text-[#141414]">Mobile number *</label>
                                    <div className="flex gap-2 mt-1">
                                        <select className="p-4 border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#141414] focus:border-transparent outline-none">
                                            <option>+880</option>
                                            <option>+44</option>
                                            <option>+1</option>
                                        </select>
                                        <input
                                            type="tel"
                                            name="phone"
                                            required
                                            className="flex-1 p-4 border border-[#E5E5E5] rounded-xl text-[16px] focus:ring-2 focus:ring-[#141414] focus:border-transparent outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="flex items-start gap-3 cursor-pointer">
                                    <input type="checkbox" required className="mt-1 w-5 h-5 rounded border-[#E5E5E5]" />
                                    <span className="text-[14px] text-[#767676]">
                                        I agree to the <Link href="/privacy" className="text-[#6950F3] hover:underline">Privacy Policy</Link>, <Link href="/terms" className="text-[#6950F3] hover:underline">Terms of Use</Link> and <Link href="/terms" className="text-[#6950F3] hover:underline">Terms of Service</Link>
                                    </span>
                                </label>
                                <label className="flex items-start gap-3 cursor-pointer">
                                    <input type="checkbox" className="mt-1 w-5 h-5 rounded border-[#E5E5E5]" />
                                    <span className="text-[14px] text-[#767676]">
                                        I agree to receive marketing notifications with offers and news
                                    </span>
                                </label>
                            </div>

                            {error && (
                                <div className="p-4 text-[14px] text-[#DC2626] bg-[#FEF2F2] rounded-xl border border-[#FECACA]">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 px-4 bg-[#141414] text-white font-semibold rounded-full hover:bg-[#333] transition-colors disabled:opacity-50"
                            >
                                {loading ? 'Creating account...' : 'Continue'}
                            </button>
                        </form>
                    )}
                </div>

                <div className="flex items-center justify-center gap-6 text-[14px] text-[#767676]">
                    <button className="flex items-center gap-1.5 hover:text-[#141414]">
                        <Globe className="w-4 h-4" /> English
                    </button>
                    <button className="flex items-center gap-1.5 hover:text-[#141414]">
                        <HelpCircle className="w-4 h-4" /> Help and support
                    </button>
                </div>
            </div>

            <div className="hidden lg:block lg:w-1/2 relative">
                <img
                    src="/images/auth-side.png"
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                />
            </div>
        </div>
    )
}
