import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DatasetProfiler from "./DatasetProfiler";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("DatasetProfiler", () => {
  it("uploads a CSV and renders the returned profile", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        rowCount: 2,
        duplicateRowCount: 1,
        columns: [
          { name: "order_id", inferredType: "number", nullCount: 0, distinctCount: 2 },
          { name: "amount", inferredType: "number", nullCount: 1, distinctCount: 1 },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<DatasetProfiler />);
    fireEvent.change(screen.getByLabelText(/choose a csv file/i), {
      target: { files: [new File(["order_id,amount\n1,10\n2,"], "orders.csv", { type: "text/csv" })] },
    });
    fireEvent.click(screen.getByRole("button", { name: /profile dataset/i }));

    expect(await screen.findByText("Column profile")).toBeInTheDocument();
    expect(screen.getByText("order_id")).toBeInTheDocument();
    expect(screen.getByText("number")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/datasets/profile", expect.objectContaining({
      method: "POST",
      body: expect.any(FormData),
    }));
    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(body.get("file")).toBeInstanceOf(File);
  });

  it("shows a useful API validation error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Every column must have a non-empty header." }),
    }));

    render(<DatasetProfiler />);
    fireEvent.change(screen.getByLabelText(/choose a csv file/i), {
      target: { files: [new File([""], "bad.csv", { type: "text/csv" })] },
    });
    fireEvent.click(screen.getByRole("button", { name: /profile dataset/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Every column must have a non-empty header.");
    });
    expect(screen.queryByText("Column profile")).not.toBeInTheDocument();
  });
});
