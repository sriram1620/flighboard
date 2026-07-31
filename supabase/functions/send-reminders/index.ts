import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface ReminderRow {
  id: string
  title: string
  reminder_at: string
  user_id: string
}

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRole = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRole) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing Supabase env' }), { status: 500 })
  }

  const admin = createClient(supabaseUrl, serviceRole)
  const now = new Date().toISOString()

  const { data: reminders, error } = await admin
    .from('items')
    .select('id,title,reminder_at,user_id')
    .lte('reminder_at', now)
    .is('archived', false)

  if (error) {
    return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 })
  }

  const rows = (reminders ?? []) as ReminderRow[]
  return new Response(JSON.stringify({ ok: true, due: rows.length, reminders: rows }), {
    headers: { 'content-type': 'application/json' },
  })
})
