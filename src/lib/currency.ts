export function formatUsd(value: number | string, options?: { decimals?: number }) {
    const amount = Number(value)
    const decimals = options?.decimals ?? 2

    if (Number.isNaN(amount)) {
        return 'USD 0.00'
    }

    return `USD ${amount.toFixed(decimals)}`
}

export function formatUsdPrice(value: number | string) {
    const amount = Number(value)

    if (Number.isNaN(amount)) {
        return '$0'
    }

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount)
}
