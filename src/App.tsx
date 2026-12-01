import { useMemo, useState } from 'react'
import { AiSettingsModal } from './components/AiSettingsModal'
import { CalendarView } from './components/CalendarView'
import { ItemCard } from './components/ItemCard'
import { ItemDetail } from './components/ItemDetail'
import { ItemForm } from './components/ItemForm'
import { Login } from './components/Login'
import { Archive, Bell, Calendar, Cloud, Grid, Key, LogOut, Plus, Search } from './components/ui'
import { useAttachments } from './hooks/useAttachments'
import { useAuth } from './hooks/useAuth'
import { useItems } from './hooks/useItems'
import { downloadIcs } from './lib/ics'
import { enablePush } from './lib/push'
import type { AiSettings, BoardItem, ItemStatus } from './lib/types'

const aiStorageKey = 'flighboard_ai_settings'
const statuses: ItemStatus[] = ['wishlist', 'applied', 'interview', 'offer', 'rejected', 'scheduled', 'completed']
const actionStyle =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'

function readAiSettings(): AiSettings {
  const raw = localStorage.getItem(aiStorageKey)
  if (!raw) {
    return { provider: 'none', apiKey: '', model: 'gpt-4o-mini' }
  }

  try {
    return JSON.parse(raw) as AiSettings
  } catch {
    return { provider: 'none', apiKey: '', model: 'gpt-4o-mini' }
  }
}

