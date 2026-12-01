import { useMemo, useState } from 'react'
import { Button, inputStyle } from './ui'
import type { BoardItem, ItemStatus, ItemType } from '../lib/types'

const statuses: ItemStatus[] = ['wishlist', 'applied', 'interview', 'offer', 'rejected', 'scheduled', 'completed']

interface ItemFormProps {
  userId: string
  initial?: BoardItem
  onSave: (item: Omit<BoardItem, 'id' | 'createdAt' | 'updatedAt'> | BoardItem) => Promise<void>
}

export function ItemForm({ userId, initial, onSave }: ItemFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [organization, setOrganization] = useState(initial?.organization ?? '')
  const [type, setType] = useState<ItemType>(initial?.type ?? 'job')
  const [status, setStatus] = useState<ItemStatus>(initial?.status ?? 'wishlist')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [link, setLink] = useState(initial?.link ?? '')
  const [dueDate, setDueDate] = useState(initial?.dueDate?.slice(0, 16) ?? '')
  const [reminderAt, setReminderAt] = useState(initial?.reminderAt?.slice(0, 16) ?? '')
  const [archived, setArchived] = useState(initial?.archived ?? false)

  const canSubmit = useMemo(() => title.trim().length > 1 && organization.trim().length > 1, [organization, title])

  async function submit() {
    const base = {
      userId,
      title: title.trim(),
      organization: organization.trim(),
      type,
      status,
      description: description.trim() || undefined,
      link: link.trim() || undefined,
      dueDate: dueDate || undefined,
      reminderAt: reminderAt || undefined,
      archived,
    }

    if (initial) {
      await onSave({ ...initial, ...base })
      return
    }

    await onSave(base)
    setTitle('')
    setOrganization('')
    setDescription('')
    setLink('')
    setDueDate('')
    setReminderAt('')
    setArchived(false)
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={inputStyle} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input
          className={inputStyle}
          placeholder="Organization"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <select className={inputStyle} value={type} onChange={(e) => setType(e.target.value as ItemType)}>
          <option value="job">Job</option>
          <option value="exam">Exam</option>
        </select>
        <select className={inputStyle} value={status} onChange={(e) => setStatus(e.target.value as ItemStatus)}>
          {statuses.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
      </div>
      <textarea
        className={inputStyle}
        placeholder="Notes"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
      />
      <input className={inputStyle} placeholder="Link" value={link} onChange={(e) => setLink(e.target.value)} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-slate-500">
          Due date
          <input
            type="datetime-local"
            className={`${inputStyle} mt-1`}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </label>
        <label className="text-xs text-slate-500">
          Reminder at
          <input
            type="datetime-local"
            className={`${inputStyle} mt-1`}
            value={reminderAt}
            onChange={(e) => setReminderAt(e.target.value)}
          />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} />
        Archived
      </label>
      <Button disabled={!canSubmit} onClick={() => void submit()}>
        {initial ? 'Save changes' : 'Create item'}
      </Button>
    </div>
  )
}
