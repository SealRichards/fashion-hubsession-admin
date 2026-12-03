import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StatCard, StatusBadge, ViewModeToggle } from "./index";

describe("shared components", () => {
  it("renders StatCard with delta", () => {
    render(<StatCard label="Total Revenue" value="₦485,000" delta="+12.5%" trend="up" />);
    expect(screen.getByText("Total Revenue")).toBeInTheDocument();
    expect(screen.getByText("₦485,000")).toBeInTheDocument();
    expect(screen.getByText("+12.5%")).toBeInTheDocument();
  });

  it("renders StatusBadge", () => {
    render(<StatusBadge status="Payment Confirmed" />);
    expect(screen.getByText("Payment Confirmed")).toBeInTheDocument();
  });

  it("toggles ViewModeToggle between list and grid", () => {
    const onChange = vi.fn();
    render(<ViewModeToggle mode="list" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Grid view"));
    expect(onChange).toHaveBeenCalledWith("grid");
  });
});

