-- Policy di realtime.messages berjalan sebagai pengguna yang masuk, sedangkan room_players menolak semua pembaca (RLS tanpa policy).
-- Fungsi ini memeriksa keanggotaan dengan hak pemilik tabel, dan hanya mengembalikan ya atau tidak.
CREATE FUNCTION public.is_room_member(room_topic text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.room_players AS player
    JOIN public.rooms AS room ON room.id = player.room_id
    WHERE player.user_id = (SELECT auth.uid())
      AND 'room:' || room.code = room_topic
  );
$$;
--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION public.is_room_member(text) FROM PUBLIC, anon;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.is_room_member(text) TO authenticated;
--> statement-breakpoint
-- Anggota Room boleh mendengar broadcast dan presence di room:KODE.
CREATE POLICY "room members receive room messages" ON realtime.messages
FOR SELECT TO authenticated
USING (
  realtime.messages.extension IN ('broadcast', 'presence')
  AND public.is_room_member((SELECT realtime.topic()))
);
--> statement-breakpoint
-- Anggota Room hanya boleh mengirim presence; semua broadcast datang dari server (ADR 0002).
CREATE POLICY "room members share presence" ON realtime.messages
FOR INSERT TO authenticated
WITH CHECK (
  realtime.messages.extension = 'presence'
  AND public.is_room_member((SELECT realtime.topic()))
);
