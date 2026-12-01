'use client'

import { useState } from 'react'
import AvatarCircle from '../AvatarCircle'
import { Search, BarChart2, Bell } from 'lucide-react'
import UserMenu from '../menus/UserMenu'
import SearchModal from './SearchModal'
import type { CalendarAppointment } from './types'

interface SearchClient {
    id: string
    name: string
    email?: string | null
}

interface TopHeaderProps {
    userName?: string
    userAvatar?: string
    showSetupBanner?: boolean
    clients?: SearchClient[]
    upcomingAppointments?: CalendarAppointment[]
    onPerformanceInsightsClick?: () => void
    onNotificationsClick?: () => void
    onLogout?: () => void
    demoMode?: boolean
}

export default function TopHeader({
    userName = 'Braider',
    userAvatar,
    showSetupBanner = true,
    clients = [],
    upcomingAppointments = [],
    onPerformanceInsightsClick,
    onNotificationsClick,
    onLogout,
    demoMode = false,
}: TopHeaderProps) {
    const [showUserMenu, setShowUserMenu] = useState(false)
    const [showSearch, setShowSearch] = useState(false)

    return (
        <>
            <header className="h-14 bg-[#0f0f10] border-b border-white/10 flex items-center justify-between px-4 text-white relative z-50">
                {/* Logo */}
                <div className="flex items-center">
                    <span className="text-xl font-bold text-white tracking-tight">braidbook</span>
                </div>

                {/* Right section */}
                <div className="flex items-center gap-3">
                    {/* Continue setup button */}
                    {showSetupBanner && (
                        <button className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors">
                            <Bell className="w-4 h-4" />
                            Continue setup
                            <span className="ml-1">›</span>
                        </button>
                    )}

                    {/* Search - opens modal */}
                    <button
                        onClick={() => setShowSearch(true)}
                        className="w-9 h-9 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors"
                    >
                        <Search className="w-5 h-5 text-white/65" />
                    </button>

                    {/* Performance Insights / Analytics */}
                    <button
                        onClick={onPerformanceInsightsClick}
                        className="w-9 h-9 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors"
                    >
                        <BarChart2 className="w-5 h-5 text-white/65" />
                    </button>

                    {/* Notifications */}
                    <button
                        onClick={onNotificationsClick}
                        className="w-9 h-9 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors relative"
                    >
                        <Bell className="w-5 h-5 text-white/65" />
                    </button>

                    {/* User avatar */}
                    <div className="relative">
                        <button
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            className="relative"
                        >
                            <AvatarCircle name={userName} src={userAvatar} />
                        </button>

                        <UserMenu
                            isOpen={showUserMenu}
                            userName={userName}
                            userAvatar={userAvatar}
                            onClose={() => setShowUserMenu(false)}
                            onLogout={onLogout}
                            demoMode={demoMode}
                        />
                    </div>
                </div>
            </header>

            {/* Search Modal */}
            <SearchModal
                isOpen={showSearch}
                onClose={() => setShowSearch(false)}
                clients={clients}
                upcomingAppointments={upcomingAppointments}
            />
        </>
    )
}
