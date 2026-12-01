import { useState } from 'react'
import { generatePrepPlan } from '../lib/ai'
import type { AiSettings, BoardItem, PrepSuggestion } from '../lib/types'
import { Button } from './ui'

interface AiPrepPanelProps {
  item: BoardItem
  settings: AiSettings
}

export function AiPrepPanel({ item, settings }: AiPrepPanelProps) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PrepSuggestion | null>(null)

  async function run() {
    setLoading(true)
    const response = await generatePrepPlan(item, settings)
    setResult(response)
    setLoading(false)
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-900">AI Prep</h4>
        <Button className="px-2 py-1 text-xs" onClick={() => void run()} disabled={loading}>
          {loading ? 'Thinking…' : 'Generate'}
        </Button>
      </div>
      {!result ? <p className="text-xs text-slate-600">Generate interview/exam prep for this item.</p> : null}
      {result ? (
        <div className="space-y-2 text-xs text-slate-700">
          <p className="font-medium">{result.summary}</p>
          <ul className="list-inside list-disc">
            {result.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
