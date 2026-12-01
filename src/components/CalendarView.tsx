import type { BoardItem } from '../lib/types'

export function CalendarView({ items, onSelect }: { items: BoardItem[]; onSelect: (item: BoardItem) => void }) {
  const dated = items
    .filter((item) => item.dueDate)
    .sort((a, b) => new Date(a.dueDate as string).getTime() - new Date(b.dueDate as string).getTime())

  if (dated.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <p className="font-semibold text-slate-900">Nothing scheduled yet</p>
        <p className="mt-1 text-sm text-slate-500">Add a due date to an item and it will appear here.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {dated.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item)}
          className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <span className="text-[10px] font-semibold uppercase tracking-wide">
              {new Date(item.dueDate as string).toLocaleDateString(undefined, { month: 'short' })}
            </span>
            <span className="text-lg font-bold leading-5">
              {new Date(item.dueDate as string).toLocaleDateString(undefined, { day: 'numeric' })}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {item.type}
              </span>
            </div>
            <p className="mt-1 truncate text-sm text-slate-500">{item.organization}</p>
          </div>
          <span className="hidden shrink-0 text-xs font-medium text-slate-500 sm:block">
            {new Date(item.dueDate as string).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
          </span>
        </button>
      ))}
    </div>
  )
}
