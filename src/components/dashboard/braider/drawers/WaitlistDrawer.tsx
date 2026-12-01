'use client'

import { X, ChevronDown, MoreVertical, ArrowUpDown, Calendar } from 'lucide-react'
import { useState } from 'react'

interface WaitlistDrawerProps {
    isOpen: boolean
    onClose: () => void
    onAddEntry?: () => void
}

const tabs = [
    { id: 'waiting', label: 'Waiting', count: 0 },
    { id: 'expired', label: 'Expired', count: 0 },
    { id: 'booked', label: 'Booked', count: 0 },
]

export default function WaitlistDrawer({ isOpen, onClose, onAddEntry }: WaitlistDrawerProps) {
    const [activeTab, setActiveTab] = useState('waiting')

    if (!isOpen) return null

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/20 z-40"
                onClick={onClose}
            />

            {/* Drawer */}
            <div className="fixed right-0 top-0 h-screen w-95 bg-[#111112] shadow-2xl z-50 flex flex-col text-white border-l border-white/10">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors"
                        >
                            <X className="w-5 h-5 text-white/60" />
                        </button>
                        <h2 className="text-xl font-bold text-white">Waitlist</h2>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors">
                            <MoreVertical className="w-5 h-5 text-white/60" />
                        </button>
                        <button
                            onClick={onAddEntry}
                            className="px-4 py-2 bg-[#1a1a1a] text-white rounded-lg text-sm font-medium hover:bg-[#2a2a2a] transition-colors"
                        >
                            Add
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex items-center justify-between px-6 py-3 border-b border-white/10">
                    <button className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                        All upcoming
                        <ChevronDown className="w-4 h-4" />
                    </button>
                    <button className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                        Created (oldest first)
                        <ArrowUpDown className="w-4 h-4" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex items-center border-b border-white/10">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                                flex-1 py-3 text-sm font-medium transition-colors relative
                                ${activeTab === tab.id
                                    ? 'text-white'
                                    : 'text-white/50 hover:text-white/80'
                                }
                            `}
                        >
                            {tab.label} {tab.count}
                            {activeTab === tab.id && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
                            )}
                        </button>
                    ))}
                </div>

                {/* Empty state */}
                <div className="flex-1 flex flex-col items-center justify-center p-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mb-6">
                        <Calendar className="w-8 h-8 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">No waitlist entries</h3>
                    <p className="text-sm text-white/55 text-center">
                        You don&apos;t have any clients on the waitlist
                    </p>
                </div>
            </div>
        </>
    )
}
