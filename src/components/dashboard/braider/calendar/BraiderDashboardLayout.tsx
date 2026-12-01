'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from './Sidebar'
import TopHeader from './TopHeader'
import CalendarHeader, { ViewType } from './CalendarHeader'
import CalendarGrid from './CalendarGrid'
import DayView from './DayView'
import WeekView from './WeekView'
import CalendarDayPopup from './CalendarDayPopup'
import FiltersDrawer from '../drawers/FiltersDrawer'
import SettingsDrawer from '../drawers/SettingsDrawer'
import WaitlistDrawer from '../drawers/WaitlistDrawer'
import PerformanceInsightsDrawer from '../drawers/PerformanceInsightsDrawer'
import NotificationsDrawer from '../drawers/NotificationsDrawer'
import SalesDrawer, { type SalesDrawerSection } from '../drawers/SalesDrawer'
import ServicesDrawer, { type ServiceDrawerSection } from '../drawers/ServicesDrawer'
import AppointmentDrawer from '../drawers/AppointmentDrawer'
import QuickPaymentDrawer from '../drawers/QuickPaymentDrawer'
import BlockedTimeModal from '../drawers/BlockedTimeModal'
import ServicesPage from '../pages/ServicesPage'
import ClientsPage from '../pages/ClientsPage'
import SalesPage from '../pages/SalesPage'
import SettingsPage from '../pages/SettingsPage'
import DashboardOverviewPage, { DashboardOverviewData } from '../pages/DashboardOverviewPage'
import type { SalesData } from '../pages/sales-types'
import { addService, deleteService } from '@/lib/actions/service-actions'
import { updateBraiderSettings } from '@/lib/actions/dashboard-actions'
import type { CalendarAppointment, CalendarBlockedTime, CalendarClient, CalendarService, CalendarSettingsState } from './types'

interface BraiderProfile {
    profile_id: string
    user_id: string
    full_name: string
    email: string
    phone: string | null
    business_name: string | null
    bio: string | null
    website: string | null
    deposit_percentage: number
    avatar_url: string | null
}

interface BraiderNotification {
    id: string
    type: string
    title: string
    message: string
    created_at: string
    is_read?: boolean | null
}

interface BraiderDashboardLayoutProps {
    profile: BraiderProfile
    services?: CalendarService[]
    clients?: CalendarClient[]
    salesData?: SalesData
    dashboardData: DashboardOverviewData
    appointments?: CalendarAppointment[]
    blockedTimes?: CalendarBlockedTime[]
    notifications?: BraiderNotification[]
    showSetupBanner?: boolean
    demoMode?: boolean
}

