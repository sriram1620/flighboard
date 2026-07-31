import { Countdown } from './Countdown'
import type { BoardItem } from '../lib/types'

export function ItemCard({ item, onOpen }: { item: BoardItem; onOpen: (item: BoardItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="w-full rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-300"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">{item.type}</p>
          <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
          <p className="text-sm text-slate-600">{item.organization}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">{item.status}</span>
      </div>
      <div className="mt-3">
        <Countdown dueDate={item.dueDate} />
      </div>
    </button>
  )
}
