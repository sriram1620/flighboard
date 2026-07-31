export function Countdown({ dueDate }: { dueDate?: string }) {
  if (!dueDate) {
    return <span className="text-xs text-slate-500">No due date</span>
  }

  const diff = new Date(dueDate).getTime() - Date.now()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  const label = days >= 0 ? `${days} day${days === 1 ? '' : 's'} left` : `${Math.abs(days)} day(s) overdue`

  return <span className="text-xs text-slate-500">{label}</span>
}
