import { describe, expect, it } from "vitest";
import { applyFriendshipAction } from "@/lib/friendship";

describe("applyFriendshipAction", () => {
  it("sends a Permintaan Pertemanan to a stranger", () => {
    expect(applyFriendshipAction("none", "send")).toBe("outgoing");
  });

  it("makes two Akun Teman when both sent a request", () => {
    expect(applyFriendshipAction("incoming", "send")).toBe("friends");
  });

  it("accepts or rejects an incoming request", () => {
    expect(applyFriendshipAction("incoming", "accept")).toBe("friends");
    expect(applyFriendshipAction("incoming", "reject")).toBe("none");
  });

  it("cancels an outgoing request", () => {
    expect(applyFriendshipAction("outgoing", "cancel")).toBe("none");
  });

  it("removes a Teman", () => {
    expect(applyFriendshipAction("friends", "remove")).toBe("none");
  });

  it("refuses a second request while the first is unanswered", () => {
    expect(applyFriendshipAction("outgoing", "send")).toBeNull();
  });

  it("refuses requests to existing Teman", () => {
    expect(applyFriendshipAction("friends", "send")).toBeNull();
  });

  it("refuses to accept a request that does not exist", () => {
    expect(applyFriendshipAction("none", "accept")).toBeNull();
    expect(applyFriendshipAction("outgoing", "accept")).toBeNull();
  });

  it("refuses every action on the Akun itself", () => {
    expect(applyFriendshipAction("self", "send")).toBeNull();
    expect(applyFriendshipAction("self", "remove")).toBeNull();
  });
});
