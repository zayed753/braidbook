'use client'

import { useState } from 'react'
import Image from 'next/image'

function getInitials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'B'
}

export default function AvatarCircle({
    name,
    src,
    sizeClass = 'w-9 h-9',
    textClass = 'text-sm',
}: {
    name: string
    src?: string | null
    sizeClass?: string
    textClass?: string
}) {
    const [imageFailed, setImageFailed] = useState(false)
    const showImage = Boolean(src) && !imageFailed

    return (
        <div className={`relative ${sizeClass} rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold overflow-hidden shrink-0`}>
            {showImage ? (
                <Image
                    src={src!}
                    alt={name}
                    fill
                    sizes="40px"
                    className="object-cover"
                    onError={() => setImageFailed(true)}
                />
            ) : (
                <span className={textClass}>{getInitials(name)}</span>
            )}
        </div>
    )
}
