'use client'

import AvatarCircle from '../AvatarCircle'
import { User, Settings, HelpCircle, Globe, LogOut, ChevronRight, Mail } from 'lucide-react'

interface UserMenuProps {
    isOpen: boolean
    userName: string
    userEmail?: string
    userAvatar?: string
    onClose: () => void
    onMyProfile?: () => void
    onPersonalSettings?: () => void
    onHelpAndSupport?: () => void
    onLogout?: () => void
    demoMode?: boolean
}

export default function UserMenu({
    isOpen,
    userName,
    userEmail,
    userAvatar,
    onClose,
    onMyProfile,
    onPersonalSettings,
    onHelpAndSupport,
    onLogout,
    demoMode = false,
}: UserMenuProps) {
    if (!isOpen) return null

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40"
                onClick={onClose}
            />

            {/* Menu */}
            <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-white/10 bg-[#1b1b1d] py-2 text-white shadow-[0_16px_48px_rgba(0,0,0,0.45)] z-50">
                {/* User profile header */}
                <div className="px-4 py-3 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <AvatarCircle name={userName} src={userAvatar} sizeClass="w-10 h-10" />
                        <div>
                            <p className="text-sm font-semibold text-white">{userName}</p>
                            <p className="text-xs text-white/50">{userEmail || 'No reviews yet'}</p>
                        </div>
                    </div>
                </div>

                {!demoMode ? (
                    <button className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/6 transition-colors border-b border-white/10">
                        <div className="flex items-center gap-3">
                            <Mail className="w-5 h-5 text-white/45" />
                            <div className="text-left">
                                <p className="text-sm font-medium text-white">Verify your email address</p>
                                <p className="text-xs text-white/50">Secure your account</p>
                            </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-white/40" />
                    </button>
                ) : null}

                {/* Menu items */}
                <button
                    onClick={() => { onMyProfile?.(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/6 transition-colors text-left"
                >
                    <User className="w-5 h-5 text-white/45" />
                    <span className="text-sm text-white/90">My profile</span>
                </button>

                <button
                    onClick={() => { onPersonalSettings?.(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/6 transition-colors text-left"
                >
                    <Settings className="w-5 h-5 text-white/45" />
                    <span className="text-sm text-white/90">Personal settings</span>
                </button>

                <button
                    onClick={() => { onHelpAndSupport?.(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/6 transition-colors text-left"
                >
                    <HelpCircle className="w-5 h-5 text-white/45" />
                    <span className="text-sm text-white/90">Help and support</span>
                </button>

                <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/6 transition-colors text-left">
                    <Globe className="w-5 h-5 text-white/45" />
                    <span className="text-sm text-white/90">English us</span>
                </button>

                <div className="my-1 border-t border-white/10" />

                <button
                    onClick={() => { onLogout?.(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/6 transition-colors text-left"
                >
                    <LogOut className="w-5 h-5 text-white/45" />
                    <span className="text-sm text-white/90">Log out</span>
                </button>
            </div>
        </>
    )
}
