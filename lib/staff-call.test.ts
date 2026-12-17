import { describe, expect, it, vi } from "vitest";

import { refusedWith, withStaffSecondFactor } from "./staff-call";

class FakeConvexError extends Error {
  constructor(readonly data: string) {
    super(`[Request ID: x] Server Error ${data}`);
  }
}

describe("withStaffSecondFactor", () => {
  it("calls once when Convex already admits the staff member", async () => {
    const confirm = vi.fn();
    expect(await withStaffSecondFactor(async () => "rows", confirm)).toBe("rows");
    expect(confirm).not.toHaveBeenCalled();
  });

  it("confirms the second factor once on FORBIDDEN, then tries again", async () => {
    const call = vi.fn().mockRejectedValueOnce(new FakeConvexError("FORBIDDEN")).mockResolvedValueOnce("rows");
    const confirm = vi.fn().mockResolvedValue({ until: 1 });
    expect(await withStaffSecondFactor(call, confirm)).toBe("rows");
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("a second refusal stands, and other errors aren't retried", async () => {
    const forbidden = () => Promise.reject(new FakeConvexError("FORBIDDEN"));
    await expect(withStaffSecondFactor(forbidden, async () => undefined)).rejects.toThrow("FORBIDDEN");
    const confirm = vi.fn();
    await expect(
      withStaffSecondFactor(() => Promise.reject(new FakeConvexError("NOT_FOUND")), confirm),
    ).rejects.toThrow("NOT_FOUND");
    expect(confirm).not.toHaveBeenCalled();
    // A refused confirmation (no fresh second factor) is the error the page sees.
    await expect(
      withStaffSecondFactor(forbidden, () => Promise.reject(new FakeConvexError("FORBIDDEN"))),
    ).rejects.toThrow("FORBIDDEN");
  });

  it("reads the code from a ConvexError's data or the message", () => {
    expect(refusedWith(new FakeConvexError("FORBIDDEN"), "FORBIDDEN")).toBe(true);
    expect(refusedWith(new Error("Server Error FORBIDDEN"), "FORBIDDEN")).toBe(true);
    expect(refusedWith(null, "FORBIDDEN")).toBe(false);
  });
});
