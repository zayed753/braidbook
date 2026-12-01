'use client'

import { X } from 'lucide-react'
import { useState } from 'react'

interface SettingsDrawerProps {
    isOpen: boolean
    onClose: () => void
    onApply?: (settings: { zoom: number; quickActions: boolean }) => void
}

export default function SettingsDrawer({ isOpen, onClose, onApply }: SettingsDrawerProps) {
    const [zoom, setZoom] = useState(50) // Medium small
    const [quickActions, setQuickActions] = useState(true)

    if (!isOpen) return null

    const handleApply = () => {
        onApply?.({ zoom, quickActions })
        onClose()
    }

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
                <div className="flex items-center gap-4 p-6 border-b border-white/10">
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors"
                    >
                        <X className="w-5 h-5 text-white/65" />
                    </button>
                    <h2 className="text-xl font-bold text-white">Your calendar settings</h2>
                </div>

                {/* Settings content */}
                <div className="flex-1 p-6 space-y-8">
                    {/* Calendar zoom */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-medium text-white">Calendar zoom</span>
                            <span className="text-sm text-white/50">Medium small</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#3b82f6]"
                        />
                    </div>

                    {/* Quick actions toggle */}
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h3 className="text-sm font-medium text-white mb-1">Show quick actions on calendar</h3>
                            <p className="text-sm text-white/55">
                                Quickly add appointments or blocked time by clicking on a calendar slot
                            </p>
                        </div>
                        <button
                            onClick={() => setQuickActions(!quickActions)}
                            className={`
                                w-12 h-7 rounded-full transition-colors shrink-0
                                ${quickActions ? 'bg-[#3b82f6]' : 'bg-white/15'}
                            `}
                        >
                            <div
                                className={`
                                    w-5 h-5 bg-white rounded-full shadow-sm transition-transform mt-1
                                    ${quickActions ? 'translate-x-6 ml-0' : 'translate-x-1'}
                                `}
                            />
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/10">
                    <button
                        onClick={handleApply}
                        className="w-full py-3 bg-white text-black rounded-full text-sm font-medium hover:bg-white/90 transition-colors"
                    >
                        Apply changes
                    </button>
                </div>
            </div>
        </>
    )
}
