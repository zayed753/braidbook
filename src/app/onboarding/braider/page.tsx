'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, ArrowLeft, Check, MapPin, Smartphone, Monitor, Scissors, Sparkles, Eye, Heart, Smile, Sun, Bath, Hand, HeartPulse, Dumbbell, Dog, Grid3X3 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { isDemoBraider } from '@/lib/demo/session'

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7

const categories = [
    { id: 'hair_salon', name: 'Hair salon', icon: Scissors },
    { id: 'nails', name: 'Nails', icon: Hand },
    { id: 'eyebrows_lashes', name: 'Eyebrows & lashes', icon: Eye },
    { id: 'beauty_salon', name: 'Beauty salon', icon: Sparkles },
    { id: 'medspa', name: 'Medspa', icon: Heart },
    { id: 'barber', name: 'Barber', icon: Scissors },
    { id: 'massage', name: 'Massage', icon: Hand },
    { id: 'spa_sauna', name: 'Spa & sauna', icon: Bath },
    { id: 'waxing_salon', name: 'Waxing salon', icon: Smile },
    { id: 'tattooing_piercing', name: 'Tattooing & piercing', icon: Heart },
    { id: 'tanning_studio', name: 'Tanning studio', icon: Sun },
    { id: 'fitness_recovery', name: 'Fitness & recovery', icon: Dumbbell },
    { id: 'physical_therapy', name: 'Physical therapy', icon: HeartPulse },
    { id: 'health_practice', name: 'Health practice', icon: HeartPulse },
    { id: 'pet_grooming', name: 'Pet grooming', icon: Dog },
    { id: 'other', name: 'Other', icon: Grid3X3 },
]

const serviceLocations = [
    { id: 'physical', label: 'Clients come to me at a physical location', icon: MapPin },
    { id: 'mobile', label: 'I visit my clients as a mobile operator', icon: Smartphone },
    { id: 'virtual', label: 'I provide virtual services online', icon: Monitor },
]

const previousSoftware = [
    'Acuity', 'Booksy', 'Calendly', 'Goldie', 'Janeapp', 'Mindbody',
    'Salon Iris', 'Setmore', 'Shortcuts', 'Square', 'Styleseat',
    'Timely', 'Treatwell', 'Vagaro', 'Zenoti', "I'm not using any software", 'Other'
]

const referralSources = [
    'Recommended by a friend',
    'Search engine (e.g. Google, Bing)',
    'Social media',
    'Advert in the mail',
    'Magazine ad',
    'Ratings website (e.g. Capterra, Trustpilot)',
    'AI Chatbot (e.g. ChatGPT, Gemini, DeepSeek)',
    'Other'
]