function App() {
  const auth = useAuth()
  const { items, loading, createItem, updateItem, deleteItem } = useItems(auth.user)
  const attachments = useAttachments(auth.user)

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ItemStatus | 'all'>('all')
  const [view, setView] = useState<'board' | 'calendar'>('board')
  const [detail, setDetail] = useState<BoardItem | null>(null)
  const [editing, setEditing] = useState<BoardItem | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [showAi, setShowAi] = useState(false)
  const [aiSettings, setAiSettings] = useState<AiSettings>(() => readAiSettings())

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const term = query.trim().toLowerCase()
        const matchesQuery = !term || `${item.title} ${item.organization} ${item.status}`.toLowerCase().includes(term)
        return matchesQuery && (statusFilter === 'all' || item.status === statusFilter)
      }),
    [items, query, statusFilter],
  )
  const activeCount = items.filter((item) => !item.archived && !['completed', 'rejected'].includes(item.status)).length
  const interviewCount = items.filter((item) => !item.archived && item.status === 'interview').length
  const offerCount = items.filter((item) => !item.archived && item.status === 'offer').length

  function persistAiSettings(value: AiSettings) {
    setAiSettings(value)
    localStorage.setItem(aiStorageKey, JSON.stringify(value))
  }

  if (auth.loading) {
    return <div className="p-8 text-sm text-slate-600">Loading…</div>
  }

  if (!auth.user) {
    return <Login onSignIn={auth.signIn} onSignUp={auth.signUp} supabaseEnabled={auth.supabaseEnabled} />
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100/60 via-slate-50 to-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <div className="mr-auto flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-lg shadow-indigo-200">
              F
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-950">Flight Board</h1>
              <p className="hidden text-xs text-slate-500 sm:block">Your career, in motion</p>
            </div>
          </div>
          <button
            type="button"
            className={actionStyle}
            onClick={() => setShowAi(true)}
          >
            <Key className="h-4 w-4" /> <span className="hidden sm:inline">AI prep</span>
          </button>
          <button
            type="button"
            className={actionStyle}
            onClick={() => {
              void enablePush()
            }}
          >
            <Bell className="h-4 w-4" /> <span className="hidden sm:inline">Reminders</span>
          </button>
          <button
            type="button"
            className={actionStyle}
            onClick={() => downloadIcs(items)}
          >
            <Cloud className="h-4 w-4" /> <span className="hidden sm:inline">Export</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            onClick={() => setShowCreate((state) => !state)}
          >
            <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Add item</span>
          </button>
          <button
            type="button"
            className={actionStyle}
            aria-label="Log out"
            onClick={() => {
              void auth.signOut()
            }}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-8 shadow-xl shadow-slate-300/50 sm:px-9 sm:py-10">
          <div className="absolute -right-16 -top-32 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
          <div className="absolute -bottom-48 right-1/3 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-indigo-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Your personal command center
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Make your next move count.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              Keep every application, interview, and exam on track. A clear view of what is next makes the whole journey
              feel closer.
            </p>
          </div>
          <div className="relative mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total tracked', value: items.length, tone: 'text-white' },
              { label: 'In progress', value: activeCount, tone: 'text-indigo-200' },
              { label: 'Interviews', value: interviewCount, tone: 'text-amber-200' },
              { label: 'Offers', value: offerCount, tone: 'text-emerald-200' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur">
                <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                <p className={`mt-1 text-2xl font-semibold tracking-tight ${stat.tone}`}>{stat.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-5">
          {showCreate ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 text-base font-semibold text-slate-900">Create a new item</h2>
              <ItemForm
                userId={auth.user.id}
                onSave={async (input) => {
                  await createItem(input as Omit<BoardItem, 'id' | 'createdAt' | 'updatedAt'>)
                  setShowCreate(false)
                }}
              />
            </div>
          ) : null}

          {editing ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 text-base font-semibold text-slate-900">Edit item</h2>
              <ItemForm
                userId={auth.user.id}
                initial={editing}
                onSave={async (input) => {
                  await updateItem(input as BoardItem)
                  setEditing(null)
                }}
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:p-4">
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl bg-slate-50 px-3">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search your applications..."
                aria-label="Search items"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </label>
            <label className="flex items-center gap-2 px-1 text-xs font-medium text-slate-500">
              <span className="sr-only">Filter by status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as ItemStatus | 'all')}
                className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="all">All statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">Your pipeline</h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
                {statusFilter !== 'all' ? ` · ${statusFilter}` : ''}
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm" aria-label="Choose view">
              <button
                type="button"
                onClick={() => setView('board')}
                aria-pressed={view === 'board'}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  view === 'board' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span className="inline-flex items-center gap-2"><Grid className="h-4 w-4" />Board</span>
              </button>
              <button
                type="button"
                onClick={() => setView('calendar')}
                aria-pressed={view === 'calendar'}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  view === 'calendar' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span className="inline-flex items-center gap-2"><Calendar className="h-4 w-4" />Calendar</span>
              </button>
            </div>
          </div>

          {view === 'board' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredItems.map((item) => (
                <div key={item.id} className="group space-y-2">
                  <ItemCard item={item} onOpen={setDetail} />
                  <button
                    type="button"
                    className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-700"
                    onClick={() => setEditing(item)}
                  >
                    <Archive className="h-3 w-3" /> Edit
                  </button>
                </div>
              ))}
              {loading ? (
                <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                  Loading your pipeline…
                </div>
              ) : filteredItems.length === 0 && !showCreate ? (
                <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Plus className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900">
                    {items.length === 0 ? 'Start building your pipeline' : 'No matching items'}
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                    {items.length === 0
                      ? 'Add your first job or exam to keep important dates and next steps in one place.'
                      : 'Try a different search or status filter to find what you are looking for.'}
                  </p>
                  {items.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => setShowCreate(true)}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                      <Plus className="h-4 w-4" /> Add your first item
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                Loading your calendar…
              </div>
            ) : (
              <CalendarView items={filteredItems} onSelect={setDetail} />
            )
          )}

          </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          {detail ? (
            <ItemDetail
              item={detail}
              attachments={attachments.forItem(detail.id)}
              aiSettings={aiSettings}
              onUpload={attachments.upload}
              onRemoveAttachment={attachments.remove}
              onDelete={async (id) => {
                await deleteItem(id)
                setDetail(null)
              }}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-10 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <Calendar className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">Your next step, at a glance</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
                Select an item from your pipeline to see its notes, attachments, and preparation tools.
              </p>
            </div>
          )}
        </aside>
        </section>
      </div>

      <AiSettingsModal open={showAi} value={aiSettings} onClose={() => setShowAi(false)} onChange={persistAiSettings} />
    </main>
  )
}

export default App
