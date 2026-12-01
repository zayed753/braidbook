'use client'

import { useEffect } from 'react'

export default function AutoSignOutOnClose() {
    useEffect(() => {
        function handlePageHide() {
            try {
                const payload = new Blob(['{}'], { type: 'application/json' })

                if (navigator.sendBeacon) {
                    navigator.sendBeacon('/api/auth/signout', payload)
                    return
                }

                void fetch('/api/auth/signout', {
                    method: 'POST',
                    keepalive: true,
                    credentials: 'same-origin',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: '{}',
                })
            } catch {
                // Ignore close-time signout failures.
            }
        }

        window.addEventListener('pagehide', handlePageHide)
        return () => window.removeEventListener('pagehide', handlePageHide)
    }, [])

    return null
}
