import type { AiSettings, BoardItem, PrepSuggestion } from './types'

const fallbackSuggestion = (item: BoardItem): PrepSuggestion => ({
  summary: `Prep checklist for ${item.title}`,
  steps: [
    'Review role or syllabus requirements',
    'Map key skills/topics to your current readiness',
    'Schedule 2 focused preparation blocks this week',
  ],
  questions: [
    `Why are you interested in ${item.organization}?`,
    'What are your strongest relevant skills?',
    'What examples show measurable impact from your work?',
  ],
})

export async function generatePrepPlan(item: BoardItem, settings: AiSettings): Promise<PrepSuggestion> {
  if (settings.provider === 'none' || !settings.apiKey.trim()) {
    return fallbackSuggestion(item)
  }

  const prompt = `Return JSON with keys summary, steps (array), questions (array) for this item: ${JSON.stringify(item)}`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + settings.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: settings.model || 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
      }),
    })

    if (!response.ok) {
      return fallbackSuggestion(item)
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }

    const text = data.choices?.[0]?.message?.content
    if (!text) {
      return fallbackSuggestion(item)
    }

    const clean = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    const parsed = JSON.parse(clean) as Partial<PrepSuggestion>

    if (!parsed.summary || !Array.isArray(parsed.steps) || !Array.isArray(parsed.questions)) {
      return fallbackSuggestion(item)
    }

    return {
      summary: parsed.summary,
      steps: parsed.steps.map(String),
      questions: parsed.questions.map(String),
    }
  } catch {
    return fallbackSuggestion(item)
  }
}
