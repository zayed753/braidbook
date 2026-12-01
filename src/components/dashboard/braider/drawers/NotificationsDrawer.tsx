'use client'

import { X, Calendar, Star, DollarSign, Tag, Zap, MoreVertical } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'

interface NotificationsDrawerProps {
    isOpen: boolean
    onClose: () => void
    notifications?: Array<{
        id: string
        type: string
        title: string
        message: string
        created_at: string
        is_read?: boolean | null
    }>
}

const tabs = [
    { id: 'appointments', icon: Calendar, label: 'Appointments' },
    { id: 'reviews', icon: Star, label: 'Reviews' },
    { id: 'tips', icon: DollarSign, label: 'Tips' },
    { id: 'sales', icon: Tag, label: 'Online sales' },
    { id: 'actions', icon: Zap, label: 'Actions' },
]

export default function NotificationsDrawer({ isOpen, onClose, notifications = [] }: NotificationsDrawerProps) {
    const [activeTab, setActiveTab] = useState('appointments')

    const visibleNotifications = useMemo(() => {
        if (activeTab === 'appointments') {
            return notifications.filter((notification) => notification.type === 'appointment')
        }

        if (activeTab === 'reviews') {
            return notifications.filter((notification) => notification.type === 'review')
        }

        return []
    }, [activeTab, notifications])

    if (!isOpen) return null

    return (
        <>
            <div
                className="fixed inset-0 bg-black/20 z-40"
                onClick={onClose}
            />

            <div className="fixed right-0 top-0 h-screen w-[480px] bg-[#111112] shadow-2xl z-50 flex overflow-hidden text-white border-l border-white/10">
                <div className="w-24 bg-[#0d0d0e] border-r border-white/10 flex flex-col items-center py-4">
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors mb-4"
                    >
                        <X className="w-5 h-5 text-white/60" />
                    </button>

                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                                w-full py-4 flex flex-col items-center gap-1 transition-colors
                                ${activeTab === tab.id
                                    ? 'text-[#8a76ff] bg-white/5 border-r-2 border-[#8a76ff]'
                                    : 'text-white/45 hover:text-white/80'
                                }
                            `}
                        >
                            <tab.icon className="w-5 h-5" />
                            <span className="text-[10px] font-medium">{tab.label}</span>
                        </button>
                    ))}
                </div>

                <div className="flex-1 flex flex-col">
                    <div className="flex items-center justify-between p-6 border-b border-white/10">
                        <h2 className="text-xl font-bold text-white capitalize">{activeTab}</h2>
                        <button className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors">
                            <MoreVertical className="w-5 h-5 text-white/60" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-auto">
                        <div className="px-6 py-3">
                            <h3 className="text-sm font-semibold text-white/65">
                                {visibleNotifications.some((notification) => !notification.is_read) ? 'Unread' : 'Recent'}
                            </h3>
                        </div>

                        {visibleNotifications.length > 0 ? (
                            <div className="space-y-1">
                                {visibleNotifications.map((notification) => (
                                    <button
                                        key={notification.id}
                                        className="w-full px-6 py-4 hover:bg-white/5 transition-colors text-left flex items-start gap-4"
                                    >
                                        <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                                            {notification.title.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-white">{notification.title}</p>
                                            <p className="text-xs text-white/50 mb-1">
                                                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                            </p>
                                            <p className="text-sm text-white/65">{notification.message}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <p className="px-6 py-4 text-sm text-white/45">No notifications in this tab yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}
