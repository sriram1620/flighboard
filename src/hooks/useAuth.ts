import { useEffect, useMemo, useState } from 'react'
import { hasSupabaseConfig, supabase } from '../lib/supabase'
import type { UserProfile } from '../lib/types'

const guestStorageKey = 'flighboard_guest_user'

const readGuestUser = (): UserProfile | null => {
  const raw = localStorage.getItem(guestStorageKey)
  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as UserProfile
    return parsed.id && parsed.email ? parsed : null
  } catch {
    return null
  }
}

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!hasSupabaseConfig || !supabase) {
      setUser(readGuestUser())
      setLoading(false)
      return
    }

    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) {
        return
      }
      const sessionUser = data.session?.user
      if (sessionUser?.email) {
        setUser({ id: sessionUser.id, email: sessionUser.email, isGuest: false })
      }
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user
      if (!sessionUser?.email) {
        setUser(null)
        return
      }
      setUser({ id: sessionUser.id, email: sessionUser.email, isGuest: false })
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const auth = useMemo(
    () => ({
      user,
      loading,
      supabaseEnabled: hasSupabaseConfig,
      async signIn(email: string, password: string) {
        if (!hasSupabaseConfig || !supabase) {
          const guest = { id: crypto.randomUUID(), email, isGuest: true }
          localStorage.setItem(guestStorageKey, JSON.stringify(guest))
          setUser(guest)
          return { error: null }
        }

        const { error } = await supabase.auth.signInWithPassword({ email, password })
        return { error }
      },
      async signUp(email: string, password: string) {
        if (!hasSupabaseConfig || !supabase) {
          const guest = { id: crypto.randomUUID(), email, isGuest: true }
          localStorage.setItem(guestStorageKey, JSON.stringify(guest))
          setUser(guest)
          return { error: null }
        }

        const { error } = await supabase.auth.signUp({ email, password })
        return { error }
      },
      async signOut() {
        if (!hasSupabaseConfig || !supabase) {
          localStorage.removeItem(guestStorageKey)
          setUser(null)
          return
        }

        await supabase.auth.signOut()
        setUser(null)
      },
    }),
    [loading, user],
  )

  return auth
}
