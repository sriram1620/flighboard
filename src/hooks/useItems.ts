import { useCallback, useEffect, useMemo, useState } from 'react'
import { hasSupabaseConfig, supabase } from '../lib/supabase'
import type { BoardItem, UserProfile } from '../lib/types'

function localKey(userId: string): string {
  return `flighboard_items_${userId}`
}

function readLocalItems(userId: string): BoardItem[] {
  const raw = localStorage.getItem(localKey(userId))
  if (!raw) {
    return []
  }
  try {
    return JSON.parse(raw) as BoardItem[]
  } catch {
    return []
  }
}

function writeLocalItems(userId: string, items: BoardItem[]): void {
  localStorage.setItem(localKey(userId), JSON.stringify(items))
}

export function useItems(user: UserProfile | null) {
  const [items, setItems] = useState<BoardItem[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }

    if (!hasSupabaseConfig || !supabase || user.isGuest) {
      setItems(readLocalItems(user.id))
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (error) {
      setItems([])
    } else {
      setItems(
        data.map((row) => ({
          id: row.id,
          userId: row.user_id,
          title: row.title,
          organization: row.organization,
          type: row.type,
          status: row.status,
          description: row.description ?? undefined,
          link: row.link ?? undefined,
          dueDate: row.due_date ?? undefined,
          reminderAt: row.reminder_at ?? undefined,
          archived: row.archived,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })),
      )
    }

    setLoading(false)
  }, [user])

  useEffect(() => {
    void load()
  }, [load])

  const api = useMemo(
    () => ({
      items,
      loading,
      async createItem(input: Omit<BoardItem, 'id' | 'createdAt' | 'updatedAt'>) {
        const now = new Date().toISOString()
        const newItem: BoardItem = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now }

        if (!user) {
          return
        }

        if (!hasSupabaseConfig || !supabase || user.isGuest) {
          const next = [newItem, ...items]
          setItems(next)
          writeLocalItems(user.id, next)
          return
        }

        await supabase.from('items').insert({
          id: newItem.id,
          user_id: newItem.userId,
          title: newItem.title,
          organization: newItem.organization,
          type: newItem.type,
          status: newItem.status,
          description: newItem.description ?? null,
          link: newItem.link ?? null,
          due_date: newItem.dueDate ?? null,
          reminder_at: newItem.reminderAt ?? null,
          archived: newItem.archived,
        })

        await load()
      },
      async updateItem(item: BoardItem) {
        const updated = { ...item, updatedAt: new Date().toISOString() }

        if (!user) {
          return
        }

        if (!hasSupabaseConfig || !supabase || user.isGuest) {
          const next = items.map((existing) => (existing.id === item.id ? updated : existing))
          setItems(next)
          writeLocalItems(user.id, next)
          return
        }

        await supabase
          .from('items')
          .update({
            title: updated.title,
            organization: updated.organization,
            type: updated.type,
            status: updated.status,
            description: updated.description ?? null,
            link: updated.link ?? null,
            due_date: updated.dueDate ?? null,
            reminder_at: updated.reminderAt ?? null,
            archived: updated.archived,
          })
          .eq('id', updated.id)

        await load()
      },
      async deleteItem(id: string) {
        if (!user) {
          return
        }

        if (!hasSupabaseConfig || !supabase || user.isGuest) {
          const next = items.filter((item) => item.id !== id)
          setItems(next)
          writeLocalItems(user.id, next)
          return
        }

        await supabase.from('items').delete().eq('id', id)
        await load()
      },
    }),
    [items, load, loading, user],
  )

  return api
}
