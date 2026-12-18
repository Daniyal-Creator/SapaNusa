import { describe, expect, it } from "vitest";
import {
  getInviteCardStatus,
  isRoomInvitable,
  pickInviteRecipients,
  type InvitableRoom,
} from "@/lib/play-invite";

const NOW = 1_000_000;
const WAITING_ROOM: InvitableRoom = {
  hostId: "host",
  status: "waiting",
  playerCount: 1,
  expiresAt: NOW + 1,
  isBot: false,
};

describe("getInviteCardStatus", () => {
  it("is active while the Room waits for a second player", () => {
    expect(getInviteCardStatus(WAITING_ROOM, NOW)).toBe("active");
  });

  it("is full once the second player is in", () => {
    expect(getInviteCardStatus({ ...WAITING_ROOM, playerCount: 2 }, NOW)).toBe(
      "full",
    );
  });

  it("is started once the match runs", () => {
    expect(
      getInviteCardStatus(
        { ...WAITING_ROOM, status: "playing", playerCount: 2 },
        NOW,
      ),
    ).toBe("started");
  });

  it("is expired at the Room's expiry time and after it finished", () => {
    expect(getInviteCardStatus({ ...WAITING_ROOM, expiresAt: NOW }, NOW)).toBe(
      "expired",
    );
    expect(
      getInviteCardStatus({ ...WAITING_ROOM, status: "finished" }, NOW),
    ).toBe("expired");
  });
});

describe("isRoomInvitable", () => {
  it("lets the host invite into a waiting Room", () => {
    expect(isRoomInvitable(WAITING_ROOM, "host", NOW)).toBe(true);
  });

  it("refuses anyone but the host", () => {
    expect(isRoomInvitable(WAITING_ROOM, "guest", NOW)).toBe(false);
  });

  it("refuses Bot Latihan and Mode Latihan Solo Rooms", () => {
    expect(isRoomInvitable({ ...WAITING_ROOM, isBot: true }, "host", NOW)).toBe(
      false,
    );
  });

  it("refuses a Room that is already full, as after Cari Lawan", () => {
    expect(
      isRoomInvitable({ ...WAITING_ROOM, playerCount: 2 }, "host", NOW),
    ).toBe(false);
  });

  it("refuses an expired Room", () => {
    expect(
      isRoomInvitable({ ...WAITING_ROOM, expiresAt: NOW }, "host", NOW),
    ).toBe(false);
  });
});

describe("pickInviteRecipients", () => {
  it("keeps only Teman who have no active Ajakan Main for this Room", () => {
    expect(
      pickInviteRecipients(
        ["sari", "budi", "orang-asing", "sari"],
        new Set(["sari", "budi"]),
        new Set(["budi"]),
      ),
    ).toEqual(["sari"]);
  });
});
