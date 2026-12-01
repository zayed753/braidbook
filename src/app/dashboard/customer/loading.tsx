export default function CustomerDashboardLoading() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 px-6">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
            <p className="text-sm font-medium text-gray-600">Loading your bookings…</p>
        </div>
    )
}
