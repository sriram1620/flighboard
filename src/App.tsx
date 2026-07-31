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
import type { AiSettings, BoardItem } from './lib/types'

const aiStorageKey = 'flighboard_ai_settings'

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
        if (!term) {
          return true
        }
        return `${item.title} ${item.organization} ${item.status}`.toLowerCase().includes(term)
      }),
    [items, query],
  )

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
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <h1 className="mr-auto text-lg font-semibold text-slate-900">Flight Board</h1>
          <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="w-36 bg-transparent py-2 text-sm outline-none"
            />
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-2 text-sm"
            onClick={() => setView(view === 'board' ? 'calendar' : 'board')}
          >
            {view === 'board' ? <Calendar className="h-4 w-4" /> : <Grid className="h-4 w-4" />}
            {view === 'board' ? 'Calendar' : 'Board'}
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-2 text-sm"
            onClick={() => setShowAi(true)}
          >
            <Key className="h-4 w-4" /> AI
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-2 text-sm"
            onClick={() => {
              void enablePush()
            }}
          >
            <Bell className="h-4 w-4" /> Reminders
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-2 text-sm"
            onClick={() => downloadIcs(items)}
          >
            <Cloud className="h-4 w-4" /> Export
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-2 text-sm"
            onClick={() => setShowCreate((state) => !state)}
          >
            <Plus className="h-4 w-4" /> New
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-2 text-sm"
            onClick={() => {
              void auth.signOut()
            }}
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-4 p-4 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          {showCreate ? (
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Create item</h2>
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
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Edit item</h2>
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

          {view === 'board' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredItems.map((item) => (
                <div key={item.id} className="space-y-1">
                  <ItemCard item={item} onOpen={setDetail} />
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
                    onClick={() => setEditing(item)}
                  >
                    <Archive className="h-3 w-3" /> Edit
                  </button>
                </div>
              ))}
              {!loading && filteredItems.length === 0 ? (
                <p className="col-span-full rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
                  No items yet.
                </p>
              ) : null}
            </div>
          ) : (
            <CalendarView items={filteredItems} onSelect={setDetail} />
          )}
        </div>

        <aside>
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
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
              Select an item to see details.
            </div>
          )}
        </aside>
      </section>

      <AiSettingsModal open={showAi} value={aiSettings} onClose={() => setShowAi(false)} onChange={persistAiSettings} />
    </main>
  )
}

export default App
