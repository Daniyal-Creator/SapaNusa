import { describe, expect, it } from "vitest";
import {
  advanceGate,
  IDLE_GATE,
  type GateEvent,
  type GateState,
} from "@/lib/game/gate-transition";

const ERROR_MESSAGE = "Room gagal dibuat.";

function run(events: GateEvent[], from: GateState = IDLE_GATE): GateState {
  return events.reduce(advanceGate, from);
}

const START: GateEvent = {
  type: "start",
  languageCode: "jv",
  destination: "lobby",
};
const CLOSE_FINISHED: GateEvent = { type: "close-finished" };
const READY: GateEvent = { type: "destination-ready" };
const FAILED: GateEvent = { type: "failed", errorMessage: ERROR_MESSAGE };
const OPEN_FINISHED: GateEvent = { type: "open-finished" };

describe("advanceGate", () => {
  it("closes the gate for the chosen language", () => {
    expect(run([START])).toEqual({
      phase: "closing",
      outcome: "pending",
      languageCode: "jv",
      destination: "lobby",
      errorMessage: null,
    });
  });

  it("ignores repeated clicks while the gate is moving", () => {
    const closing = run([START]);
    const secondClick: GateEvent = {
      type: "start",
      languageCode: "su",
      destination: "arena",
    };
    expect(advanceGate(closing, secondClick)).toBe(closing);
  });

  it("holds the gate closed until the waiting room is ready", () => {
    const closed = run([START, CLOSE_FINISHED]);
    expect(closed.phase).toBe("closed");
    expect(advanceGate(closed, READY)).toMatchObject({
      phase: "opening",
      outcome: "enter",
    });
  });

  it("finishes closing before opening even when the room is ready early", () => {
    const readyWhileClosing = run([START, READY]);
    expect(readyWhileClosing.phase).toBe("closing");
    expect(advanceGate(readyWhileClosing, CLOSE_FINISHED)).toMatchObject({
      phase: "opening",
      outcome: "enter",
    });
  });

  it("opens back to the play page and keeps the error after a failure", () => {
    const finished = run([START, CLOSE_FINISHED, FAILED, OPEN_FINISHED]);
    expect(finished).toEqual({ ...IDLE_GATE, errorMessage: ERROR_MESSAGE });
  });

  it("does not let a late failure undo a successful entrance", () => {
    const entering = run([START, CLOSE_FINISHED, READY]);
    expect(advanceGate(entering, FAILED)).toBe(entering);
  });

  it("returns to idle without an error after entering the room", () => {
    expect(run([START, CLOSE_FINISHED, READY, OPEN_FINISHED])).toEqual(
      IDLE_GATE,
    );
  });

  it("ignores a ready signal when no gate is running", () => {
    expect(advanceGate(IDLE_GATE, READY)).toBe(IDLE_GATE);
  });

  it("clears the error once dismissed and on the next start", () => {
    const failed = run([START, CLOSE_FINISHED, FAILED, OPEN_FINISHED]);
    expect(advanceGate(failed, { type: "error-dismissed" }).errorMessage).toBe(
      null,
    );
    expect(advanceGate(failed, START).errorMessage).toBe(null);
  });
});
