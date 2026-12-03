import React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PasswordInput } from "./password-input";

describe("PasswordInput", () => {
  it("toggles between masked and revealed password states", () => {
    render(<PasswordInput placeholder="Enter password" />);
    const input = screen.getByPlaceholderText("Enter password") as HTMLInputElement;

    expect(input.type).toBe("password");

    const showBtn = screen.getByRole("button", { name: "Show password" });
    fireEvent.click(showBtn);
    expect(input.type).toBe("text");

    const hideBtn = screen.getByRole("button", { name: "Hide password" });
    fireEvent.click(hideBtn);
    expect(input.type).toBe("password");
  });
});

