-- Channel akun:{id} membawa kabar untuk satu Akun (Permintaan Pertemanan, Ajakan Main). Hanya pemiliknya yang boleh mendengar.
-- Klien tidak diberi izin mengirim; semua broadcast datang dari server (ADR 0002).
CREATE POLICY "accounts receive their own messages" ON realtime.messages
FOR SELECT TO authenticated
USING (
  realtime.messages.extension = 'broadcast'
  AND (SELECT realtime.topic()) = 'akun:' || (SELECT auth.uid())::text
);
