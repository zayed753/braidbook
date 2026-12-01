'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { updateCustomerProfile } from '@/lib/actions/customer-actions'
import {
    Search, Calendar, Heart, Clock, MapPin, Star,
    ChevronRight, Bell, User, Settings, LogOut, X,
    CreditCard, MessageSquare
} from 'lucide-react'

export interface Appointment {
    id: string
    start_time: string
    end_time: string
    status: string
    total_price: number
    deposit_amount: number
    deposit_paid: boolean
    service: {
        id: string
        name: string
        price: number
        duration: number
    }
    braider: {
        profile_id: string
        full_name: string
        business_name: string | null
        avatar_url: string | null
        phone: string | null
    }
}

export interface Braider {
    profile_id: string
    full_name: string
    business_name: string | null
    avatar_url: string | null
    bio: string | null
    categories?: string[]
}

interface Profile {
    profile_id: string
    full_name: string
    email: string
    avatar_url: string | null
}

interface CustomerDashboardLayoutProps {
    profile: Profile
    upcomingAppointments: Appointment[]
    pastAppointments: Appointment[]
    favorites: Braider[]
    featuredBraiders: Braider[]
    favoriteRatings?: Record<string, { rating: string; reviewCount: number }>
    demoMode?: boolean
}

export default function CustomerDashboardLayout({
    profile,
    upcomingAppointments,
    pastAppointments,
    favorites,
    featuredBraiders,
    favoriteRatings = {},
    demoMode = false,
}: CustomerDashboardLayoutProps) {
    const router = useRouter()
    const [, startProfileTransition] = useTransition()
    type TabId = 'home' | 'appointments' | 'favorites' | 'profile'
    const [activeTab, setActiveTab] = useState<TabId>('home')
    const [showUserMenu, setShowUserMenu] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [manageAppointmentId, setManageAppointmentId] = useState<string | null>(null)
    const [manageAction, setManageAction] = useState<'reschedule' | 'cancel' | null>(null)
    const [profileName, setProfileName] = useState(profile.full_name)

    const handleLogout = async () => {
        if (demoMode) {
            sessionStorage.removeItem('braidbook_demo')
            router.push('/')
            return
        }

        await fetch('/api/auth/signout', { method: 'POST' })
        router.push('/')
    }

    const goToMarketplace = (query?: string) => {
        const params = new URLSearchParams()
        if (query?.trim()) {
            params.set('location', query.trim())
        }
        router.push(params.toString() ? `/search?${params.toString()}` : '/search')
    }

    const handleProfileSave = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (demoMode) {
            toast.success('Profile saved (demo preview)')
            return
        }

        const formData = new FormData(event.currentTarget)
        startProfileTransition(async () => {
            const result = await updateCustomerProfile(formData)
            if (result.success) {
                toast.success('Profile updated')
                setProfileName(formData.get('full_name') as string)
            } else {
                toast.error(result.error ?? 'Could not save profile')
            }
        })
    }

    const confirmManageAppointment = () => {
        toast.success(manageAction === 'cancel' ? 'Cancellation request recorded for demo' : 'Reschedule request sent to the studio')
        setManageAppointmentId(null)
        setManageAction(null)
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        })
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'bg-green-100 text-green-700'
            case 'pending': return 'bg-yellow-100 text-yellow-700'
            case 'cancelled': return 'bg-red-100 text-red-700'
            case 'completed': return 'bg-gray-100 text-gray-700'
            default: return 'bg-gray-100 text-gray-700'
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
                <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-pink-500 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-sm">B</span>
                        </div>
                        <span className="text-xl font-bold text-gray-900">BraidBook</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center">
                            <Bell className="w-5 h-5 text-gray-600" />
                        </button>
                        <div className="relative">
                            <button
                                onClick={() => setShowUserMenu(!showUserMenu)}
                                className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold"
                            >
                                {profile.avatar_url ? (
                                    <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full rounded-full object-cover" />
                                ) : (
                                    profile.full_name?.charAt(0).toUpperCase()
                                )}
                            </button>

                            {showUserMenu && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                                    <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                                        <div className="px-4 py-3 border-b border-gray-100">
                                            <p className="font-medium text-gray-900">{profile.full_name}</p>
                                            <p className="text-sm text-gray-500">{profile.email}</p>
                                        </div>
                                        <button
                                            onClick={() => { setActiveTab('profile'); setShowUserMenu(false) }}
                                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left"
                                        >
                                            <Settings className="w-5 h-5 text-gray-400" />
                                            <span className="text-sm text-gray-700">Settings</span>
                                        </button>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left"
                                        >
                                            <LogOut className="w-5 h-5 text-gray-400" />
                                            <span className="text-sm text-gray-700">Sign out</span>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="max-w-6xl mx-auto px-4">
                    <nav className="flex items-center gap-8">
                        {([
                            { id: 'home', label: 'Home', icon: Search },
                            { id: 'appointments', label: 'Appointments', icon: Calendar },
                            { id: 'favorites', label: 'Favorites', icon: Heart },
                            { id: 'profile', label: 'Profile', icon: User },
                        ] as const satisfies ReadonlyArray<{ id: TabId; label: string; icon: typeof Search }>).map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 py-4 border-b-2 transition-colors ${activeTab === tab.id
                                        ? 'border-orange-500 text-orange-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                <tab.icon className="w-4 h-4" />
                                <span className="text-sm font-medium">{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-4 py-8">
                {activeTab === 'home' && (
                    <div className="space-y-8">
                        {/* Search Section */}
                        <div className="bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl p-8 text-white">
                            <h1 className="text-3xl font-bold mb-2">Find Your Perfect Braider</h1>
                            <p className="text-white/80 mb-6">Discover talented braiders and book your next style</p>
                            <button
                                type="button"
                                onClick={() => goToMarketplace()}
                                className="relative block max-w-xl w-full text-left"
                            >
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <span className="block w-full pl-12 pr-4 py-4 rounded-xl bg-white text-gray-500">
                                    Tap to search braiders and studios
                                </span>
                            </button>
                            <form
                                className="relative mt-3 block max-w-xl w-full"
                                onSubmit={(event) => {
                                    event.preventDefault()
                                    goToMarketplace(searchQuery)
                                }}
                            >
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    value={searchQuery}
                                    onChange={(event) => setSearchQuery(event.target.value)}
                                    placeholder="City or studio name..."
                                    className="w-full pl-12 pr-4 py-4 rounded-xl bg-white text-gray-900 outline-none ring-orange-200 focus:ring-2"
                                />
                            </form>
                        </div>

                        {/* Upcoming Appointments */}
                        {upcomingAppointments.length > 0 && (
                            <section>
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-gray-900">Upcoming Appointments</h2>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('appointments')}
                                            className="text-sm text-orange-600 hover:text-orange-700"
                                        >
                                        View All
                                    </button>
                                </div>
                                <div className="grid gap-4">
                                    {upcomingAppointments.slice(0, 2).map((apt) => (
                                        <div key={apt.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between hover:shadow-md transition-shadow">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center">
                                                    <Calendar className="w-6 h-6 text-orange-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900">{apt.service?.name}</h3>
                                                    <p className="text-sm text-gray-500">with {apt.braider?.business_name || apt.braider?.full_name}</p>
                                                    <p className="text-sm text-orange-600 font-medium mt-1">
                                                        {formatDate(apt.start_time)}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                                                    {apt.status}
                                                </span>
                                                <p className="text-lg font-bold text-gray-900 mt-2">${apt.total_price}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Featured Braiders */}
                        <section>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-900">Featured Braiders</h2>
                                <button
                                    type="button"
                                    onClick={() => goToMarketplace()}
                                    className="text-sm text-orange-600 hover:text-orange-700"
                                >
                                    View All
                                </button>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                {featuredBraiders.map((braider) => (
                                    <div key={braider.profile_id} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow cursor-pointer">
                                        <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-3">
                                            {braider.avatar_url ? (
                                                <img src={braider.avatar_url} alt={braider.full_name} className="w-full h-full rounded-full object-cover" />
                                            ) : (
                                                braider.full_name?.charAt(0)
                                            )}
                                        </div>
                                        <h3 className="font-semibold text-gray-900 text-center">{braider.business_name || braider.full_name}</h3>
                                        <div className="flex items-center justify-center gap-1 text-yellow-500 mt-1">
                                            <Star className="w-4 h-4 fill-current" />
                                            <span className="text-sm text-gray-600">New</span>
                                        </div>
                                        {braider.bio && (
                                            <p className="text-xs text-gray-500 text-center mt-2 line-clamp-2">{braider.bio}</p>
                                        )}
                                        <Link
                                            href={`/book/${braider.profile_id}`}
                                            className="w-full mt-4 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors block text-center"
                                        >
                                            View Profile
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}

                {activeTab === 'appointments' && (
                    <div className="space-y-6">
                        <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>

                        {/* Upcoming */}
                        <section>
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming</h2>
                            {upcomingAppointments.length === 0 ? (
                                <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
                                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 mb-4">No upcoming appointments</p>
                                    <button
                                        onClick={() => goToMarketplace()}
                                        className="px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600"
                                    >
                                        Book Now
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {upcomingAppointments.map((apt) => (
                                        <div key={apt.id} className="bg-white rounded-xl border border-gray-100 p-6">
                                            <div className="flex items-start justify-between mb-4">
                                                <div>
                                                    <h3 className="font-semibold text-lg text-gray-900">{apt.service?.name}</h3>
                                                    <p className="text-gray-500">with {apt.braider?.business_name || apt.braider?.full_name}</p>
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(apt.status)}`}>
                                                    {apt.status}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4 mb-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Calendar className="w-4 h-4" />
                                                    <span className="text-sm">{formatDate(apt.start_time)}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="text-sm">{apt.service?.duration} mins</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <CreditCard className="w-4 h-4" />
                                                    <span className="text-sm">${apt.total_price}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setManageAppointmentId(apt.id)
                                                        setManageAction('reschedule')
                                                    }}
                                                    className="flex-1 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200"
                                                >
                                                    Reschedule
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setManageAppointmentId(apt.id)
                                                        setManageAction('cancel')
                                                    }}
                                                    className="flex-1 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Past */}
                        <section>
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Past</h2>
                            {pastAppointments.length === 0 ? (
                                <p className="text-gray-500">No past appointments</p>
                            ) : (
                                <div className="space-y-3">
                                    {pastAppointments.slice(0, 5).map((apt) => (
                                        <div key={apt.id} className="bg-white rounded-lg border border-gray-100 p-4 flex items-center justify-between opacity-75">
                                            <div>
                                                <h4 className="font-medium text-gray-900">{apt.service?.name}</h4>
                                                <p className="text-sm text-gray-500">{formatDate(apt.start_time)}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(apt.status)}`}>
                                                    {apt.status}
                                                </span>
                                                <p className="text-sm font-medium text-gray-900 mt-1">${apt.total_price}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}

                {activeTab === 'favorites' && (
                    <div className="space-y-6">
                        <h1 className="text-2xl font-bold text-gray-900">My Favorites</h1>
                        {favorites.length === 0 ? (
                            <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
                                <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-gray-500 mb-4">No saved braiders yet</p>
                                <button
                                    onClick={() => goToMarketplace()}
                                    className="px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600"
                                >
                                    Discover Braiders
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                {favorites.map((braider) => (
                                    <div key={braider.profile_id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
                                        <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                                            {braider.avatar_url ? (
                                                <img src={braider.avatar_url} alt={braider.full_name} className="w-full h-full rounded-full object-cover" />
                                            ) : (
                                                braider.full_name?.charAt(0)
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-900">{braider.business_name || braider.full_name}</h3>
                                            <div className="flex items-center gap-1 text-yellow-500 mt-0.5">
                                                <Star className="w-4 h-4 fill-current" />
                                                <span className="text-sm text-gray-600">
                                                    {favoriteRatings[braider.profile_id]
                                                        ? `${favoriteRatings[braider.profile_id].rating} (${favoriteRatings[braider.profile_id].reviewCount} reviews)`
                                                        : 'View ratings on studio page'}
                                                </span>
                                            </div>
                                        </div>
                                        <Link href={`/book/${braider.profile_id}`} className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600">
                                            Book
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div className="max-w-2xl mx-auto space-y-6">
                        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>

                        <div className="bg-white rounded-xl border border-gray-100 p-6">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                    {profile.full_name?.charAt(0)}
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">{profile.full_name}</h2>
                                    <p className="text-gray-500">{profile.email}</p>
                                </div>
                            </div>

                            <form className="space-y-4" onSubmit={handleProfileSave}>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        name="full_name"
                                        value={profileName}
                                        onChange={(event) => setProfileName(event.target.value)}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={profile.email}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600"
                                >
                                    Save Changes
                                </button>
                            </form>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="w-full py-3 border border-red-200 text-red-600 rounded-xl font-medium hover:bg-red-50"
                        >
                            Sign Out
                        </button>
                    </div>
                )}
            </main>

            {manageAppointmentId && manageAction ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900">
                            {manageAction === 'cancel' ? 'Cancel appointment?' : 'Reschedule appointment'}
                        </h3>
                        <p className="mt-2 text-sm text-gray-600">
                            {manageAction === 'cancel'
                                ? 'We will notify the studio to cancel this booking in the demo environment.'
                                : 'Send a reschedule request to the studio. They will confirm a new time with you.'}
                        </p>
                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setManageAppointmentId(null)
                                    setManageAction(null)
                                }}
                                className="flex-1 rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-700"
                            >
                                Keep appointment
                            </button>
                            <button
                                type="button"
                                onClick={confirmManageAppointment}
                                className="flex-1 rounded-lg bg-orange-500 py-2 text-sm font-medium text-white hover:bg-orange-600"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    )
}
