'use client'

import { X, ChevronDown, Calendar, Hash, Globe, CreditCard, Tag, Heart } from 'lucide-react'

interface FiltersDrawerProps {
    isOpen: boolean
    onClose: () => void
    onApply?: () => void
    onClear?: () => void
}

const filterSections = [
    { id: 'status', icon: Calendar, label: 'Appointment status', hasEdit: false },
    { id: 'type', icon: Hash, label: 'Type', hasEdit: false },
    { id: 'channel', icon: Globe, label: 'Channel', hasEdit: false },
    { id: 'payment', icon: CreditCard, label: 'Payment status', hasEdit: false },
    { id: 'services', icon: Tag, label: 'Services', hasEdit: true },
    { id: 'date', icon: Calendar, label: 'Appointment creation date', hasEdit: false },
    { id: 'team', icon: Heart, label: 'Requested team member', hasEdit: false },
]

export default function FiltersDrawer({ isOpen, onClose, onApply, onClear }: FiltersDrawerProps) {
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
                        <h2 className="text-xl font-bold text-white">All filters</h2>
                    </div>
                    <button className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                        Saved filters
                        <ChevronDown className="w-4 h-4" />
                    </button>
                </div>

                {/* Filter sections */}
                <div className="flex-1 overflow-auto">
                    {filterSections.map((section) => (
                        <div key={section.id} className="border-b border-white/10">
                            <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                                <div className="flex items-center gap-3">
                                    <section.icon className="w-5 h-5 text-white/45" />
                                    <span className="text-sm font-medium text-white/90">{section.label}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {section.hasEdit && (
                                        <span className="text-sm text-[#8a76ff] hover:text-[#a796ff]">Edit</span>
                                    )}
                                    <ChevronDown className="w-4 h-4 text-white/40" />
                                </div>
                            </button>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between p-4 border-t border-white/10 bg-[#111112]">
                    <button className="w-9 h-9 rounded-full border border-white/10 hover:bg-white/5 flex items-center justify-center transition-colors">
                        <span className="text-white/60">⋮</span>
                    </button>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClear}
                            className="px-4 py-2 text-sm font-medium text-white/60 hover:text-white transition-colors"
                        >
                            Clear filters
                        </button>
                        <button
                            onClick={onApply}
                            className="px-6 py-2.5 bg-white text-black rounded-full text-sm font-medium hover:bg-white/90 transition-colors"
                        >
                            Apply
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}
