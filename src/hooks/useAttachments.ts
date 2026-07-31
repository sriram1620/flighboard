import { useCallback, useEffect, useMemo, useState } from 'react'
import { hasSupabaseConfig, supabase } from '../lib/supabase'
import type { Attachment, UserProfile } from '../lib/types'

function localKey(userId: string): string {
  return `flighboard_attachments_${userId}`
}

function readLocal(userId: string): Attachment[] {
  const raw = localStorage.getItem(localKey(userId))
  if (!raw) {
    return []
  }
  try {
    return JSON.parse(raw) as Attachment[]
  } catch {
    return []
  }
}

function writeLocal(userId: string, attachments: Attachment[]): void {
  localStorage.setItem(localKey(userId), JSON.stringify(attachments))
}

export function useAttachments(user: UserProfile | null) {
  const [attachments, setAttachments] = useState<Attachment[]>([])

  const load = useCallback(async () => {
    if (!user) {
      setAttachments([])
      return
    }

    if (!hasSupabaseConfig || !supabase || user.isGuest) {
      setAttachments(readLocal(user.id))
      return
    }

    const { data } = await supabase
      .from('attachments')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    setAttachments(
      (data ?? []).map((row) => ({
        id: row.id,
        itemId: row.item_id,
        name: row.name,
        url: row.url,
        createdAt: row.created_at,
      })),
    )
  }, [user])

  useEffect(() => {
    void load()
  }, [load])

  const api = useMemo(
    () => ({
      attachments,
      forItem(itemId: string) {
        return attachments.filter((attachment) => attachment.itemId === itemId)
      },
      async upload(itemId: string, file: File) {
        if (!user) {
          return
        }

        const entry: Attachment = {
          id: crypto.randomUUID(),
          itemId,
          name: file.name,
          url: URL.createObjectURL(file),
          createdAt: new Date().toISOString(),
        }

        if (!hasSupabaseConfig || !supabase || user.isGuest) {
          const next = [entry, ...attachments]
          setAttachments(next)
          writeLocal(user.id, next)
          return
        }

        const path = `${user.id}/${entry.id}-${file.name}`
        await supabase.storage.from('attachments').upload(path, file)

        const { data } = supabase.storage.from('attachments').getPublicUrl(path)
        await supabase.from('attachments').insert({
          id: entry.id,
          user_id: user.id,
          item_id: itemId,
          name: file.name,
          url: data.publicUrl,
        })

        await load()
      },
      async remove(attachment: Attachment) {
        if (!user) {
          return
        }

        if (!hasSupabaseConfig || !supabase || user.isGuest) {
          const next = attachments.filter((current) => current.id !== attachment.id)
          setAttachments(next)
          writeLocal(user.id, next)
          return
        }

        await supabase.from('attachments').delete().eq('id', attachment.id)
        await load()
      },
    }),
    [attachments, load, user],
  )

  return api
}
