type StudioAddress = {
    country?: string
    division?: string
    city?: string
} | null | undefined

const WEEKDAY_TO_INDEX: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
}

export function resolveStudioTimeZone(address?: StudioAddress): string {
    const division = address?.division?.toUpperCase()

    if (division === 'CA') return 'America/Los_Angeles'
    if (division === 'TX' || division === 'IL') return 'America/Chicago'
    if (division === 'CO') return 'America/Denver'

    // Demo braiders are US-based; default to Eastern (Brooklyn, Miami, Atlanta, NY).
    return 'America/New_York'
}

export function getStudioTimeZoneLabel(timeZone: string) {
    try {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone,
            timeZoneName: 'longGeneric',
        }).formatToParts(new Date())
        const name = parts.find((part) => part.type === 'timeZoneName')?.value
        return name ? `${name} (${timeZone})` : timeZone
    } catch {
        return timeZone
    }
}

export function getStudioDateKey(date: Date, timeZone: string) {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date)
}

function getZonedParts(instant: Date, timeZone: string) {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(instant)

    const lookup = Object.fromEntries(
        parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]),
    )

    return {
        year: Number(lookup.year),
        month: Number(lookup.month),
        day: Number(lookup.day),
        hour: Number(lookup.hour),
        minute: Number(lookup.minute),
    }
}

export function wallClockToUtc(dateKey: string, time: string, timeZone: string): Date {
    const [year, month, day] = dateKey.split('-').map(Number)
    const [hour, minute] = time.split(':').map(Number)

    let guess = Date.UTC(year, month - 1, day, hour, minute)

    for (let attempt = 0; attempt < 6; attempt += 1) {
        const zoned = getZonedParts(new Date(guess), timeZone)

        if (
            zoned.year === year
            && zoned.month === month
            && zoned.day === day
            && zoned.hour === hour
            && zoned.minute === minute
        ) {
            return new Date(guess)
        }

        const zonedAsUtc = Date.UTC(zoned.year, zoned.month - 1, zoned.day, zoned.hour, zoned.minute)
        const desiredAsUtc = Date.UTC(year, month - 1, day, hour, minute)
        guess += desiredAsUtc - zonedAsUtc
    }

    return new Date(guess)
}

export function getStudioDayOfWeek(dateKey: string, timeZone: string) {
    const noonUtc = wallClockToUtc(dateKey, '12:00', timeZone)
    const weekday = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(noonUtc)
    return WEEKDAY_TO_INDEX[weekday] ?? noonUtc.getUTCDay()
}

export function formatStudioDateTime(iso: string, timeZone: string) {
    const instant = new Date(iso)

    return {
        dateLabel: new Intl.DateTimeFormat('en-US', {
            timeZone,
            weekday: 'long',
            month: 'long',
            day: 'numeric',
        }).format(instant),
        timeLabel: new Intl.DateTimeFormat('en-US', {
            timeZone,
            hour: 'numeric',
            minute: '2-digit',
            timeZoneName: 'short',
        }).format(instant),
        timeZoneLabel: getStudioTimeZoneLabel(timeZone),
    }
}
