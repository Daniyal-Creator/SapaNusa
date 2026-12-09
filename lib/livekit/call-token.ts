import { AccessToken } from "livekit-server-sdk";
import { readEnv } from "@/lib/env";

// Satu sesi berlangsung 5 menit; token berlaku sedikit lebih lama agar sambung ulang tetap bisa.
const CALL_TOKEN_TTL = "15m";

// Nama room LiveKit sama dengan Kode Room, jadi token hanya berlaku untuk Room itu.
export async function createCallToken({
  roomCode,
  userId,
  name,
}: {
  roomCode: string;
  userId: string;
  name: string;
}): Promise<{ token: string; url: string }> {
  const accessToken = new AccessToken(
    readEnv("LIVEKIT_API_KEY"),
    readEnv("LIVEKIT_API_SECRET"),
    { identity: userId, name, ttl: CALL_TOKEN_TTL },
  );
  accessToken.addGrant({
    roomJoin: true,
    room: roomCode,
    canPublish: true,
    canSubscribe: true,
    canPublishData: false,
  });
  return {
    token: await accessToken.toJwt(),
    url: readEnv("NEXT_PUBLIC_LIVEKIT_URL"),
  };
}
