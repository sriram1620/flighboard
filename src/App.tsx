import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./hooks/useAuth";
import { useItems } from "./hooks/useItems";
import { supabase } from "./lib/supabase";
import { enablePushNotifications } from "./lib/push";
import { downloadICS, itemToVEVENT } from "./lib/ics";
import type { AiSettings, Item } from "./lib/types";
import { Login } from "./components/Login";
import { ItemCard } from "./components/ItemCard";
import { ItemForm } from "./components/ItemForm";
import { ItemDetail } from "./components/ItemDetail";
import { CalendarView } from "./components/CalendarView";
import { AiSettingsModal } from "./components/AiSettingsModal";
import { useTick } from "./components/Countdown";
import {
  COLORS, Modal, inputStyle,
  Plus, Search, Archive, Calendar, Bell, Cloud, Grid, Key, LogOut,
} from "./components/ui";

const AI_SETTINGS_KEY = "flightboard:ai-settings";

export default function App() {
  const { user, loading: authLoading, signOut } = useAuth();

  if (authLoading) {
    return <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.sub, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'JetBrains Mono', monospace" }}>Loading…</div>;
  }
  if (!user) return <Login />;

  return <Board userId={user.id} onSignOut={signOut} />;
}

function Board({ userId, onSignOut }: { userId: string; onSignOut: () => void }) {
  const { items, loading, create, update, remove } = useItems(userId);
  const now = useTick();

  const [view, setView] = useState<"dashboard" | "calendar" | "detail">("dashboard");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiSettings, setAiSettings] = useState<AiSettings | null>(() => {
    try { const raw = sessionStorage.getItem(AI_SETTINGS_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
  });
  const [notifStatus, setNotifStatus] = useState<string>(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
  const [notifBusy, setNotifBusy] = useState(false);

  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showArchived, setShowArchived] = useState(false);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("date");

  const filtered = useMemo(() => {
    let list = items.filter((i) => (showArchived ? true : !i.archived));
    list = list.filter((i) => (typeFilter === "all" ? true : i.type === typeFilter));
    if (statusFilter !== "all") list = list.filter((i) => i.status === statusFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((i) => i.title.toLowerCase().includes(q) || i.org.toLowerCase().includes(q) || i.tags.some((t) => t.toLowerCase().includes(q)));
    }
    list = [...list].sort((a, b) => {
      if (sortBy === "date") return a.date.localeCompare(b.date);
      if (sortBy === "priority") { const rank: Record<string, number> = { High: 0, Medium: 1, Low: 2 }; return rank[a.priority] - rank[b.priority]; }
      return a.title.localeCompare(b.title);
    });
    return list;
  }, [items, typeFilter, statusFilter, query, sortBy, showArchived]);

  const activeItem = items.find((i) => i.id === activeId) || null;
  const editingItem = items.find((i) => i.id === editingId) || null;
  const allStatuses = Array.from(new Set(items.map((i) => i.status)));
  const overdueCount = items.filter((i) => !i.archived && new Date(i.date).getTime() < now).length;
  const dueSoon = items.filter((i) => { if (i.archived) return false; const diff = new Date(i.date).getTime() - now; return diff > 0 && diff < 3 * 86400000; }).length;

  const saveAiSettings = (settings: AiSettings) => {
    setAiSettings(settings);
    try { sessionStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings)); } catch {}
    setShowAiModal(false);
  };

  const enableReminders = async () => {
    setNotifBusy(true);
    const res = await enablePushNotifications(userId);
    setNotifBusy(false);
    setNotifStatus(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
    if (!res.ok) alert(res.reason || "Couldn't enable push notifications.");
  };

  if (loading) {
    return <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.sub, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'JetBrains Mono', monospace" }}>Loading board…</div>;
  }

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.text, fontFamily: "'Inter', system-ui, sans-serif" }} className="p-5 md:p-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: COLORS.sub, letterSpacing: 1.5 }}>FLIGHT BOARD</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>Jobs & Exams Ops</div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div style={{ display: "flex", gap: 14, fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
            <div><span style={{ color: COLORS.sub }}>TRACKED </span><span style={{ color: COLORS.text, fontWeight: 700 }}>{items.filter((i) => !i.archived).length}</span></div>
            <div><span style={{ color: COLORS.sub }}>DUE ≤3D </span><span style={{ color: COLORS.amber, fontWeight: 700 }}>{dueSoon}</span></div>
            <div><span style={{ color: COLORS.sub }}>OVERDUE </span><span style={{ color: overdueCount ? COLORS.red : COLORS.sub, fontWeight: 700 }}>{overdueCount}</span></div>
          </div>
          <div className="flex items-center gap-1" title="Synced live via Supabase across every device you're signed into"
            style={{ padding: "5px 9px", borderRadius: 4, border: `1px solid ${COLORS.green}`, color: COLORS.green, fontSize: 11 }}>
            <Cloud size={12} /> Synced
          </div>
          <button onClick={enableReminders} disabled={notifBusy} title="Enable push notifications on this device"
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 4, border: `1px solid ${notifStatus === "granted" ? COLORS.green : COLORS.line}`, color: notifStatus === "granted" ? COLORS.green : COLORS.sub, fontSize: 12 }}>
            <Bell size={13} /> {notifStatus === "granted" ? "Reminders on" : notifBusy ? "Enabling…" : "Enable reminders"}
          </button>
          <button onClick={() => downloadICS("flightboard-all.ics", items.filter((i) => !i.archived).map(itemToVEVENT))}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 4, border: `1px solid ${COLORS.line}`, color: COLORS.sub, fontSize: 12 }}>
            <Calendar size={13} /> Export all
          </button>
          <button onClick={() => setShowAiModal(true)} className="flex items-center gap-1"
            style={{ padding: "6px 10px", borderRadius: 4, border: `1px solid ${aiSettings?.apiKey ? COLORS.purple : COLORS.line}`, color: aiSettings?.apiKey ? COLORS.purple : COLORS.sub, fontSize: 12 }}>
            <Key size={13} /> {aiSettings?.apiKey ? "AI set" : "Set AI key"}
          </button>
          <button onClick={onSignOut} title="Sign out" style={{ padding: "6px 8px", borderRadius: 4, border: `1px solid ${COLORS.line}`, color: COLORS.sub }}>
            <LogOut size={14} />
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-5">
        <button onClick={() => setView("dashboard")} className="flex items-center gap-1"
          style={{ padding: "7px 14px", borderRadius: 4, border: `1px solid ${view !== "calendar" ? COLORS.cyan : COLORS.line}`, color: view !== "calendar" ? COLORS.cyan : COLORS.sub, fontSize: 13, background: view !== "calendar" ? "rgba(94,234,212,0.08)" : "transparent" }}>
          <Grid size={14} /> Board
        </button>
        <button onClick={() => setView("calendar")} className="flex items-center gap-1"
          style={{ padding: "7px 14px", borderRadius: 4, border: `1px solid ${view === "calendar" ? COLORS.cyan : COLORS.line}`, color: view === "calendar" ? COLORS.cyan : COLORS.sub, fontSize: 13, background: view === "calendar" ? "rgba(94,234,212,0.08)" : "transparent" }}>
          <Calendar size={14} /> Calendar
        </button>
      </div>

      {view === "dashboard" && (
        <>
          <div className="flex flex-wrap gap-2 items-center mb-5">
            <div style={{ position: "relative", flex: "1 1 220px" }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: 10, color: COLORS.sub }} />
              <input style={{ ...inputStyle, paddingLeft: 32 }} placeholder="Search title, org, tag..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <select style={{ ...inputStyle, width: 110 }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="all">All types</option><option value="job">Job</option><option value="exam">Exam</option>
            </select>
            <select style={{ ...inputStyle, width: 140 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>{allStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select style={{ ...inputStyle, width: 130 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date">Sort: Date</option><option value="priority">Sort: Priority</option><option value="title">Sort: Title</option>
            </select>
            <button onClick={() => setShowArchived((v) => !v)}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", borderRadius: 4, border: `1px solid ${showArchived ? COLORS.purple : COLORS.line}`, color: showArchived ? COLORS.purple : COLORS.sub, fontSize: 13 }}>
              <Archive size={14} /> {showArchived ? "Hide archived" : "Show archived"}
            </button>
            <button onClick={() => { setEditingId(null); setShowForm(true); }}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 4, border: "none", background: COLORS.cyan, color: "#082027", fontWeight: 600, fontSize: 13 }}>
              <Plus size={15} /> Add item
            </button>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: COLORS.sub, border: `1px dashed ${COLORS.line}`, borderRadius: 6 }}>
              Nothing matches these filters. Add a job or exam, or clear a filter.
            </div>
          ) : (
            <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
              {filtered.map((item) => <ItemCard key={item.id} item={item} now={now} onOpen={(id) => { setActiveId(id); setView("detail"); }} />)}
            </div>
          )}
        </>
      )}

      {view === "calendar" && <CalendarView items={items} onOpen={(id) => { setActiveId(id); setView("detail"); }} />}

      {view === "detail" && activeItem && (
        <ItemDetail
          item={activeItem}
          now={now}
          userId={userId}
          aiSettings={aiSettings}
          onBack={() => setView("dashboard")}
          onUpdate={update}
          onDelete={(id) => { remove(id); setView("dashboard"); }}
          onEdit={(id) => { setEditingId(id); setShowForm(true); }}
          onNeedSettings={() => setShowAiModal(true)}
        />
      )}

      {showForm && (
        <Modal title={editingItem ? "Edit item" : "Add job or exam"} onClose={() => setShowForm(false)}>
          <ItemForm
            initial={editingItem}
            onSave={(data) => { if (editingItem) update(editingItem.id, data); else create(data as Partial<Item>); setShowForm(false); }}
            onCancel={() => setShowForm(false)}
          />
        </Modal>
      )}

      {showAiModal && <AiSettingsModal initial={aiSettings} onSave={saveAiSettings} onClose={() => setShowAiModal(false)} />}
    </div>
  );
}
