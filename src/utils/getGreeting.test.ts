import { describe, expect, it } from "vitest";
import { getGreeting } from "./getGreeting";

describe("getGreeting", () => {
  it("returns appropriate greeting for morning, afternoon, and evening", () => {
    expect(getGreeting(new Date(2026, 0, 1, 9, 0, 0))).toBe("Good morning");
    expect(getGreeting(new Date(2026, 0, 1, 14, 0, 0))).toBe("Good afternoon");
    expect(getGreeting(new Date(2026, 0, 1, 20, 0, 0))).toBe("Good evening");
  });
});

