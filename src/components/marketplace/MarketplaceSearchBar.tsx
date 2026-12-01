'use client'

import { format, addDays, startOfDay, isSameDay } from 'date-fns'
import { Calendar, Crosshair, MapPin, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

type SearchVariant = 'hero' | 'results' | 'compact'

type MarketplaceSearchBarProps = {
    categories: string[]
    initialCategory?: string
    initialLocation?: string
    initialDate?: string
    variant?: SearchVariant
    submitPath?: string
}

const discoveryTabs = ['All', 'Treatments', 'Venues', 'Professionals']

function formatCategoryLabel(category: string) {
    return category
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (char) => char.toUpperCase())
}

function buildDates() {
    return Array.from({ length: 28 }, (_, index) => addDays(startOfDay(new Date()), index))
}

export default function MarketplaceSearchBar({
    categories,
    initialCategory = 'All treatments',
    initialLocation = 'Current location',
    initialDate = '',
    variant = 'hero',
    submitPath = '/search',
}: MarketplaceSearchBarProps) {
    const router = useRouter()
    const containerRef = useRef<HTMLDivElement | null>(null)
    const [openPanel, setOpenPanel] = useState<'category' | 'date' | null>(null)
    const [activeTab, setActiveTab] = useState('All')
    const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All treatments')
    const [location, setLocation] = useState(initialLocation || 'Current location')
    const [locationText, setLocationText] = useState(initialLocation || 'Current location')
    const [isDetectingLocation, setIsDetectingLocation] = useState(false)
    const [selectedDate, setSelectedDate] = useState<Date | null>(initialDate ? new Date(initialDate) : null)
    const dates = useMemo(() => buildDates(), [])
    const categoryOptions = useMemo(() => {
        const uniqueCategories = Array.from(new Set(categories.filter(Boolean)))
        return ['All treatments', ...uniqueCategories]
    }, [categories])
    const categoryMidpoint = Math.ceil(categoryOptions.length / 2)
    const categoryColumns = [
        categoryOptions.slice(0, categoryMidpoint),
        categoryOptions.slice(categoryMidpoint),
    ]

    useEffect(() => {
        function handlePointerDown(event: MouseEvent) {
            if (!containerRef.current?.contains(event.target as Node)) {
                setOpenPanel(null)
            }
        }

        window.addEventListener('mousedown', handlePointerDown)
        return () => window.removeEventListener('mousedown', handlePointerDown)
    }, [])

    async function resolveCoordinates(latitude: number, longitude: number) {
        const fallbackLabel = `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`

        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`, {
                headers: {
                    Accept: 'application/json',
                },
            })

            if (!response.ok) {
                return fallbackLabel
            }

            const data = await response.json() as {
                address?: {
                    city?: string
                    town?: string
                    village?: string
                    suburb?: string
                    state?: string
                    country?: string
                }
            }

            const address = data.address
            const locality = address?.city || address?.town || address?.village || address?.suburb
            const region = address?.state || address?.country
            const humanLabel = [locality, region].filter(Boolean).join(', ')

            return humanLabel || fallbackLabel
        } catch {
            return fallbackLabel
        }
    }

    function handleLocationPermission() {
        if (isDetectingLocation || typeof navigator === 'undefined' || !navigator.geolocation) {
            return
        }

        setIsDetectingLocation(true)

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const nextLocation = await resolveCoordinates(position.coords.latitude, position.coords.longitude)
                setLocation(nextLocation)
                setLocationText(nextLocation)
                setIsDetectingLocation(false)
            },
            () => {
                setLocationText('Location unavailable')
                setIsDetectingLocation(false)
            },
            {
                enableHighAccuracy: false,
                timeout: 8000,
                maximumAge: 300000,
            },
        )
    }

    const wrapperClassName = variant === 'hero'
        ? 'mx-auto mt-12 flex max-w-[1080px] flex-col rounded-[32px] border border-[#eee6f2] bg-white p-2 shadow-[0_10px_28px_rgba(40,32,56,0.07)] lg:flex-row'
        : 'flex w-full max-w-[640px] rounded-[28px] border border-[#e5dfd8] bg-white p-1.5 shadow-[0_10px_24px_rgba(20,20,20,0.08)]'

    const segmentClassName = variant === 'hero'
        ? 'flex min-h-[60px] flex-1 items-center gap-3 rounded-[24px] px-5 text-left'
        : 'flex min-h-[46px] flex-1 items-center gap-3 rounded-[22px] px-4 text-left'

    const labelClassName = variant === 'hero'
        ? 'text-[16px] font-medium tracking-[-0.02em] text-[#141414]'
        : 'text-[15px] font-medium tracking-[-0.02em] text-[#141414]'

    const searchButton = variant === 'hero'
        ? (
            <button
                type="button"
                onClick={() => {
                    const params = new URLSearchParams()
                    if (selectedCategory && selectedCategory !== 'All treatments') {
                        params.set('category', selectedCategory)
                    }
                    if (location && location !== 'Current location') {
                        params.set('location', location)
                    }
                    if (selectedDate) {
                        params.set('date', selectedDate.toISOString())
                    }
                    router.push(`${submitPath}?${params.toString()}`)
                }}
                className="mt-2 min-h-15 rounded-3xl bg-[#141414] px-8 text-[17px] font-bold text-white lg:mt-0 lg:min-w-37.5"
            >
                Search
            </button>
        )
        : (
            <button
                type="button"
                onClick={() => {
                    const params = new URLSearchParams()
                    if (selectedCategory && selectedCategory !== 'All treatments') {
                        params.set('category', selectedCategory)
                    }
                    if (location && location !== 'Current location') {
                        params.set('location', location)
                    }
                    if (selectedDate) {
                        params.set('date', selectedDate.toISOString())
                    }
                    router.push(`${submitPath}?${params.toString()}`)
                }}
                className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-[#141414] text-white"
            >
                <Search className="h-5 w-5" />
            </button>
        )

    return (
        <div ref={containerRef} className="relative">
            <div className={wrapperClassName}>
                <button type="button" className={segmentClassName} onClick={() => setOpenPanel((current) => current === 'category' ? null : 'category')}>
                    <Search className={variant === 'hero' ? 'h-5 w-5 text-[#78736d]' : 'h-4.5 w-4.5 text-[#78736d]'} />
                    <span className={labelClassName}>{selectedCategory || 'All treatments'}</span>
                </button>
                <div className="mx-1 hidden w-px bg-[#ece5e0] lg:block" />
                <div className={segmentClassName}>
                    <MapPin className={variant === 'hero' ? 'h-5 w-5 text-[#78736d]' : 'h-4.5 w-4.5 text-[#78736d]'} />
                    <input
                        value={locationText}
                        onChange={(event) => {
                            setLocationText(event.target.value)
                            setLocation(event.target.value)
                        }}
                        className="w-full bg-transparent text-[15px] font-medium tracking-[-0.02em] text-[#141414] outline-none placeholder:text-[#78736d]"
                        placeholder="Current location"
                    />
                    <button
                        type="button"
                        onClick={handleLocationPermission}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f5f1eb] px-3 py-2 text-[12px] font-semibold text-[#141414] sm:text-[13px]"
                    >
                        <Crosshair className="h-3.5 w-3.5" />
                        {isDetectingLocation ? 'Locating...' : 'Use current'}
                    </button>
                </div>
                <div className="mx-1 hidden w-px bg-[#ece5e0] lg:block" />
                <button type="button" className={segmentClassName} onClick={() => setOpenPanel((current) => current === 'date' ? null : 'date')}>
                    <Calendar className={variant === 'hero' ? 'h-5 w-5 text-[#78736d]' : 'h-4.5 w-4.5 text-[#78736d]'} />
                    <span className={labelClassName}>{selectedDate ? format(selectedDate, 'EEE, MMM d') : 'Any time'}</span>
                </button>
                {searchButton}
            </div>

            {openPanel === 'category' ? (
                <div className={`absolute left-0 z-40 mt-2 overflow-hidden rounded-3xl border border-[#e8e3dc] bg-white shadow-[0_18px_42px_rgba(20,20,20,0.12)] ${variant === 'hero' ? 'w-full max-w-155' : 'w-140 max-w-[92vw]'}`}>
                    <div className="p-6">
                        <div className="flex flex-wrap gap-2">
                            {discoveryTabs.map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setActiveTab(tab)}
                                    className={`rounded-full border px-4 py-2 text-[14px] font-medium ${activeTab === tab ? 'border-[#141414] bg-[#141414] text-white' : 'border-[#ddd6cf] bg-white text-[#141414]'}`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        <div className="mt-6">
                            <h3 className="text-[16px] font-bold text-[#141414]">Treatments</h3>
                            <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-x-6">
                                {categoryColumns.map((column, columnIndex) => (
                                    <div key={`column-${columnIndex}`} className="grid gap-2">
                                        {column.map((category) => (
                                            <button
                                                key={category}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedCategory(category)
                                                    setOpenPanel(null)
                                                }}
                                                className="flex items-center justify-between rounded-2xl px-4 py-3 text-left hover:bg-[#f7f4ef]"
                                            >
                                                <span className="text-[15px] font-medium text-[#141414]">{formatCategoryLabel(category)}</span>
                                            </button>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}

            {openPanel === 'date' ? (
                <div className={`absolute right-0 z-40 mt-2 overflow-hidden rounded-3xl border border-[#e8e3dc] bg-white p-6 shadow-[0_18px_42px_rgba(20,20,20,0.12)] ${variant === 'hero' ? 'w-full max-w-180' : 'w-155 max-w-[92vw]'}`}>
                    <div className="grid gap-6 lg:grid-cols-[180px_1fr]">
                        <div className="space-y-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedDate(new Date())
                                    setOpenPanel(null)
                                }}
                                className="block w-full rounded-[18px] border border-[#ddd6cf] px-4 py-5 text-left hover:bg-[#faf7f2]"
                            >
                                <span className="block text-[15px] font-semibold text-[#141414]">Today</span>
                                <span className="mt-1 block text-[14px] text-[#78736d]">{format(new Date(), 'EEE, MMM d')}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedDate(addDays(new Date(), 1))
                                    setOpenPanel(null)
                                }}
                                className="block w-full rounded-[18px] border border-[#ddd6cf] px-4 py-5 text-left hover:bg-[#faf7f2]"
                            >
                                <span className="block text-[15px] font-semibold text-[#141414]">Tomorrow</span>
                                <span className="mt-1 block text-[14px] text-[#78736d]">{format(addDays(new Date(), 1), 'EEE, MMM d')}</span>
                            </button>
                        </div>
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-[16px] font-bold text-[#141414]">{format(new Date(), 'MMMM yyyy')}</span>
                            </div>
                            <div className="mt-5 grid grid-cols-7 gap-y-4 text-center text-[13px] text-[#78736d]">
                                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                                    <span key={day}>{day}</span>
                                ))}
                                {dates.map((day) => (
                                    <button
                                        key={day.toISOString()}
                                        type="button"
                                        onClick={() => {
                                            setSelectedDate(day)
                                            setOpenPanel(null)
                                        }}
                                        className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-medium ${selectedDate && isSameDay(selectedDate, day) ? 'border border-[#141414] text-[#141414]' : 'text-[#141414] hover:bg-[#f7f4ef]'}`}
                                    >
                                        {format(day, 'd')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    )
}