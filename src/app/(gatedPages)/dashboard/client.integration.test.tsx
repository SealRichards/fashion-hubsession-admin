import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import DashboardClient from "./client";

vi.mock("@/hooks", () => ({
  useAdminOrders: () => ({
    isLoading: false,
    data: [
      {
        _id: "65f1a2b3c4d5e6f7a8b9c0d1",
        amount: 85000,
        paymentStatus: "completed",
        orderChannel: "online",
        status: "Payment Confirmed",
        createdAt: new Date().toISOString(),
      },
    ],
  }),
  useAdminCustomers: () => ({
    isLoading: false,
    data: [
      {
        _id: "u1",
        isVerified: true,
        createdAt: new Date().toISOString(),
      },
    ],
  }),
  useAdminProducts: () => ({
    isLoading: false,
    data: [{ _id: "p1", productName: "Aso-Oke Bag" }],
  }),
}));

describe("DashboardClient Integration", () => {
  it("renders Fashion Hubsession KPI cards and charts", () => {
    render(<DashboardClient />);
    expect(screen.getByText("Ecommerce Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Total Revenue")).toBeInTheDocument();
    expect(screen.getByText("Payment Conversion")).toBeInTheDocument();
    expect(screen.getByText("100.0%")).toBeInTheDocument();
  });
});

