import { Button, Modal, inputStyle } from './ui'
import type { AiSettings } from '../lib/types'

interface AiSettingsModalProps {
  open: boolean
  value: AiSettings
  onClose: () => void
  onChange: (value: AiSettings) => void
}

export function AiSettingsModal({ open, value, onClose, onChange }: AiSettingsModalProps) {
  return (
    <Modal open={open} title="AI Settings" onClose={onClose}>
      <div className="space-y-3">
        <select
          className={inputStyle}
          value={value.provider}
          onChange={(event) => onChange({ ...value, provider: event.target.value as AiSettings['provider'] })}
        >
          <option value="none">Disabled</option>
          <option value="openai">OpenAI</option>
          <option value="anthropic">Anthropic (fallback to OpenAI-compatible API)</option>
        </select>
        <input
          className={inputStyle}
          type="password"
          value={value.apiKey}
          placeholder="API key"
          onChange={(event) => onChange({ ...value, apiKey: event.target.value })}
        />
        <input
          className={inputStyle}
          value={value.model}
          placeholder="Model (e.g. gpt-4o-mini)"
          onChange={(event) => onChange({ ...value, model: event.target.value })}
        />
        <Button onClick={onClose}>Done</Button>
      </div>
    </Modal>
  )
}