export default function BraiderDashboardLayout({
    profile,
    services = [],
    clients = [],
    salesData = { totalRevenue: 0, totalDeposits: 0, appointmentCount: 0, completedCount: 0, appointments: [], payments: [] },
    dashboardData,
    appointments = [],
    blockedTimes = [],
    notifications = [],
    showSetupBanner = true,
    demoMode = false,
}: BraiderDashboardLayoutProps) {
    const router = useRouter()

    const demoAddService = async (formData: FormData) => {
        const name = String(formData.get('name') || 'New service')
        const price = Number(formData.get('price') || 0)
        const duration = Number(formData.get('duration') || 60)
        const category = String(formData.get('category') || 'General')
        const description = String(formData.get('description') || '')

        return {
            success: true,
            data: {
                id: `demo-svc-${Date.now()}`,
                name,
                description,
                price,
                duration,
                category,
                is_active: true,
            },
        }
    }

    const demoDeleteService = async () => ({ success: true })
    const demoSaveSettings = async () => ({ success: true })
    const handleDemoSuccess = () => {}
    const teamMembers = useMemo(() => {
        const name = profile.full_name || profile.business_name || 'Braider'
        const initials = name
            .split(/\s+/)
            .filter(Boolean)
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()

        return [{
            id: profile.profile_id,
            name,
            initials: initials || 'B',
            color: 'bg-orange-500',
        }]
    }, [profile.business_name, profile.full_name, profile.profile_id])
    const staffName = profile.full_name || profile.business_name || 'Braider'
    const performanceInsights = useMemo(() => ({
        clientsServed: clients.length,
        totalSales: salesData.totalRevenue,
        appointmentCount: salesData.appointmentCount,
        avgSale: salesData.completedCount > 0 ? salesData.totalRevenue / salesData.completedCount : 0,
        newClients: clients.filter((client) => (client.appointmentCount || 0) <= 1).length,
        returningClients: clients.filter((client) => (client.appointmentCount || 0) > 1).length,
    }), [clients, salesData])
    const [currentDate, setCurrentDate] = useState(new Date())
    const [viewType, setViewType] = useState<ViewType>('Month')
    const [activeSection, setActiveSection] = useState<'dashboard' | 'calendar' | 'sales' | 'services' | 'clients' | 'settings'>('calendar')
    const [calendarSettings, setCalendarSettings] = useState<CalendarSettingsState>(() => {
        if (typeof window === 'undefined') {
            return { zoom: 50, quickActions: true }
        }

        const raw = window.localStorage.getItem('braider-calendar-settings')
        if (!raw) {
            return { zoom: 50, quickActions: true }
        }

        try {
            return JSON.parse(raw) as CalendarSettingsState
        } catch {
            window.localStorage.removeItem('braider-calendar-settings')
            return { zoom: 50, quickActions: true }
        }
    })

    // Drawer states
    const [filtersOpen, setFiltersOpen] = useState(false)
    const [settingsDrawerOpen, setSettingsDrawerOpen] = useState(false)
    const [waitlistOpen, setWaitlistOpen] = useState(false)
    const [analyticsOpen, setAnalyticsOpen] = useState(false)
    const [notificationsOpen, setNotificationsOpen] = useState(false)
    const [salesDrawerOpen, setSalesDrawerOpen] = useState(false)
    const [servicesDrawerOpen, setServicesDrawerOpen] = useState(false)
    const [salesSection, setSalesSection] = useState<SalesDrawerSection>('daily')
    const [serviceSection, setServiceSection] = useState<ServiceDrawerSection>('service-menu')
    const [appointmentDrawerState, setAppointmentDrawerState] = useState<{
        isOpen: boolean
        mode: 'appointment' | 'group' | 'view'
        date: Date
        time: string
        existingAppointment?: CalendarAppointment | null
    }>({ isOpen: false, mode: 'appointment', date: new Date(), time: '09:00', existingAppointment: null })
    const [quickPaymentOpen, setQuickPaymentOpen] = useState(false)
    const [blockedTimeState, setBlockedTimeState] = useState<{ isOpen: boolean; date: Date; time: string }>({ isOpen: false, date: new Date(), time: '00:00' })
    const [dayPopupState, setDayPopupState] = useState<{ isOpen: boolean; date: Date; position: { x: number; y: number } }>({ isOpen: false, date: new Date(), position: { x: 0, y: 0 } })

    useEffect(() => {
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = ''
        }
    }, [])

    useEffect(() => {
        window.localStorage.setItem('braider-calendar-settings', JSON.stringify(calendarSettings))
    }, [calendarSettings])

    const handlePrevPeriod = () => {
        setCurrentDate(prev => {
            const newDate = new Date(prev)
            if (viewType === 'Day') {
                newDate.setDate(prev.getDate() - 1)
            } else if (viewType === '3 day') {
                newDate.setDate(prev.getDate() - 3)
            } else if (viewType === 'Week') {
                newDate.setDate(prev.getDate() - 7)
            } else {
                newDate.setMonth(prev.getMonth() - 1)
            }
            return newDate
        })
    }

    const handleNextPeriod = () => {
        setCurrentDate(prev => {
            const newDate = new Date(prev)
            if (viewType === 'Day') {
                newDate.setDate(prev.getDate() + 1)
            } else if (viewType === '3 day') {
                newDate.setDate(prev.getDate() + 3)
            } else if (viewType === 'Week') {
                newDate.setDate(prev.getDate() + 7)
            } else {
                newDate.setMonth(prev.getMonth() + 1)
            }
            return newDate
        })
    }

    const handleViewChange = (view: 'Day' | 'Week' | 'Month') => {
        if (view === 'Day') setViewType('Day')
        else if (view === 'Week') setViewType('Week')
        else if (view === 'Month') setViewType('Month')
    }

    const handleLogout = async () => {
        if (demoMode) {
            sessionStorage.removeItem('braidbook_demo')
            router.push('/')
            return
        }

        await fetch('/api/auth/signout', { method: 'POST' })
        router.push('/')
    }

    const handleSidebarClick = (item: string) => {
        switch (item) {
            case 'dashboard':
                setActiveSection('dashboard')
                setSalesDrawerOpen(false)
                setServicesDrawerOpen(false)
                break
            case 'calendar':
                setActiveSection('calendar')
                setSalesDrawerOpen(false)
                setServicesDrawerOpen(false)
                break
            case 'clients':
                setActiveSection('clients')
                setSalesDrawerOpen(false)
                setServicesDrawerOpen(false)
                break
            case 'settings':
                setActiveSection('settings')
                setSalesDrawerOpen(false)
                setServicesDrawerOpen(false)
                break
            default:
                setActiveSection('calendar')
        }
    }

    const defaultCreateSlot = (reference = new Date()) => {
        const next = new Date(reference)
        if (next.getHours() >= 17) {
            next.setDate(next.getDate() + 1)
            next.setHours(9, 0, 0, 0)
        } else {
            next.setHours(Math.max(next.getHours() + 1, 9), 0, 0, 0)
        }

        return {
            date: next,
            time: `${String(next.getHours()).padStart(2, '0')}:${String(next.getMinutes()).padStart(2, '0')}`,
        }
    }

    const openAppointmentDrawer = (date: Date, time = '09:00', mode: 'appointment' | 'group' = 'appointment') => {
        const slot = mode === 'appointment' && time === '09:00' ? defaultCreateSlot(date) : { date, time }
        setAppointmentDrawerState({ isOpen: true, mode, date: slot.date, time: slot.time, existingAppointment: null })
        setDayPopupState((current) => ({ ...current, isOpen: false }))
    }

    const openExistingAppointment = (appointment: CalendarAppointment) => {
        const start = new Date(appointment.startTime)
        setAppointmentDrawerState({
            isOpen: true,
            mode: 'view',
            date: start,
            time: start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
            existingAppointment: appointment,
        })
    }

    const openBlockedTimeModal = (date: Date, time = '00:00') => {
        setBlockedTimeState({ isOpen: true, date, time })
        setDayPopupState((current) => ({ ...current, isOpen: false }))
    }

    const renderCalendarView = () => {
        switch (viewType) {
            case 'Day':
                return (
                    <DayView
                        currentDate={currentDate}
                        teamMembers={teamMembers}
                        appointments={appointments}
                        blockedTimes={blockedTimes}
                        onViewChange={handleViewChange}
                        quickActionsEnabled={calendarSettings.quickActions}
                        onAddAppointment={(date, time) => openAppointmentDrawer(date, time, 'appointment')}
                        onAddGroupAppointment={(date, time) => openAppointmentDrawer(date, time, 'group')}
                        onAddBlockedTime={(date, time) => openBlockedTimeModal(date, time)}
                        onOpenSettings={() => setSettingsDrawerOpen(true)}
                    />
                )
            case '3 day':
                return (
                    <WeekView
                        currentDate={currentDate}
                        viewType="3day"
                        teamMembers={teamMembers}
                        appointments={appointments}
                        blockedTimes={blockedTimes}
                        onViewChange={handleViewChange}
                        quickActionsEnabled={calendarSettings.quickActions}
                        onAddAppointment={(date, time) => openAppointmentDrawer(date, time, 'appointment')}
                        onAddGroupAppointment={(date, time) => openAppointmentDrawer(date, time, 'group')}
                        onAddBlockedTime={(date, time) => openBlockedTimeModal(date, time)}
                        onOpenSettings={() => setSettingsDrawerOpen(true)}
                    />
                )
            case 'Week':
                return (
                    <WeekView
                        currentDate={currentDate}
                        viewType="week"
                        teamMembers={teamMembers}
                        appointments={appointments}
                        blockedTimes={blockedTimes}
                        onViewChange={handleViewChange}
                        quickActionsEnabled={calendarSettings.quickActions}
                        onAddAppointment={(date, time) => openAppointmentDrawer(date, time, 'appointment')}
                        onAddGroupAppointment={(date, time) => openAppointmentDrawer(date, time, 'group')}
                        onAddBlockedTime={(date, time) => openBlockedTimeModal(date, time)}
                        onOpenSettings={() => setSettingsDrawerOpen(true)}
                    />
                )
            case 'Month':
            default:
                return (
                    <CalendarGrid
                        currentDate={currentDate}
                        appointments={appointments}
                        blockedTimes={blockedTimes}
                        onDateClick={(date, position) => setDayPopupState({ isOpen: true, date, position })}
                        onAppointmentClick={(appointment) => openExistingAppointment(appointment)}
                    />
                )
        }
    }

    const renderMainContent = () => {
        switch (activeSection) {
            case 'dashboard':
                return <DashboardOverviewPage data={dashboardData} />
            case 'services':
                return (
                    <ServicesPage
                        activeSection={serviceSection}
                        initialServices={services}
                        onAddService={demoMode ? demoAddService : addService}
                        onDeleteService={demoMode ? demoDeleteService : deleteService}
                    />
                )
            case 'clients':
                return <ClientsPage initialClients={clients} />
            case 'sales':
                return <SalesPage activeSection={salesSection} initialData={salesData} braiderId={profile.profile_id} staffName={staffName} />
            case 'settings':
                return <SettingsPage profile={profile} onSave={demoMode ? demoSaveSettings : updateBraiderSettings} />
            case 'calendar':
            default:
                return (
                    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                        <CalendarHeader
                            currentDate={currentDate}
                            viewType={viewType}
                            onViewTypeChange={setViewType}
                            onPrevPeriod={handlePrevPeriod}
                            onNextPeriod={handleNextPeriod}
                            onOpenFilters={() => setFiltersOpen(true)}
                            onOpenSettings={() => setSettingsDrawerOpen(true)}
                            onOpenWaitlist={() => setWaitlistOpen(true)}
                            onAddAppointment={() => openAppointmentDrawer(currentDate, '09:00', 'appointment')}
                            onAddGroupAppointment={() => openAppointmentDrawer(currentDate, '09:00', 'group')}
                            onAddBlockedTime={() => openBlockedTimeModal(currentDate, '00:00')}
                            onAddQuickPayment={() => setQuickPaymentOpen(true)}
                        />
                        {renderCalendarView()}
                    </div>
                )
        }
    }

    return (
        <div className="h-screen overflow-hidden bg-[#0b0b0c] text-white">
            {/* Left Sidebar */}
            <Sidebar
                activeItem={activeSection}
                onItemClick={handleSidebarClick}
                onSalesClick={() => {
                    setSalesDrawerOpen((current) => !current)
                    setServicesDrawerOpen(false)
                }}
                onServicesClick={() => {
                    setServicesDrawerOpen((current) => !current)
                    setSalesDrawerOpen(false)
                }}
            />

            {/* Sales Drawer */}
            <SalesDrawer
                isOpen={salesDrawerOpen}
                activeItem={salesSection}
                onSelect={(item) => {
                    setSalesSection(item)
                    setActiveSection('sales')
                    setSalesDrawerOpen(false)
                }}
                onClose={() => setSalesDrawerOpen(false)}
            />

            <ServicesDrawer
                isOpen={servicesDrawerOpen}
                activeItem={serviceSection}
                onSelect={(item) => {
                    setServiceSection(item)
                    setActiveSection('services')
                    setServicesDrawerOpen(false)
                }}
                onClose={() => setServicesDrawerOpen(false)}
            />

            {/* Main content area */}
            <div className="flex h-screen flex-col transition-all">
                {/* Top Header */}
                <TopHeader
                    userName={profile.full_name || 'Braider'}
                    userAvatar={profile.avatar_url || undefined}
                    showSetupBanner={showSetupBanner && !profile.business_name}
                    clients={clients}
                    upcomingAppointments={appointments}
                    onPerformanceInsightsClick={() => setAnalyticsOpen(true)}
                    onNotificationsClick={() => setNotificationsOpen(true)}
                    onLogout={handleLogout}
                    demoMode={demoMode}
                />

                {/* Main Content */}
                <div className="ml-14 flex min-h-0 flex-1 overflow-hidden">
                    {renderMainContent()}
                </div>
            </div>

            {/* Right-side Drawers */}
            <FiltersDrawer
                isOpen={filtersOpen}
                onClose={() => setFiltersOpen(false)}
                onApply={() => setFiltersOpen(false)}
                onClear={() => { }}
            />

            <SettingsDrawer
                isOpen={settingsDrawerOpen}
                onClose={() => setSettingsDrawerOpen(false)}
                onApply={(settings) => setCalendarSettings(settings)}
            />

            <WaitlistDrawer
                isOpen={waitlistOpen}
                onClose={() => setWaitlistOpen(false)}
                onAddEntry={() => { }}
            />

            <PerformanceInsightsDrawer
                isOpen={analyticsOpen}
                onClose={() => setAnalyticsOpen(false)}
                insights={performanceInsights}
            />

            <NotificationsDrawer
                isOpen={notificationsOpen}
                onClose={() => setNotificationsOpen(false)}
                notifications={notifications}
            />

            <CalendarDayPopup
                isOpen={dayPopupState.isOpen}
                date={dayPopupState.date}
                position={dayPopupState.position}
                onClose={() => setDayPopupState((current) => ({ ...current, isOpen: false }))}
                onAddAppointment={() => openAppointmentDrawer(dayPopupState.date, '09:00', 'appointment')}
                onAddBlockedTime={() => openBlockedTimeModal(dayPopupState.date, '00:00')}
                onOpenDayView={() => {
                    setCurrentDate(dayPopupState.date)
                    setViewType('Day')
                }}
                onOpenSettings={() => setSettingsDrawerOpen(true)}
            />

            <AppointmentDrawer
                isOpen={appointmentDrawerState.isOpen}
                mode={appointmentDrawerState.mode}
                braiderId={profile.profile_id}
                depositPercentage={profile.deposit_percentage || 0}
                initialDate={appointmentDrawerState.date}
                initialTime={appointmentDrawerState.time}
                services={services}
                clients={clients}
                existingAppointment={appointmentDrawerState.existingAppointment}
                demoMode={demoMode}
                onClose={() => setAppointmentDrawerState((current) => ({ ...current, isOpen: false }))}
                onSuccess={demoMode ? handleDemoSuccess : () => router.refresh()}
            />

            <QuickPaymentDrawer
                isOpen={quickPaymentOpen}
                services={services}
                clients={clients}
                appointments={appointments}
                demoMode={demoMode}
                onClose={() => setQuickPaymentOpen(false)}
                onSuccess={demoMode ? handleDemoSuccess : () => router.refresh()}
            />

            <BlockedTimeModal
                isOpen={blockedTimeState.isOpen}
                initialDate={blockedTimeState.date}
                initialTime={blockedTimeState.time}
                appointments={appointments}
                blockedTimes={blockedTimes}
                demoMode={demoMode}
                onClose={() => setBlockedTimeState((current) => ({ ...current, isOpen: false }))}
                onOpenSettings={() => setSettingsDrawerOpen(true)}
                onSuccess={demoMode ? handleDemoSuccess : () => router.refresh()}
            />
        </div>
    )
}
