'use client'

import { Calendar, FileText, DollarSign, CreditCard, Gift, Users } from 'lucide-react'

export type SalesDrawerSection = 'daily' | 'appointments' | 'sales' | 'payments' | 'giftcards' | 'memberships'

interface SalesDrawerProps {
    isOpen: boolean
    activeItem: SalesDrawerSection
    onClose: () => void
    onSelect: (item: SalesDrawerSection) => void
}

const menuItems = [
    { id: 'daily', icon: Calendar, label: 'Daily sales summary' },
    { id: 'appointments', icon: FileText, label: 'Appointments' },
    { id: 'sales', icon: DollarSign, label: 'Sales' },
    { id: 'payments', icon: CreditCard, label: 'Payments' },
    { id: 'giftcards', icon: Gift, label: 'Gift cards sold' },
    { id: 'memberships', icon: Users, label: 'Memberships sold' },
] as const

export default function SalesDrawer({ isOpen, activeItem, onClose, onSelect }: SalesDrawerProps) {
    if (!isOpen) return null

    return (
        <>
            <button
                type="button"
                aria-label="Close sales drawer"
                className="fixed left-14 right-0 top-14 bottom-0 bg-black/30 z-40"
                onClick={onClose}
            />

            <div className="fixed left-14 top-14 bottom-0 w-56 bg-[#111112] shadow-xl border-r border-white/10 z-50 flex flex-col text-white">
                {/* Header */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-white">Sales</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-sm text-white/55 hover:text-white transition-colors"
                    >
                        Close
                    </button>
                </div>

                {/* Menu items */}
                <nav className="flex-1 py-2">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => onSelect(item.id as SalesDrawerSection)}
                            className={`
                                w-full flex items-center gap-3 px-4 py-3 transition-colors text-left
                                ${activeItem === item.id
                                    ? 'bg-white/8 text-white'
                                    : 'text-white/60 hover:bg-white/5'
                                }
                            `}
                        >
                            <span className="text-sm">{item.label}</span>
                        </button>
                    ))}
                </nav>
            </div>
        </>
    )
}
