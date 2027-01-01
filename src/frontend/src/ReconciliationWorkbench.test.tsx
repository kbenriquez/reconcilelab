import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ReconciliationWorkbench from "./ReconciliationWorkbench";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("ReconciliationWorkbench", () => {
  it("submits both CSV files and the selected key, then renders results", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        keyColumn: "customer_id", sourceRowCount: 3, targetRowCount: 3,
        matchedKeys: ["2"], mismatchedRecords: [{ key: "1", differences: [
          { column: "amount", sourceValue: "10", targetValue: "12" },
        ] }], sourceOnlyKeys: ["3"], targetOnlyKeys: ["4"],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<ReconciliationWorkbench />);
    fireEvent.change(screen.getByLabelText(/source dataset/i), {
      target: { files: [new File(["customer_id,amount\n1,10"], "source.csv", { type: "text/csv" })] },
    });
    fireEvent.change(screen.getByLabelText(/target dataset/i), {
      target: { files: [new File(["customer_id,amount\n1,12"], "target.csv", { type: "text/csv" })] },
    });
    fireEvent.change(screen.getByLabelText(/matching key/i), { target: { value: "customer_id" } });
    fireEvent.click(screen.getByRole("button", { name: /run reconciliation/i }));

    expect(await screen.findByRole("heading", { name: "Field-level differences" })).toBeInTheDocument();
    expect(screen.getByText("Mismatched", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/reconciliations", expect.objectContaining({
      method: "POST", body: expect.any(FormData),
    }));
    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(body.get("sourceFile")).toBeInstanceOf(File);
    expect(body.get("targetFile")).toBeInstanceOf(File);
    expect(body.get("keyColumn")).toBe("customer_id");
    expect(body.get("ignoreCase")).toBe("false");
    expect(body.get("trimWhitespace")).toBe("false");
    expect(body.get("numericTolerance")).toBeNull();
  });

  it("shows API validation errors without rendering stale results", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false, json: async () => ({ error: "The source dataset contains duplicate key '1'. Keys must be unique." }),
    }));
    render(<ReconciliationWorkbench />);
    fireEvent.change(screen.getByLabelText(/source dataset/i), {
      target: { files: [new File([""], "source.csv", { type: "text/csv" })] },
    });
    fireEvent.change(screen.getByLabelText(/target dataset/i), {
      target: { files: [new File([""], "target.csv", { type: "text/csv" })] },
    });
    fireEvent.click(screen.getByRole("button", { name: /run reconciliation/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/duplicate key '1'/i);
    expect(screen.queryByRole("heading", { name: "Field-level differences" })).not.toBeInTheDocument();
  });

  it("does not submit until both files and a key are provided", () => {
    render(<ReconciliationWorkbench />);
    expect(screen.getByRole("button", { name: /run reconciliation/i })).toBeDisabled();
  });
  it("downloads a discrepancy report after a successful reconciliation", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        keyColumn: "customer_id", sourceRowCount: 1, targetRowCount: 1,
        matchedKeys: [], mismatchedRecords: [{ key: "1", differences: [
          { column: "amount", sourceValue: "10", targetValue: "12" },
        ] }], sourceOnlyKeys: [], targetOnlyKeys: [],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const createUrl = vi.fn().mockReturnValue("blob:reconciliation");
    const revokeUrl = vi.fn();
    vi.stubGlobal("URL", { createObjectURL: createUrl, revokeObjectURL: revokeUrl });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    render(<ReconciliationWorkbench />);
    fireEvent.change(screen.getByLabelText(/source dataset/i), {
      target: { files: [new File(["customer_id,amount\n1,10"], "source.csv", { type: "text/csv" })] },
    });
    fireEvent.change(screen.getByLabelText(/target dataset/i), {
      target: { files: [new File(["customer_id,amount\n1,12"], "target.csv", { type: "text/csv" })] },
    });
    fireEvent.click(screen.getByRole("button", { name: /run reconciliation/i }));
    fireEvent.click(await screen.findByRole("button", { name: /export discrepancies csv/i }));

    expect(createUrl).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(revokeUrl).toHaveBeenCalledWith("blob:reconciliation");
  });


  it("submits enabled comparison policies", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        keyColumn: "customer_id", sourceRowCount: 1, targetRowCount: 1,
        matchedKeys: ["1"], mismatchedRecords: [], sourceOnlyKeys: [], targetOnlyKeys: [],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<ReconciliationWorkbench />);
    fireEvent.change(screen.getByLabelText(/source dataset/i), {
      target: { files: [new File(["customer_id,status\n1,Active"], "source.csv", { type: "text/csv" })] },
    });
    fireEvent.change(screen.getByLabelText(/target dataset/i), {
      target: { files: [new File(["customer_id,status\n1,active"], "target.csv", { type: "text/csv" })] },
    });
    fireEvent.click(screen.getByLabelText(/ignore capitalization/i));
    fireEvent.click(screen.getByLabelText(/ignore leading and trailing whitespace/i));
    fireEvent.change(screen.getByLabelText(/numeric tolerance/i), { target: { value: "0.05" } });
    fireEvent.click(screen.getByRole("button", { name: /run reconciliation/i }));
    await screen.findByText(/all records matched/i);
    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(body.get("ignoreCase")).toBe("true");
    expect(body.get("trimWhitespace")).toBe("true");
    expect(body.get("numericTolerance")).toBe("0.05");
  });
});
