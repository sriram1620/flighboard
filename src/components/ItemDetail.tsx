import { useState } from "react";
import type { AiSettings, Item, PlanStep } from "../lib/types";
import { useAttachments } from "../hooks/useAttachments";
import { downloadICS, itemToVEVENT } from "../lib/ics";
import { progressOf } from "./ItemCard";
import { Countdown } from "./Countdown";
import { AiPrepPanel } from "./AiPrepPanel";
import {
  COLORS, Pill, ProgressBar, statusTone, priorityTone, FieldLabel, inputStyle,
  ChevronLeft, Calendar, Archive, Trash2, Check, X, Plus, Paperclip, Upload,
} from "./ui";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function ItemDetail({
  item,
  now,
  userId,
  aiSettings,
  onBack,
  onUpdate,
  onDelete,
  onEdit,
  onNeedSettings,
}: {
  item: Item;
  now: number;
  userId: string;
  aiSettings: AiSettings | null;
  onBack: () => void;
  onUpdate: (id: string, patch: Partial<Item>) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onNeedSettings: () => void;
}) {
  const pct = progressOf(item);
  const [newStep, setNewStep] = useState("");
  const { attachments, upload, remove: removeAttachment, getUrl } = useAttachments(item.id, userId);

  const toggleStep = (id: string) =>
    onUpdate(item.id, { plan_steps: item.plan_steps.map((s) => (s.id === id ? { ...s, done: !s.done } : s)) });
  const addStep = () => {
    if (!newStep.trim()) return;
    const step: PlanStep = { id: uid(), text: newStep.trim(), done: false };
    onUpdate(item.id, { plan_steps: [...item.plan_steps, step] });
    setNewStep("");
  };
  const removeStep = (id: string) => onUpdate(item.id, { plan_steps: item.plan_steps.filter((s) => s.id !== id) });

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      if (file.size > 8 * 1024 * 1024) {
        alert(`${file.name} is over 8MB — skipped.`);
        continue;
      }
      try {
        await upload(file);
      } catch (err: any) {
        alert(`Upload failed: ${err.message || err}`);
      }
    }
    e.target.value = "";
  };

  const openAttachment = async (path: string) => {
    try {
      const url = await getUrl(path);
      window.open(url, "_blank");
    } catch (err: any) {
      alert(`Couldn't open file: ${err.message || err}`);
    }
  };

  const applyAiPlan = (result: { summary: string; steps: string[] }) => {
    const newSteps: PlanStep[] = (result.steps || []).map((text) => ({ id: uid(), text, done: false }));
    onUpdate(item.id, {
      plan_steps: [...item.plan_steps, ...newSteps],
      notes: item.notes ? `${item.notes}\n\n[AI summary] ${result.summary}` : `[AI summary] ${result.summary}`,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <button onClick={onBack} className="flex items-center gap-1" style={{ color: COLORS.sub, fontSize: 13, width: "fit-content" }}>
        <ChevronLeft size={15} /> Back to board
      </button>

      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Pill tone={item.type === "job" ? "cyan" : "amber"}>{item.type}</Pill>
            <Pill tone={statusTone(item.status)}>{item.status}</Pill>
            <Pill tone={priorityTone(item.priority)}>{item.priority}</Pill>
            {item.archived && <Pill tone="purple">Archived</Pill>}
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>{item.title}</div>
          <div style={{ fontSize: 14, color: COLORS.sub }}>{item.org}</div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => downloadICS(`${item.title}.ics`, [itemToVEVENT(item)])} title="Add to calendar"
            style={{ padding: "8px 10px", borderRadius: 4, border: `1px solid ${COLORS.line}`, color: COLORS.cyan }}>
            <Calendar size={15} />
          </button>
          <button onClick={() => onUpdate(item.id, { archived: !item.archived })} title={item.archived ? "Unarchive" : "Archive"}
            style={{ padding: "8px 10px", borderRadius: 4, border: `1px solid ${COLORS.line}`, color: item.archived ? COLORS.purple : COLORS.sub }}>
            <Archive size={15} />
          </button>
          <button onClick={() => onEdit(item.id)} style={{ padding: "8px 14px", borderRadius: 4, border: `1px solid ${COLORS.line}`, color: COLORS.text, fontSize: 13 }}>Edit</button>
          <button onClick={() => { if (confirm("Remove this item from the board?")) onDelete(item.id); }} style={{ padding: "8px 10px", borderRadius: 4, border: `1px solid ${COLORS.red}55`, color: COLORS.red }}>
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18 }}>
        <FieldLabel>Countdown</FieldLabel>
        <Countdown date={item.date} now={now} />
        <div style={{ fontSize: 12, color: COLORS.sub, marginTop: 4 }}>{new Date(item.date).toLocaleString()}</div>
      </div>

      <AiPrepPanel item={item} aiSettings={aiSettings} onApply={applyAiPlan} onNeedSettings={onNeedSettings} />

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18 }}>
        <div className="flex justify-between items-center mb-3">
          <FieldLabel>Prep plan / checklist</FieldLabel>
          <span style={{ fontSize: 12, color: COLORS.sub, fontFamily: "'JetBrains Mono', monospace" }}>{pct}%</span>
        </div>
        <ProgressBar pct={pct} />
        <div className="flex flex-col gap-1 mt-3">
          {item.plan_steps.map((s) => (
            <div key={s.id} className="flex items-center gap-2" style={{ padding: "4px 0" }}>
              <button onClick={() => toggleStep(s.id)} style={{ width: 18, height: 18, borderRadius: 3, border: `1px solid ${s.done ? COLORS.green : COLORS.line}`, background: s.done ? COLORS.green : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {s.done && <Check size={12} color="#0A0D12" />}
              </button>
              <span style={{ fontSize: 13.5, color: s.done ? COLORS.sub : COLORS.text, textDecoration: s.done ? "line-through" : "none" }}>{s.text}</span>
              <button onClick={() => removeStep(s.id)} style={{ marginLeft: "auto", color: COLORS.sub, opacity: 0.5 }}><X size={13} /></button>
            </div>
          ))}
          {item.plan_steps.length === 0 && <div style={{ fontSize: 13, color: COLORS.sub, fontStyle: "italic" }}>No steps yet — add one below, or generate an AI plan above.</div>}
        </div>
        <div className="flex gap-2 mt-3">
          <input style={inputStyle} placeholder="Add a prep step..." value={newStep} onChange={(e) => setNewStep(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addStep()} />
          <button onClick={addStep} style={{ padding: "0 14px", borderRadius: 4, border: `1px solid ${COLORS.line}`, color: COLORS.cyan }}><Plus size={16} /></button>
        </div>
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18 }}>
        <FieldLabel>Attachments</FieldLabel>
        <div className="flex flex-col gap-2 mb-3">
          {attachments.map((a) => (
            <div key={a.id} className="flex items-center gap-2" style={{ fontSize: 13, padding: "6px 0", borderBottom: `1px solid ${COLORS.line}` }}>
              <Paperclip size={13} color={COLORS.sub} />
              <button onClick={() => openAttachment(a.storage_path)} style={{ color: COLORS.cyan, textDecoration: "none" }}>{a.name}</button>
              <span style={{ color: COLORS.sub, fontSize: 11 }}>({a.size ? Math.round(a.size / 1024) : 0} KB)</span>
              <button onClick={() => removeAttachment(a)} style={{ marginLeft: "auto", color: COLORS.sub }}><X size={13} /></button>
            </div>
          ))}
          {attachments.length === 0 && <div style={{ fontSize: 13, color: COLORS.sub, fontStyle: "italic" }}>No documents attached yet.</div>}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", border: `1px dashed ${COLORS.line}`, borderRadius: 4, color: COLORS.sub, fontSize: 13, cursor: "pointer", width: "fit-content" }}>
          <Upload size={14} /> Upload file
          <input type="file" multiple onChange={onFile} style={{ display: "none" }} />
        </label>
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 18 }}>
        <FieldLabel>Notes</FieldLabel>
        <textarea style={{ ...inputStyle, minHeight: 90, resize: "vertical", fontFamily: "inherit" }} value={item.notes} onChange={(e) => onUpdate(item.id, { notes: e.target.value })} />
      </div>
    </div>
  );
}
