import { describe, expect, it } from "vitest";
import { checkRoomJoin, type Room } from "@/lib/game/room";

const NOW = 1_000_000;
const OPEN_ROOM: Room = {
  code: "JWA4K2",
  game: "duel",
  languageCode: "jv",
  hostId: "host",
  expiresAt: NOW + 1,
};

async function findRoom(code: string) {
  return code === OPEN_ROOM.code ? OPEN_ROOM : undefined;
}

describe("checkRoomJoin", () => {
  it("finds an open room from a loosely typed code", async () => {
    expect(await checkRoomJoin(" jwa4k2", findRoom, NOW)).toEqual({
      ok: true,
      room: OPEN_ROOM,
    });
  });

  it("rejects a malformed code without looking it up", async () => {
    expect(await checkRoomJoin("JWA0K2", findRoom, NOW)).toEqual({
      ok: false,
      error: "invalid",
    });
  });

  it("reports a well-formed code nobody created", async () => {
    expect(await checkRoomJoin("ZZZZZZ", findRoom, NOW)).toEqual({
      ok: false,
      error: "not-found",
    });
  });

  it("treats the expiry moment itself as expired", async () => {
    expect(
      await checkRoomJoin("JWA4K2", findRoom, OPEN_ROOM.expiresAt),
    ).toEqual({ ok: false, error: "expired" });
  });
});
