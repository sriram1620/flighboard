import { useState } from "react";
import type { Item, ItemType } from "../lib/types";
import { JOB_STATUSES, EXAM_STATUSES } from "../lib/types";
import { COLORS, FieldLabel, inputStyle } from "./ui";

type FormState = {
  type: ItemType;
  title: string;
  org: string;
  status: string;
  date: string;
  priority: "High" | "Medium" | "Low";
  tags: string;
  notes: string;
};

export function ItemForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Item | null;
  onSave: (data: Partial<Item>) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<FormState>(
    initial
      ? { type: initial.type, title: initial.title, org: initial.org, status: initial.status, date: initial.date.slice(0, 16), priority: initial.priority, tags: initial.tags.join(", "), notes: initial.notes }
      : { type: "job", title: "", org: "", status: JOB_STATUSES[0], date: new Date(Date.now() + 86400000).toISOString().slice(0, 16), priority: "Medium", tags: "", notes: "" }
  );

  const statuses = form.type === "job" ? JOB_STATUSES : EXAM_STATUSES;
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.title.trim() || !form.org.trim()) return;
    const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
    onSave({
      type: form.type,
      title: form.title.trim(),
      org: form.org.trim(),
      status: form.status,
      date: new Date(form.date).toISOString(),
      priority: form.priority,
      tags,
      notes: form.notes,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3">
        <div className="flex-1">
          <FieldLabel>Type</FieldLabel>
          <div className="flex gap-2">
            {(["job", "exam"] as ItemType[]).map((t) => (
              <button
                key={t}
                onClick={() => { set("type", t); set("status", t === "job" ? JOB_STATUSES[0] : EXAM_STATUSES[0]); }}
                style={{ flex: 1, padding: "8px 0", borderRadius: 4, border: `1px solid ${form.type === t ? COLORS.cyan : COLORS.line}`, background: form.type === t ? "rgba(94,234,212,0.1)" : "transparent", color: form.type === t ? COLORS.cyan : COLORS.sub, fontSize: 13, textTransform: "capitalize" }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1">
          <FieldLabel>Priority</FieldLabel>
          <select style={inputStyle} value={form.priority} onChange={(e) => set("priority", e.target.value as FormState["priority"])}>
            {["High", "Medium", "Low"].map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <div><FieldLabel>Title</FieldLabel><input style={inputStyle} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. FEA Engineer" /></div>
      <div><FieldLabel>{form.type === "job" ? "Company" : "Institution / Board"}</FieldLabel><input style={inputStyle} value={form.org} onChange={(e) => set("org", e.target.value)} placeholder="e.g. Quest Global" /></div>
      <div className="flex gap-3">
        <div className="flex-1">
          <FieldLabel>Status</FieldLabel>
          <select style={inputStyle} value={form.status} onChange={(e) => set("status", e.target.value)}>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex-1">
          <FieldLabel>{form.type === "job" ? "Deadline" : "Exam / Report date"}</FieldLabel>
          <input type="datetime-local" style={inputStyle} value={form.date} onChange={(e) => set("date", e.target.value)} />
        </div>
      </div>
      <div><FieldLabel>Tags (comma separated)</FieldLabel><input style={inputStyle} value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="CAE, Gas Turbine" /></div>
      <div><FieldLabel>Notes</FieldLabel><textarea style={{ ...inputStyle, minHeight: 70, resize: "vertical", fontFamily: "inherit" }} value={form.notes} onChange={(e) => set("notes", e.target.value)} /></div>
      <div className="flex gap-2 justify-end pt-2">
        <button onClick={onCancel} style={{ padding: "8px 16px", borderRadius: 4, border: `1px solid ${COLORS.line}`, color: COLORS.sub, fontSize: 13 }}>Cancel</button>
        <button onClick={submit} style={{ padding: "8px 16px", borderRadius: 4, border: "none", background: COLORS.cyan, color: "#082027", fontSize: 13, fontWeight: 600 }}>
          {initial ? "Save changes" : "Add to board"}
        </button>
      </div>
    </div>
  );
}
