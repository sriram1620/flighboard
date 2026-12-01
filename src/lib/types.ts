export type ItemType = "job" | "exam";

export interface PlanStep {
  id: string;
  text: string;
  done: boolean;
}

export interface Attachment {
  id: string;
  item_id: string;
  name: string;
  mime_type: string | null;
  size: number | null;
  storage_path: string;
  uploaded_at: string;
}

export interface Item {
  id: string;
  user_id: string;
  type: ItemType;
  title: string;
  org: string;
  status: string;
  date: string; // ISO timestamp
  priority: "High" | "Medium" | "Low";
  tags: string[];
  notes: string;
  plan_steps: PlanStep[];
  archived: boolean;
  notified_24h: boolean;
  notified_1h: boolean;
  created_at: string;
  updated_at: string;
}

export const JOB_STATUSES = ["Wishlist", "Applied", "Interview", "Offer", "Rejected", "Withdrawn"];
export const EXAM_STATUSES = ["Preparing", "Registered", "Admit Card", "Result Awaited", "Cleared", "Not Cleared"];

export interface AiSettings {
  provider: "anthropic" | "openai" | "gemini";
  baseUrl: string;
  model: string;
  apiKey: string;
}
