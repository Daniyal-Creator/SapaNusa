-- Channel papan:{kunci} membawa kabar perubahan Papan Ajakan. Papan Global untuk semua Akun yang masuk,
-- Grup Bahasa hanya untuk anggotanya. Keanggotaan dibaca dengan hak pemilik tabel karena RLS tanpa policy (ADR 0002).
CREATE FUNCTION public.can_read_board(board_topic text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT board_topic = 'papan:global' OR EXISTS (
    SELECT 1
    FROM public.language_group_members AS member
    WHERE member.user_id = (SELECT auth.uid())
      AND 'papan:' || member.language_code = board_topic
  );
$$;
--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION public.can_read_board(text) FROM PUBLIC, anon;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.can_read_board(text) TO authenticated;
--> statement-breakpoint
-- Klien hanya mendengar; semua broadcast papan datang dari server.
CREATE POLICY "board readers receive board messages" ON realtime.messages
FOR SELECT TO authenticated
USING (
  realtime.messages.extension = 'broadcast'
  AND public.can_read_board((SELECT realtime.topic()))
);
