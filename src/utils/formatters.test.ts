import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  formatDate,
  formatShortId,
  getStockLevel,
} from "./formatters";

describe("formatters", () => {
  it("formats NGN and USD currency values", () => {
    expect(formatCurrency(85000)).toBe("₦85,000");
    expect(formatCurrency(120, "USD")).toBe("$120");
  });

  it("formats short IDs and dates safely", () => {
    expect(formatShortId("65f1a2b3c4d5e6f7a8b9c0d1")).toBe("#A8B9C0D1");
    expect(formatShortId("")).toBe("—");
    expect(formatDate(null)).toBe("—");
    expect(formatDate("2026-12-03T10:00:00Z")).toContain("2026");
  });

  it("classifies stock levels accurately", () => {
    expect(getStockLevel(0).label).toBe("Out");
    expect(getStockLevel(5).label).toBe("Low");
    expect(getStockLevel(20).label).toBe("Medium");
    expect(getStockLevel(90).label).toBe("High");
  });
});

