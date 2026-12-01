// supabase/functions/send-reminders/index.ts
//
// Deploy with:  supabase functions deploy send-reminders
// Requires these secrets to be set (supabase secrets set KEY=value):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY  (auto-available in Edge Functions runtime)
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_CONTACT_EMAIL
//
// Triggered every 15 minutes by a pg_cron job (see schema.sql, section 5).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import webpush from "https://esm.sh/web-push@3.6.7";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY")!;
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY")!;
const VAPID_CONTACT_EMAIL = Deno.env.get("VAPID_CONTACT_EMAIL") || "mailto:example@example.com";

webpush.setVapidDetails(VAPID_CONTACT_EMAIL, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

interface ItemRow {
  id: string;
  user_id: string;
  title: string;
  org: string;
  date: string;
  archived: boolean;
  notified_24h: boolean;
  notified_1h: boolean;
}

async function notifyUser(userId: string, title: string, body: string) {
  const { data: subs, error } = await supabase
    .from("push_subscriptions")
    .select("*")
    .eq("user_id", userId);
  if (error || !subs) return;

  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify({ title, body })
      );
    } catch (err: any) {
      // 404/410 means the subscription is stale (browser data cleared, uninstalled, etc.) — clean it up.
      if (err?.statusCode === 404 || err?.statusCode === 410) {
        await supabase.from("push_subscriptions").delete().eq("id", sub.id);
      } else {
        console.error("push send failed", err);
      }
    }
  }
}

Deno.serve(async () => {
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 3600 * 1000);
  const in1h = new Date(now.getTime() + 3600 * 1000);

  const { data: due24 } = await supabase
    .from("items")
    .select("id,user_id,title,org,date,archived,notified_24h,notified_1h")
    .eq("archived", false)
    .eq("notified_24h", false)
    .gte("date", now.toISOString())
    .lte("date", in24h.toISOString());

  for (const item of (due24 as ItemRow[]) || []) {
    await notifyUser(item.user_id, item.title, `Due in ~24 hours — ${item.org}`);
    await supabase.from("items").update({ notified_24h: true }).eq("id", item.id);
  }

  const { data: due1 } = await supabase
    .from("items")
    .select("id,user_id,title,org,date,archived,notified_24h,notified_1h")
    .eq("archived", false)
    .eq("notified_1h", false)
    .gte("date", now.toISOString())
    .lte("date", in1h.toISOString());

  for (const item of (due1 as ItemRow[]) || []) {
    await notifyUser(item.user_id, item.title, `Due in ~1 hour — ${item.org}`);
    await supabase.from("items").update({ notified_1h: true }).eq("id", item.id);
  }

  return new Response(
    JSON.stringify({ ok: true, checked24h: due24?.length ?? 0, checked1h: due1?.length ?? 0 }),
    { headers: { "Content-Type": "application/json" } }
  );
});
