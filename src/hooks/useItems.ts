import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import type { Item } from "../lib/types";

export function useItems(userId: string | undefined) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const refetch = useCallback(async () => {
    if (!userId) return;
    const { data, error } = await supabase
      .from("items")
      .select("*")
      .order("date", { ascending: true });
    if (!error && data) setItems(data as Item[]);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    refetch().finally(() => setLoading(false));

    // Realtime: any insert/update/delete on this user's rows (RLS-scoped) pushes here instantly.
    const channel = supabase
      .channel("items-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "items", filter: `user_id=eq.${userId}` },
        (payload) => {
          setItems((prev) => {
            if (payload.eventType === "INSERT") {
              const row = payload.new as Item;
              if (prev.some((i) => i.id === row.id)) return prev;
              return [...prev, row].sort((a, b) => a.date.localeCompare(b.date));
            }
            if (payload.eventType === "UPDATE") {
              const row = payload.new as Item;
              return prev.map((i) => (i.id === row.id ? row : i));
            }
            if (payload.eventType === "DELETE") {
              const row = payload.old as Item;
              return prev.filter((i) => i.id !== row.id);
            }
            return prev;
          });
        }
      )
      .subscribe();
    channelRef.current = channel;

    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [userId, refetch]);

  const create = async (item: Partial<Item>) => {
    if (!userId) return;
    const { error } = await supabase.from("items").insert({ ...item, user_id: userId });
    if (error) throw error;
  };

  const update = async (id: string, patch: Partial<Item>) => {
    const { error } = await supabase
      .from("items")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw error;
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("items").delete().eq("id", id);
    if (error) throw error;
  };

  return { items, loading, create, update, remove, refetch };
}
