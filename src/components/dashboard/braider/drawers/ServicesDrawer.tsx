'use client'

export type ServiceDrawerSection = 'service-menu' | 'memberships' | 'products' | 'stocktakes' | 'stock-orders' | 'suppliers'

interface ServicesDrawerProps {
    isOpen: boolean
    activeItem: ServiceDrawerSection
    onClose: () => void
    onSelect: (item: ServiceDrawerSection) => void
}

const menuItems: Array<{ id: ServiceDrawerSection; label: string; group?: string }> = [
    { id: 'service-menu', label: 'Service menu' },
    { id: 'memberships', label: 'Memberships' },
    { id: 'products', label: 'Products' },
    { id: 'stocktakes', label: 'Stocktakes', group: 'Inventory' },
    { id: 'stock-orders', label: 'Stock orders', group: 'Inventory' },
    { id: 'suppliers', label: 'Suppliers', group: 'Inventory' },
]

export default function ServicesDrawer({ isOpen, activeItem, onClose, onSelect }: ServicesDrawerProps) {
    if (!isOpen) return null

    return (
        <>
            <button
                type="button"
                aria-label="Close services drawer"
                className="fixed left-14 right-0 top-14 bottom-0 bg-black/30 z-40"
                onClick={onClose}
            />

            <div className="fixed left-14 top-14 bottom-0 w-56 bg-[#111112] shadow-xl border-r border-white/10 z-50 flex flex-col text-white">
                <div className="p-4 border-b border-white/10 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-white">Catalog</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-sm text-white/55 hover:text-white transition-colors"
                    >
                        Close
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-2 py-2">
                    {menuItems.map((item, index) => {
                        const previousItem = menuItems[index - 1]
                        const showGroupLabel = item.group && previousItem?.group !== item.group

                        return (
                            <div key={item.id}>
                                {showGroupLabel && (
                                    <div className="mt-4 border-t border-white/10 px-2 pt-4 text-sm font-medium text-white/45">
                                        {item.group}
                                    </div>
                                )}
                                <button
                                    onClick={() => onSelect(item.id)}
                                    className={`w-full px-4 py-3 transition-colors text-left rounded-xl ${activeItem === item.id ? 'bg-white/8 text-white' : 'text-white/60 hover:bg-white/5'}`}
                                >
                                    <span className="text-sm">{item.label}</span>
                                </button>
                            </div>
                        )
                    })}
                </nav>
            </div>
        </>
    )
}