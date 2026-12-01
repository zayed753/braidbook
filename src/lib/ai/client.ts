export type ChatMessage = {
    role: 'system' | 'user' | 'assistant'
    content: string
}

export type AiCompletionResult =
    | { ok: true; text: string }
    | { ok: false; error: string; unavailable?: boolean }

function getAiConfig() {
    const apiKey = process.env.AI_API_KEY ?? process.env.OPENAI_API_KEY
    const baseUrl = (process.env.AI_API_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '')
    const model = process.env.AI_MODEL ?? 'gpt-4o-mini'
    return { apiKey, baseUrl, model }
}

export function isAiConfigured() {
    return Boolean(process.env.AI_API_KEY ?? process.env.OPENAI_API_KEY)
}

export async function createChatCompletion(messages: ChatMessage[]): Promise<AiCompletionResult> {
    const { apiKey, baseUrl, model } = getAiConfig()

    if (!apiKey) {
        return {
            ok: false,
            error: 'AI assistant is not configured. Add AI_API_KEY to enable style suggestions.',
            unavailable: true,
        }
    }

    try {
        const response = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model,
                temperature: 0.4,
                messages,
            }),
        })

        if (!response.ok) {
            const body = await response.text()
            return { ok: false, error: `AI provider error (${response.status}): ${body.slice(0, 200)}` }
        }

        const json = (await response.json()) as {
            choices?: Array<{ message?: { content?: string } }>
        }
        const text = json.choices?.[0]?.message?.content?.trim()
        if (!text) {
            return { ok: false, error: 'AI provider returned an empty response.' }
        }

        return { ok: true, text }
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown AI error'
        return { ok: false, error: message }
    }
}
