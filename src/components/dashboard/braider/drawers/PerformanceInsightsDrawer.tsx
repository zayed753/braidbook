'use client'

import { X } from 'lucide-react'
import { useState } from 'react'
import { formatUsd } from '@/lib/currency'

interface PerformanceInsightsDrawerProps {
    isOpen: boolean
    onClose: () => void
    insights?: {
        clientsServed: number
        totalSales: number
        appointmentCount: number
        avgSale: number
        newClients: number
        returningClients: number
    }
}

const timeFilters = ['Yesterday', 'Today', 'Week', 'Month']

export default function PerformanceInsightsDrawer({ isOpen, onClose, insights }: PerformanceInsightsDrawerProps) {
    const stats = insights ?? {
        clientsServed: 0,
        totalSales: 0,
        appointmentCount: 0,
        avgSale: 0,
        newClients: 0,
        returningClients: 0,
    }
    const [activeFilter, setActiveFilter] = useState('Today')

    if (!isOpen) return null

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/20 z-40"
                onClick={onClose}
            />

            {/* Drawer */}
            <div className="fixed right-0 top-0 h-screen w-95 bg-[#111112] shadow-2xl z-50 flex flex-col overflow-hidden text-white border-l border-white/10">
                {/* Header */}
                <div className="flex items-center gap-4 p-6 border-b border-white/10">
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors"
                    >
                        <X className="w-5 h-5 text-white/60" />
                    </button>
                    <h2 className="text-xl font-bold text-white">Performance insights</h2>
                </div>

                {/* Time filter tabs */}
                <div className="flex items-center border-b border-white/10 px-6">
                    {timeFilters.map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`
                                px-4 py-3 text-sm font-medium transition-colors relative
                                ${activeFilter === filter
                                    ? 'text-white'
                                    : 'text-white/50 hover:text-white/80'
                                }
                            `}
                        >
                            {filter}
                            {activeFilter === filter && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
                            )}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-auto p-6 space-y-6">
                    {/* Clients section */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-bold text-white">Clients</span>
                            <button className="text-sm text-[#8a76ff] hover:text-[#a796ff]">View</button>
                        </div>
                    </div>

                    {/* Clients served */}
                    <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
                        <div className="flex items-center gap-1 mb-2">
                            <span className="text-sm text-white/60">Clients served</span>
                            <span className="text-white/30 text-xs">ⓘ</span>
                        </div>
                        <div className="flex items-baseline gap-2 mb-4">
                            <span className="text-2xl font-bold text-white">{stats.clientsServed}</span>
                            <span className="text-sm text-white/45">this month</span>
                        </div>

                        {/* Chart */}
                        <div className="h-32 bg-white/5 rounded-lg flex items-end justify-between px-4 pb-2 pt-4 relative">
                            {/* Y-axis labels */}
                            <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col justify-between py-2 text-xs text-white/35">
                                <span>4</span>
                                <span>3</span>
                                <span>2</span>
                                <span>1</span>
                                <span>0</span>
                            </div>

                            {/* Chart area */}
                            <div className="flex-1 ml-8 h-full border-b border-white/10 relative">
                                {/* Horizontal grid lines */}
                                {[0, 1, 2, 3, 4].map((i) => (
                                    <div
                                        key={i}
                                        className="absolute left-0 right-0 border-t border-dashed border-white/10"
                                        style={{ top: `${i * 25}%` }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* X-axis labels */}
                        <div className="flex justify-between mt-2 text-xs text-white/35 pl-8">
                            <span>11<br />Thu</span>
                            <span>18<br />Thu</span>
                            <span>25<br />Thu</span>
                            <span>1<br />Thu</span>
                            <span>8<br />Thu</span>
                            <span>15<br />Thu</span>
                            <span className="font-medium text-white">22<br />Thu</span>
                        </div>
                    </div>

                    {/* Clients by type */}
                    <div>
                        <h4 className="text-sm font-bold text-white mb-3">Clients by type</h4>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between py-1">
                                <span className="text-sm text-white/60">New clients</span>
                                <div className="flex items-center gap-4">
                                    <span className="text-sm text-white/35">↓ 0%</span>
                                    <span className="text-sm font-medium text-white">{stats.newClients}</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between py-1">
                                <span className="text-sm text-white/60">Returning clients</span>
                                <div className="flex items-center gap-4">
                                    <span className="text-sm text-white/35">active</span>
                                    <span className="text-sm font-medium text-white">{stats.returningClients}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Total sales */}
                    <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-white/60">Total sales</span>
                            <button className="text-sm text-[#8a76ff] hover:text-[#a796ff]">View</button>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-white">{formatUsd(stats.totalSales, { decimals: 0 })}</span>
                            <span className="text-sm text-white/45">this month</span>
                        </div>
                    </div>

                    {/* Stats grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
                            <div className="flex items-center gap-1 mb-1">
                                <span className="text-sm text-white/60">Appointments</span>
                                <span className="text-white/30 text-xs">ⓘ</span>
                            </div>
                            <p className="text-2xl font-bold text-white">{stats.appointmentCount}</p>
                            <p className="text-sm text-white/45">booked</p>
                        </div>
                        <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
                            <div className="flex items-center gap-1 mb-1">
                                <span className="text-sm text-white/60">Avg. sale</span>
                                <span className="text-white/30 text-xs">ⓘ</span>
                            </div>
                            <p className="text-2xl font-bold text-white">{formatUsd(stats.avgSale)}</p>
                            <p className="text-sm text-white/45">per completed visit</p>
                        </div>
                        <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
                            <div className="flex items-center gap-1 mb-1">
                                <span className="text-sm text-white/60">New clients</span>
                                <span className="text-white/30 text-xs">ⓘ</span>
                            </div>
                            <p className="text-2xl font-bold text-white">{stats.newClients}</p>
                            <p className="text-sm text-white/45">first visits</p>
                        </div>
                        <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
                            <div className="flex items-center gap-1 mb-1">
                                <span className="text-sm text-white/60">Returning clients</span>
                                <span className="text-white/30 text-xs">ⓘ</span>
                            </div>
                            <p className="text-2xl font-bold text-white">{stats.returningClients}</p>
                            <p className="text-sm text-white/45">repeat visits</p>
                        </div>
                    </div>

                    {/* Team section */}
                    <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-bold text-white/80">Team</span>
                            <button className="text-sm text-[#8a76ff] hover:text-[#a796ff]">View</button>
                        </div>
                        <div>
                            <div className="flex items-center gap-1 mb-1">
                                <span className="text-sm text-white/60">Occupancy</span>
                                <span className="text-white/30 text-xs">ⓘ</span>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-bold text-white">0%</span>
                                <span className="text-sm text-white/45">↓ 0%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
