import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Attachment } from "../lib/types";

const BUCKET = "attachments";

export function useAttachments(itemId: string | null, userId: string | undefined) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(false);

  const refetch = useCallback(async () => {
    if (!itemId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("attachments")
      .select("*")
      .eq("item_id", itemId)
      .order("uploaded_at", { ascending: true });
    if (!error && data) setAttachments(data as Attachment[]);
    setLoading(false);
  }, [itemId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const upload = async (file: File) => {
    if (!itemId || !userId) return;
    const path = `${userId}/${itemId}/${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file);
    if (upErr) throw upErr;
    const { error: dbErr } = await supabase.from("attachments").insert({
      item_id: itemId,
      user_id: userId,
      name: file.name,
      mime_type: file.type,
      size: file.size,
      storage_path: path,
    });
    if (dbErr) throw dbErr;
    await refetch();
  };

  const getUrl = async (storagePath: string) => {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(storagePath, 3600);
    if (error) throw error;
    return data.signedUrl;
  };

  const remove = async (attachment: Attachment) => {
    await supabase.storage.from(BUCKET).remove([attachment.storage_path]);
    await supabase.from("attachments").delete().eq("id", attachment.id);
    await refetch();
  };

  return { attachments, loading, upload, remove, getUrl, refetch };
}
