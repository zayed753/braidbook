export type DemoRole = 'customer' | 'braider'

const DEMO_KEY = 'braidbook_demo'

export function startDemoSession(role: DemoRole) {
    if (typeof window === 'undefined') return
    sessionStorage.setItem(DEMO_KEY, role)
}

export function getDemoRole(): DemoRole | null {
    if (typeof window === 'undefined') return null
    const role = sessionStorage.getItem(DEMO_KEY)
    return role === 'customer' || role === 'braider' ? role : null
}

export function isDemoCustomer() {
    return getDemoRole() === 'customer'
}

export function isDemoBraider() {
    return getDemoRole() === 'braider'
}

export function clearDemoSession() {
    if (typeof window === 'undefined') return
    sessionStorage.removeItem(DEMO_KEY)
}
