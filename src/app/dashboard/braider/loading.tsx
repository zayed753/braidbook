export default function BraiderDashboardLoading() {
    return (
        <div className="min-h-screen bg-[#111112] flex flex-col items-center justify-center gap-4 px-6 text-white">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#6f5cff] border-t-transparent" />
            <p className="text-sm font-medium text-white/70">Opening your dashboard…</p>
        </div>
    )
}
