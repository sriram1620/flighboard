import type { BoardItem } from '../lib/types'

export function CalendarView({ items, onSelect }: { items: BoardItem[]; onSelect: (item: BoardItem) => void }) {
  const dated = items
    .filter((item) => item.dueDate)
    .sort((a, b) => new Date(a.dueDate as string).getTime() - new Date(b.dueDate as string).getTime())

  if (dated.length === 0) {
    return <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">No dated items.</p>
  }

  return (
    <div className="space-y-2">
      {dated.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item)}
          className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-left"
        >
          <div>
            <p className="text-sm font-medium text-slate-900">{item.title}</p>
            <p className="text-xs text-slate-600">{item.organization}</p>
          </div>
          <span className="text-xs text-slate-500">{new Date(item.dueDate as string).toLocaleString()}</span>
        </button>
      ))}
    </div>
  )
}
