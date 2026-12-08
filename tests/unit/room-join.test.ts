import { describe, expect, it } from "vitest";
import { checkRoomJoin, type Room } from "@/lib/game/room";

const NOW = 1_000_000;
const OPEN_ROOM: Room = {
  code: "JWA4K2",
  game: "duel",
  languageCode: "jv",
  hostId: "host",
  expiresAt: NOW + 1,
  isFinished: false,
  playerIds: ["host"],
};
const FULL_ROOM: Room = {
  ...OPEN_ROOM,
  code: "PENUH2",
  playerIds: ["host", "friend"],
};
const FINISHED_ROOM: Room = {
  ...OPEN_ROOM,
  code: "SELESA",
  isFinished: true,
};
const ROOMS = [OPEN_ROOM, FULL_ROOM, FINISHED_ROOM];

async function findRoom(code: string) {
  return ROOMS.find((room) => room.code === code);
}

describe("checkRoomJoin", () => {
  it("finds an open room from a loosely typed code", async () => {
    expect(await checkRoomJoin(" jwa4k2", findRoom, NOW, "guest")).toEqual({
      ok: true,
      room: OPEN_ROOM,
    });
  });

  it("rejects a malformed code without looking it up", async () => {
    expect(await checkRoomJoin("JWA0K2", findRoom, NOW, "guest")).toEqual({
      ok: false,
      error: "invalid",
    });
  });

  it("reports a well-formed code nobody created", async () => {
    expect(await checkRoomJoin("ZZZZZZ", findRoom, NOW, "guest")).toEqual({
      ok: false,
      error: "not-found",
    });
  });

  it("treats the expiry moment itself as expired", async () => {
    expect(
      await checkRoomJoin("JWA4K2", findRoom, OPEN_ROOM.expiresAt, "guest"),
    ).toEqual({ ok: false, error: "expired" });
  });

  it("turns a third player away from a full room", async () => {
    expect(await checkRoomJoin("PENUH2", findRoom, NOW, "guest")).toEqual({
      ok: false,
      error: "full",
    });
  });

  it("lets a player back into their own full room", async () => {
    expect(await checkRoomJoin("PENUH2", findRoom, NOW, "friend")).toEqual({
      ok: true,
      room: FULL_ROOM,
    });
  });

  it("closes a finished room to newcomers", async () => {
    expect(await checkRoomJoin("SELESA", findRoom, NOW, "guest")).toEqual({
      ok: false,
      error: "expired",
    });
  });
});
