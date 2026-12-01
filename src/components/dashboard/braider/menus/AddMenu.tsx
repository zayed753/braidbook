'use client'

import { Calendar, Users, Clock, CreditCard } from 'lucide-react'

interface AddMenuProps {
    onClose: () => void
    onAddAppointment?: () => void
    onAddGroupAppointment?: () => void
    onAddBlockedTime?: () => void
    onAddQuickPayment?: () => void
}

const menuItems = [
    { id: 'appointment', icon: Calendar, label: 'Appointment' },
    { id: 'group', icon: Users, label: 'Group appointment' },
    { id: 'blocked', icon: Clock, label: 'Blocked time' },
    { id: 'payment', icon: CreditCard, label: 'Quick payment' },
]

export default function AddMenu({ onClose, onAddAppointment, onAddGroupAppointment, onAddBlockedTime, onAddQuickPayment }: AddMenuProps) {
    const handleClick = (id: string) => {
        switch (id) {
            case 'appointment':
                onAddAppointment?.()
                break
            case 'group':
                onAddGroupAppointment?.()
                break
            case 'blocked':
                onAddBlockedTime?.()
                break
            case 'payment':
                onAddQuickPayment?.()
                break
        }
        onClose()
    }

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40"
                onClick={onClose}
            />

            {/* Menu */}
            <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-white/10 bg-[#1d1d1f] py-2 shadow-[0_16px_48px_rgba(0,0,0,0.45)] z-50">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => handleClick(item.id)}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-white/8"
                    >
                        <item.icon className="w-5 h-5 text-white/60" />
                        <span className="text-base font-medium text-white/90">{item.label}</span>
                    </button>
                ))}
            </div>
        </>
    )
}
