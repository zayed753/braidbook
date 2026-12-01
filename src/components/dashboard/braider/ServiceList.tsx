'use client'

import { useState } from 'react'
import { addService, deleteService } from '@/lib/actions/service-actions'
import { Plus, Trash2, Clock, DollarSign, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface Service {
    id: string
    name: string
    description: string | null
    price: number
    duration: number
}

interface ServiceListProps {
    initialServices: Service[]
}

export default function ServiceList({ initialServices }: ServiceListProps) {
    const [services, setServices] = useState<Service[]>(initialServices)
    const [isAdding, setIsAdding] = useState(false)
    const [loading, setLoading] = useState(false)

    async function handleAddService(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoading(true)
        const formData = new FormData(event.currentTarget)

        const result = await addService(formData)
        if (result.success) {
            // In a real app, we'd probably revalidate or fetch. 
            // For MVP, we can just hope revalidatePath works or force refresh.
            window.location.reload()
        } else {
            toast.error(result.error ?? 'Could not add service')
            setLoading(false)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this service?')) return

        setLoading(true)
        const result = await deleteService(id)
        if (result.success) {
            setServices(services.filter(s => s.id !== id))
        } else {
            toast.error(result.error ?? 'Could not delete service')
        }
        setLoading(false)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Your Services</h2>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                    <Plus className="w-4 h-4" /> {isAdding ? 'Cancel' : 'Add Service'}
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleAddService} className="p-6 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Service Name</label>
                            <input name="name" required placeholder="e.g. Knotless Braids (Medium)" className="w-full px-3 py-2 rounded-lg border border-zinc-200 outline-none focus:ring-2 focus:ring-black" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Price ($)</label>
                            <input name="price" type="number" step="0.01" required placeholder="150" className="w-full px-3 py-2 rounded-lg border border-zinc-200 outline-none focus:ring-2 focus:ring-black" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Duration (minutes)</label>
                            <input name="duration" type="number" required placeholder="240" className="w-full px-3 py-2 rounded-lg border border-zinc-200 outline-none focus:ring-2 focus:ring-black" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Description (optional)</label>
                            <input name="description" placeholder="Include hair? Wash included?" className="w-full px-3 py-2 rounded-lg border border-zinc-200 outline-none focus:ring-2 focus:ring-black" />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2 bg-black text-white rounded-lg font-bold hover:opacity-90 disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Save Service'}
                    </button>
                </form>
            )}

            <div className="grid grid-cols-1 gap-4">
                {services.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed border-zinc-200 rounded-xl">
                        <p className="text-zinc-500">You haven&apos;t added any services yet.</p>
                    </div>
                ) : (
                    services.map((service) => (
                        <div key={service.id} className="flex items-center justify-between p-4 bg-white border border-zinc-200 rounded-xl hover:border-black transition-colors group">
                            <div className="space-y-1">
                                <h3 className="font-bold text-lg">{service.name}</h3>
                                {service.description && <p className="text-sm text-zinc-500">{service.description}</p>}
                                <div className="flex items-center gap-4 text-sm text-zinc-500 font-medium">
                                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {service.duration} mins</span>
                                    <span className="flex items-center gap-1 font-bold text-black"><DollarSign className="w-4 h-4" /> {service.price}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => handleDelete(service.id)}
                                className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
