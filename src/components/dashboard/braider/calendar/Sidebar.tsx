'use client'

import {
    LayoutDashboard,
    Calendar,
    DollarSign,
    Tag,
    Users,
    Settings
} from 'lucide-react'

interface SidebarProps {
    activeItem?: string
    onItemClick?: (item: string) => void
    onSalesClick?: () => void
    onServicesClick?: () => void
}

// All icons at top, no bottom section
const sidebarItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'calendar', icon: Calendar, label: 'Calendar' },
    { id: 'sales', icon: DollarSign, label: 'Sales' },
    { id: 'services', icon: Tag, label: 'Services' },
    { id: 'clients', icon: Users, label: 'Clients' },
    { id: 'settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar({ activeItem = 'calendar', onItemClick, onSalesClick, onServicesClick }: SidebarProps) {
    const handleClick = (id: string) => {
        if (id === 'sales') {
            onSalesClick?.()
        } else if (id === 'services') {
            onServicesClick?.()
        } else {
            onItemClick?.(id)
        }
    }

    return (
        <aside className="fixed left-0 top-14 bottom-0 w-14 bg-[#0f0f10] border-r border-white/10 flex flex-col items-center py-4 z-40">
            {/* All navigation items at top */}
            <nav className="flex flex-col items-center gap-1">
                {sidebarItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => handleClick(item.id)}
                        className={`
                            relative w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200
                            ${activeItem === item.id
                                ? 'bg-white/10 text-white'
                                : 'text-gray-500 hover:text-white hover:bg-white/5'
                            }
                        `}
                        title={item.label}
                    >
                        <item.icon className="w-5 h-5" />
                    </button>
                ))}
            </nav>
        </aside>
    )
}