export default function BraiderOnboardingPage() {
    const router = useRouter()
    const demoMode = typeof window !== 'undefined' && isDemoBraider()
    const [step, setStep] = useState<Step>(1)
    const [loading, setLoading] = useState(false)
    const [accessChecked, setAccessChecked] = useState(demoMode)

    // Step 1: Business name
    const [businessName, setBusinessName] = useState(() =>
        typeof window !== 'undefined' && isDemoBraider() ? 'Emma Crown Braids Studio' : '',
    )
    const [website, setWebsite] = useState('')

    // Step 2: Categories (max 3, first is primary)
    const [selectedCategories, setSelectedCategories] = useState<string[]>([])

    // Step 3: Service locations
    const [selectedLocations, setSelectedLocations] = useState<string[]>([])

    // Step 4: Physical address
    const [address, setAddress] = useState({
        street: '',
        city: '',
        division: '',
        district: '',
        country: 'USA',
    })

    useEffect(() => {
        if (demoMode) {
            return
        }

        const supabase = createClient()
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (!user) {
                router.replace('/')
                return
            }

            setAccessChecked(true)
        })
    }, [router, demoMode])

    // Step 5: Previous software
    const [currentSoftware, setCurrentSoftware] = useState('')

    // Step 6: How did you hear
    const [referralSource, setReferralSource] = useState('')

    const handleCategoryToggle = (categoryId: string) => {
        if (selectedCategories.includes(categoryId)) {
            setSelectedCategories(selectedCategories.filter(id => id !== categoryId))
        } else if (selectedCategories.length < 3) {
            setSelectedCategories([...selectedCategories, categoryId])
        }
    }

    const handleLocationToggle = (locationId: string) => {
        if (selectedLocations.includes(locationId)) {
            setSelectedLocations(selectedLocations.filter(id => id !== locationId))
        } else {
            setSelectedLocations([...selectedLocations, locationId])
        }
    }

    const getNextStep = (): Step => {
        if (step === 3 && !selectedLocations.includes('physical')) {
            return 5 // Skip address step
        }
        return (step + 1) as Step
    }

    const getPrevStep = (): Step => {
        if (step === 5 && !selectedLocations.includes('physical')) {
            return 3 // Skip address step going back
        }
        return (step - 1) as Step
    }

    const handleContinue = async () => {
        if (step === 6) {
            // Show success page
            setStep(7)
        } else if (step < 7) {
            setStep(getNextStep())
        }
    }

    const handleDone = async () => {
        setLoading(true)

        if (demoMode) {
            router.push('/dashboard/braider')
            return
        }

        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (user) {
            await supabase.from('profiles').update({
                business_name: businessName,
                website: website,
                categories: selectedCategories,
                service_locations: selectedLocations,
                address: selectedLocations.includes('physical') ? address : null,
                current_software: currentSoftware,
                referral_source: referralSource,
                onboarding_completed: true,
            }).eq('user_id', user.id).eq('user_type', 'braider')
        }

        router.push('/dashboard/braider')
    }

    const goBack = () => {
        if (step > 1 && step !== 7) {
            setStep(getPrevStep())
        } else if (step === 1) {
            router.back()
        }
    }

    const canContinue = () => {
        switch (step) {
            case 1: return businessName.trim().length > 0
            case 2: return selectedCategories.length > 0
            case 3: return selectedLocations.length > 0
            case 4: return !selectedLocations.includes('physical') || address.street.length > 0
            case 5: return currentSoftware.length > 0
            case 6: return referralSource.length > 0
            default: return true
        }
    }

    const totalSteps = selectedLocations.includes('physical') ? 6 : 5
    const currentProgress = step === 7 ? totalSteps : (step > 4 && !selectedLocations.includes('physical') ? step - 1 : step)
    const progressWidth = `${(currentProgress / totalSteps) * 100}%`

    if (!accessChecked) {
        return <div className="min-h-screen bg-[#1a1a1a]" />
    }

    // Success page
    if (step === 7) {
        return (
            <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center">
                <div className="text-center space-y-6">
                    <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-[#EF6997] via-[#E85CBA] to-[#B84CDC] flex items-center justify-center">
                        <Check className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-[32px] font-bold text-white">Your business is set up!</h1>
                    <p className="text-white/60">Enjoy 14 days free of using BraidBook for business</p>
                    <button
                        onClick={handleDone}
                        disabled={loading}
                        className="px-10 py-3.5 bg-white text-[#141414] font-semibold rounded-full hover:bg-white/90 transition-colors"
                    >
                        {loading ? 'Loading...' : 'Done'}
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#1a1a1a] text-white">
            {/* Progress Bar */}
            <div className="fixed top-0 left-0 right-0 h-1 bg-white/10 z-20">
                <div
                    className="h-full bg-[#6950F3] transition-all duration-500"
                    style={{ width: progressWidth }}
                />
            </div>

            {/* Header */}
            <div className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-8 z-10 bg-[#1a1a1a]/80 backdrop-blur-sm">
                <button
                    onClick={goBack}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/dashboard/braider')}
                        className="px-6 py-2.5 bg-white/10 text-white font-medium rounded-full hover:bg-white/20 transition-colors"
                    >
                        Close
                    </button>
                    {step === 6 ? (
                        <button
                            onClick={handleContinue}
                            disabled={!canContinue()}
                            className="px-6 py-2.5 bg-[#F97316] text-white font-semibold rounded-full hover:bg-[#EA580C] transition-colors disabled:opacity-50"
                        >
                            Done
                        </button>
                    ) : (
                        <button
                            onClick={handleContinue}
                            disabled={!canContinue()}
                            className="flex items-center gap-2 px-6 py-2.5 bg-white text-[#141414] font-semibold rounded-full hover:bg-white/90 transition-colors disabled:opacity-50"
                        >
                            Continue <ArrowRight className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Main Content */}
            <div className="min-h-screen flex items-center justify-center px-8 pt-20 pb-8">
                <div className="max-w-4xl w-full">
                    {/* Step 1: Business Name */}
                    {step === 1 && (
                        <div className="max-w-xl mx-auto space-y-8">
                            <div className="space-y-4">
                                <span className="text-[14px] text-white/60 uppercase tracking-wider">Account setup</span>
                                <h1 className="text-[40px] font-bold leading-tight">What&apos;s your business name?</h1>
                                <p className="text-[16px] text-white/60">
                                    This is the brand name your clients will see. Your billing and legal name can be added later.
                                </p>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-[14px] font-semibold">Business name</label>
                                    <input
                                        type="text"
                                        value={businessName}
                                        onChange={(e) => setBusinessName(e.target.value)}
                                        className="w-full p-4 bg-transparent border border-white/20 rounded-xl text-[16px] focus:ring-2 focus:ring-[#6950F3] focus:border-transparent outline-none transition-all mt-2"
                                        autoFocus
                                    />
                                </div>

                                <div>
                                    <label className="text-[14px] font-semibold">Website <span className="text-white/40">(Optional)</span></label>
                                    <input
                                        type="url"
                                        value={website}
                                        onChange={(e) => setWebsite(e.target.value)}
                                        placeholder="www.yoursite.com"
                                        className="w-full p-4 bg-transparent border border-white/20 rounded-xl text-[16px] focus:ring-2 focus:ring-[#6950F3] focus:border-transparent outline-none transition-all mt-2 placeholder:text-white/30"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Categories */}
                    {step === 2 && (
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <span className="text-[14px] text-white/60 uppercase tracking-wider">Account setup</span>
                                <h1 className="text-[40px] font-bold leading-tight">Select categories that best describe your business</h1>
                                <p className="text-[16px] text-white/60">
                                    Choose your primary and up to 3 related service type
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {categories.map((category) => {
                                    const isSelected = selectedCategories.includes(category.id)
                                    const selectionIndex = selectedCategories.indexOf(category.id)
                                    const isPrimary = selectionIndex === 0
                                    const Icon = category.icon

                                    return (
                                        <button
                                            key={category.id}
                                            onClick={() => handleCategoryToggle(category.id)}
                                            className={`relative p-6 rounded-xl border ${isSelected
                                                ? 'border-[#6950F3] bg-[#6950F3]/10'
                                                : 'border-white/20 hover:border-white/40'
                                                } transition-all text-left`}
                                        >
                                            {isSelected && (
                                                <div className="absolute top-3 right-3">
                                                    {isPrimary ? (
                                                        <span className="px-2 py-1 bg-[#6950F3] text-white text-xs font-semibold rounded-full">
                                                            Primary
                                                        </span>
                                                    ) : (
                                                        <span className="w-6 h-6 bg-[#6950F3] text-white text-xs font-semibold rounded-full flex items-center justify-center">
                                                            {selectionIndex + 1}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                            <Icon className="w-6 h-6 mb-3 text-white/80" />
                                            <span className="font-medium">{category.name}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {/* Step 3: Service Locations */}
                    {step === 3 && (
                        <div className="max-w-xl mx-auto space-y-8">
                            <div className="space-y-4">
                                <span className="text-[14px] text-white/60 uppercase tracking-wider">Account setup</span>
                                <h1 className="text-[40px] font-bold leading-tight">Where do you provide your services?</h1>
                            </div>

                            <div className="space-y-4">
                                {serviceLocations.map((location) => {
                                    const isSelected = selectedLocations.includes(location.id)

                                    return (
                                        <button
                                            key={location.id}
                                            onClick={() => handleLocationToggle(location.id)}
                                            className={`w-full p-5 rounded-xl border flex items-center justify-between ${isSelected
                                                ? 'border-[#6950F3] bg-[#6950F3]/10'
                                                : 'border-white/20 hover:border-white/40'
                                                } transition-all text-left`}
                                        >
                                            <span className="font-medium">{location.label}</span>
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-[#6950F3] bg-[#6950F3]' : 'border-white/40'
                                                }`}>
                                                {isSelected && <Check className="w-4 h-4" />}
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {/* Step 4: Physical Location */}
                    {step === 4 && (
                        <div className="max-w-xl mx-auto space-y-8">
                            <div className="space-y-4">
                                <span className="text-[14px] text-white/60 uppercase tracking-wider">Account setup</span>
                                <h1 className="text-[40px] font-bold leading-tight">Set your venue&apos;s physical location</h1>
                                <p className="text-[16px] text-white/60">
                                    Add your primary business location so your clients can easily find you. Additional locations can be added later.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div className="p-5 bg-white/5 rounded-xl border border-white/10">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-2 flex-1">
                                            <input
                                                type="text"
                                                value={address.street}
                                                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                                                placeholder="Enter street address"
                                                className="bg-transparent text-white font-medium outline-none w-full placeholder:text-white/40"
                                            />
                                            <input
                                                type="text"
                                                value={address.city}
                                                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                                                placeholder="City, Division"
                                                className="bg-transparent text-white/60 outline-none w-full placeholder:text-white/40 text-sm"
                                            />
                                            <input
                                                type="text"
                                                value={address.district}
                                                onChange={(e) => setAddress({ ...address, district: e.target.value })}
                                                placeholder="District"
                                                className="bg-transparent text-white/60 outline-none w-full placeholder:text-white/40 text-sm"
                                            />
                                            <p className="text-white/60 text-sm">{address.country}</p>
                                        </div>
                                        <button className="px-4 py-2 border border-white/20 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors">
                                            Edit
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="font-semibold">Is the pin in the right location?</p>
                                    <p className="text-white/60 text-sm">Move the pin to your location</p>
                                    <div className="h-[200px] bg-white/10 rounded-xl flex items-center justify-center">
                                        <div className="text-center text-white/40">
                                            <MapPin className="w-8 h-8 mx-auto mb-2" />
                                            <p className="text-sm">Map preview</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 5: Previous Software */}
                    {step === 5 && (
                        <div className="max-w-xl mx-auto space-y-8">
                            <div className="space-y-4">
                                <span className="text-[14px] text-white/60 uppercase tracking-wider">Account setup</span>
                                <h1 className="text-[40px] font-bold leading-tight">Which software are you currently using?</h1>
                                <p className="text-[16px] text-white/60">
                                    If you&apos;re looking to switch, we can help speed up your business setup and import your data into your new BraidBook account.
                                </p>
                            </div>

                            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                                {previousSoftware.map((software) => (
                                    <button
                                        key={software}
                                        onClick={() => setCurrentSoftware(software)}
                                        className="w-full p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors text-left"
                                    >
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${currentSoftware === software ? 'border-[#6950F3] bg-[#6950F3]' : 'border-white/40'
                                            }`}>
                                            {currentSoftware === software && <div className="w-2 h-2 bg-white rounded-full" />}
                                        </div>
                                        <span className="font-medium">{software}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 6: How did you hear */}
                    {step === 6 && (
                        <div className="max-w-xl mx-auto space-y-8">
                            <div className="space-y-4">
                                <span className="text-[14px] text-white/60 uppercase tracking-wider">Account setup</span>
                                <h1 className="text-[40px] font-bold leading-tight">How did you hear about BraidBook?</h1>
                            </div>

                            <div className="space-y-2">
                                {referralSources.map((source) => (
                                    <button
                                        key={source}
                                        onClick={() => setReferralSource(source)}
                                        className="w-full p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors text-left"
                                    >
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${referralSource === source ? 'border-[#6950F3] bg-[#6950F3]' : 'border-white/40'
                                            }`}>
                                            {referralSource === source && <div className="w-2 h-2 bg-white rounded-full" />}
                                        </div>
                                        <span className="font-medium">{source}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
