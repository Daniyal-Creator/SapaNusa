import { describe, expect, it } from "vitest";
import {
  checkBoardPost,
  type BoardCard,
  type BoardPost,
} from "@/lib/play-board";

const NOW = 1_000_000;
const ACTIVE_ROOM = {
  status: "waiting" as const,
  playerCount: 1,
  expiresAt: NOW + 1,
};
const POST: BoardPost = {
  boardKey: "jv",
  senderId: "sari",
  isMember: true,
  roomId: "room-sari",
  room: {
    ...ACTIVE_ROOM,
    hostId: "sari",
    isBot: false,
    languageCode: "jv",
  },
};

function card(overrides: Partial<BoardCard>): BoardCard {
  return {
    senderId: "budi",
    roomId: "room-budi",
    room: ACTIVE_ROOM,
    ...overrides,
  };
}

describe("checkBoardPost", () => {
  it("allows a member to post a waiting Room in the matching Grup Bahasa", () => {
    expect(checkBoardPost(POST, [card({})], NOW)).toBeNull();
  });

  it("refuses a Room that cannot be invited into", () => {
    expect(
      checkBoardPost(
        { ...POST, room: { ...POST.room, playerCount: 2 } },
        [],
        NOW,
      ),
    ).toBe("room-not-invitable");
  });

  it("refuses a Room in another language", () => {
    expect(
      checkBoardPost(
        { ...POST, room: { ...POST.room, languageCode: "su" } },
        [],
        NOW,
      ),
    ).toBe("language-mismatch");
  });

  it("refuses an Akun that is not a member", () => {
    expect(checkBoardPost({ ...POST, isMember: false }, [], NOW)).toBe(
      "not-a-member",
    );
  });

  it("refuses a second active Kartu Ajakan from the same Akun", () => {
    expect(
      checkBoardPost(
        POST,
        [card({ senderId: "sari", roomId: "room-lain" })],
        NOW,
      ),
    ).toBe("sender-has-active-card");
  });

  it("refuses the same Room twice while its card is active", () => {
    expect(checkBoardPost(POST, [card({ roomId: "room-sari" })], NOW)).toBe(
      "room-has-active-card",
    );
  });

  it("ignores cards that already ended", () => {
    expect(
      checkBoardPost(
        POST,
        [card({ senderId: "sari", room: { ...ACTIVE_ROOM, playerCount: 2 } })],
        NOW,
      ),
    ).toBeNull();
  });

  it("lets Papan Global take any language from any Akun", () => {
    expect(
      checkBoardPost(
        {
          ...POST,
          boardKey: "global",
          isMember: false,
          room: { ...POST.room, languageCode: "su" },
        },
        [],
        NOW,
      ),
    ).toBeNull();
  });
});
