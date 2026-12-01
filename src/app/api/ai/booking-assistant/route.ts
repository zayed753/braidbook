import { NextResponse } from 'next/server'
import { createChatCompletion, isAiConfigured } from '@/lib/ai/client'
import { DEMO_MARKETPLACE_CITIES } from '@/lib/marketplace-cities'

export const runtime = 'nodejs'

type BookingAssistantRequest = {
    message?: string
    budget?: string
    hairGoal?: string
    city?: string
}

export async function POST(request: Request) {
    const body = (await request.json()) as BookingAssistantRequest
    const message = body.message?.trim()
    const budget = body.budget?.trim() || 'flexible'
    const hairGoal = body.hairGoal?.trim() || 'protective braids'
    const city = body.city?.trim() || 'my area'

    if (!message) {
        return NextResponse.json({ error: 'Message is required.' }, { status: 400 })
    }

    const result = await createChatCompletion([
        {
            role: 'system',
            content:
                'You are BraidBook\'s booking assistant for hair braiders. Give concise, friendly advice: suggest 2-3 braid styles that match the client goal, estimated duration, and a realistic price range in USD. Mention they can search BraidBook to book a verified braider. Never invent specific braider names.',
        },
        {
            role: 'user',
            content: `Client message: ${message}\nGoal: ${hairGoal}\nBudget: ${budget}\nCity: ${city}`,
        },
    ])

    if (!result.ok) {
        const demoCities = DEMO_MARKETPLACE_CITIES.map((entry) => entry.city).join(', ')
        const cityLine = city && city !== 'my area'
            ? `\n\nTry searching BraidBook for "${hairGoal}" in ${city} to see matching demo studios.`
            : `\n\nDemo studios are available in ${demoCities}.`

        return NextResponse.json(
            {
                error: result.error,
                unavailable: result.unavailable ?? false,
                fallback:
                    `Try knotless braids for a lightweight everyday look (3–4 hrs, ~$150–220), stitch braids for crisp parts (2–3 hrs, ~$120–180), or passion twists for texture (3 hrs, ~$160–200).${cityLine}${!isAiConfigured() ? '\n\n(Live AI suggestions are off in this demo — these tips are generated locally from your inputs.)' : ''}`,
            },
            { status: result.unavailable ? 200 : 502 },
        )
    }

    return NextResponse.json({ reply: result.text })
}
