import { Countdown } from './Countdown'
import type { BoardItem, ItemStatus } from '../lib/types'

const statusStyles: Record<ItemStatus, string> = {
  wishlist: 'bg-slate-100 text-slate-700 ring-slate-200',
  applied: 'bg-blue-50 text-blue-700 ring-blue-100',
  interview: 'bg-amber-50 text-amber-700 ring-amber-100',
  offer: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-100',
  scheduled: 'bg-violet-50 text-violet-700 ring-violet-100',
  completed: 'bg-teal-50 text-teal-700 ring-teal-100',
}

export function ItemCard({ item, onOpen }: { item: BoardItem; onOpen: (item: BoardItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="w-full rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-sm shadow-slate-200/50 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-sm font-bold uppercase text-indigo-700">
          {item.organization.trim().slice(0, 1) || item.type.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">{item.type}</p>
              <h3 className="mt-1 truncate text-sm font-semibold text-slate-900">{item.title}</h3>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ring-inset ${statusStyles[item.status]}`}>
              {item.status}
            </span>
          </div>
          <p className="mt-1 truncate text-sm text-slate-500">{item.organization}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs font-medium text-slate-400">{item.dueDate ? 'Next deadline' : 'No deadline set'}</span>
        <Countdown dueDate={item.dueDate} />
      </div>
    </button>
  )
}
