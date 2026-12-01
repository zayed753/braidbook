'use client'

interface AppointmentChipProps {
    time: string
    clientName: string
    variant?: 'blue' | 'teal'
    onClick?: () => void
}

export default function AppointmentChip({ time, clientName, variant = 'blue', onClick }: AppointmentChipProps) {
    const bgColor = variant === 'blue' ? 'bg-[#69d0ff]' : 'bg-[#00c58e]'
    const textColor = variant === 'blue' ? 'text-[#062130]' : 'text-[#041f16]'

    return (
        <button
            onClick={(event) => {
                event.stopPropagation()
                onClick?.()
            }}
            className={`
                w-full px-2 py-1.5 rounded-md text-left
                ${bgColor} ${textColor}
                hover:opacity-80 transition-opacity
                text-xs font-medium truncate
            `}
        >
            <span className="font-semibold">{time}</span>{' '}
            <span>{clientName}</span>
        </button>
    )
}
