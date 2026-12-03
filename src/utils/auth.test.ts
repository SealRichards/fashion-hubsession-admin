import { beforeEach, describe, expect, it } from "vitest";
import {
  clearAuth,
  getAuthToken,
  getPendingEmail,
  setAuthToken,
  setPendingEmail,
} from "./auth";

describe("auth utils", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("stores, retrieves, and clears auth token and pending email", async () => {
    setAuthToken("jwt_test_123");
    setPendingEmail("fashionhubsessionfh@gmail.com");

    expect(await getAuthToken()).toBe("jwt_test_123");
    expect(getPendingEmail()).toBe("fashionhubsessionfh@gmail.com");

    clearAuth();
    expect(await getAuthToken()).toBeNull();
    expect(getPendingEmail()).toBe("");
  });
});

