import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FHLogo } from "./FHLogo";

describe("FHLogo", () => {
  it("renders brand name and tagline when expanded", () => {
    render(<FHLogo />);
    expect(screen.getByText(/Fashion/i)).toBeInTheDocument();
    expect(screen.getByText(/Hubsession/i)).toBeInTheDocument();
    expect(screen.getByText(/Style · Elegance · Confidence/i)).toBeInTheDocument();
  });

  it("hides wordmark when collapsed", () => {
    render(<FHLogo collapsed />);
    expect(screen.queryByText(/Style · Elegance · Confidence/i)).not.toBeInTheDocument();
  });
});

