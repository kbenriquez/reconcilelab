import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(cleanup);

describe("ReconcileLab workspace", () => {
  it("renders a first-run overview without inventing comparison activity", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: /see what matches\. find what doesn't\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Compare two CSV datasets" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Comparison history is not available yet" }),
    ).toBeInTheDocument();
  });

  it("switches to the activity view when its tab is selected", () => {
    render(<App />);

    const activityTab = screen.getByRole("tab", { name: /activity/i });
    fireEvent.click(activityTab);

    expect(activityTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByRole("heading", { name: "Activity" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "No activity to show yet" }),
    ).toBeInTheDocument();
  });

  it("returns to the overview when the overview tab is selected", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("tab", { name: /activity/i }));
    const overviewTab = screen.getByRole("tab", { name: /overview/i });
    fireEvent.click(overviewTab);

    expect(overviewTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByRole("heading", {
        name: /see what matches\. find what doesn't\./i,
      }),
    ).toBeInTheDocument();
  });
});
