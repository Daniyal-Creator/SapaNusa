import { describe, expect, it } from "vitest";
import {
  invitePath,
  inviteTrailFromPath,
  isValidInviteCode,
  readInviteTrail,
  serializeInviteTrail,
} from "@/lib/invitation";

describe("isValidInviteCode", () => {
  it("accepts eight characters from the Room code alphabet", () => {
    expect(isValidInviteCode("6QH8PRVX")).toBe(true);
  });

  it("rejects codes of another length or with confusable characters", () => {
    expect(isValidInviteCode("JWA4K2")).toBe(false);
    expect(isValidInviteCode("6QH8PRV0")).toBe(false);
    expect(isValidInviteCode("6qh8prvx")).toBe(false);
  });
});

describe("invitePath", () => {
  it("builds the public Undangan address", () => {
    expect(invitePath("6QH8PRVX")).toBe("/undangan/6QH8PRVX");
  });
});

const OPENED_AT = Date.UTC(2026, 11, 1);
const DAY_MS = 24 * 60 * 60 * 1000;
const INVITE_TRAIL = {
  kind: "invite",
  code: "6QH8PRVX",
  openedAt: OPENED_AT,
} as const;

describe("inviteTrailFromPath", () => {
  it("leaves a trail for an Undangan address", () => {
    expect(inviteTrailFromPath("/undangan/6QH8PRVX", OPENED_AT)).toEqual(
      INVITE_TRAIL,
    );
  });

  it("leaves a trail for a Room address", () => {
    expect(inviteTrailFromPath("/main/adu-kosakata/JWA4K2", OPENED_AT)).toEqual(
      { kind: "room", code: "JWA4K2", openedAt: OPENED_AT },
    );
    expect(inviteTrailFromPath("/main/ruang-peran/JWA4K2", OPENED_AT)).toEqual({
      kind: "room",
      code: "JWA4K2",
      openedAt: OPENED_AT,
    });
  });

  it("leaves no trail for other addresses or invalid codes", () => {
    expect(inviteTrailFromPath("/belajar", OPENED_AT)).toBeNull();
    expect(inviteTrailFromPath("/undangan/salah", OPENED_AT)).toBeNull();
  });
});

describe("readInviteTrail", () => {
  const cookieValue = serializeInviteTrail(INVITE_TRAIL);

  it("returns the trail while it is at most seven days old", () => {
    expect(readInviteTrail(cookieValue, OPENED_AT + 7 * DAY_MS)).toEqual(
      INVITE_TRAIL,
    );
  });

  it("forgets a trail older than seven days", () => {
    expect(readInviteTrail(cookieValue, OPENED_AT + 7 * DAY_MS + 1)).toBeNull();
  });

  it("returns a Room trail the same way", () => {
    const roomTrail = {
      kind: "room",
      code: "JWA4K2",
      openedAt: OPENED_AT,
    } as const;
    expect(readInviteTrail(serializeInviteTrail(roomTrail), OPENED_AT)).toEqual(
      roomTrail,
    );
  });

  it("ignores a missing or tampered cookie", () => {
    expect(readInviteTrail(undefined, OPENED_AT)).toBeNull();
    expect(readInviteTrail("bukan-json", OPENED_AT)).toBeNull();
    expect(
      readInviteTrail(
        serializeInviteTrail({ ...INVITE_TRAIL, code: "../x" }),
        OPENED_AT,
      ),
    ).toBeNull();
    expect(
      readInviteTrail(
        serializeInviteTrail({
          kind: "room",
          code: "6QH8PRVX",
          openedAt: OPENED_AT,
        }),
        OPENED_AT,
      ),
    ).toBeNull();
  });
});
