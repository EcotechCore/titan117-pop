import { describe, expect, it } from "vitest";

import { ago, alertLabel, validIssueUrl, validVersion } from "./format";

describe("format", () => {
  const now = Date.UTC(2026, 11, 17, 12);
  it.each([
    [now - 10_000, "just now"],
    [now - 5 * 60_000, "5 min ago"],
    [now - 3 * 3_600_000, "3 h ago"],
    [now - 3 * 86_400_000, "3 days ago"],
    [now + 60_000, "just now"],
  ])("ago(%i)", (at, text) => {
    expect(ago(at, now)).toBe(text);
  });

  it("labels each alert", () => {
    expect([alertLabel("new"), alertLabel("back"), alertLabel("spike")]).toEqual(["New", "Back after fix", "Spike"]);
  });

  it("accepts the versions and links the backend accepts", () => {
    expect([validVersion("1.4"), validVersion("1.4.2"), validVersion(" 0.10 ")]).toEqual([true, true, true]);
    expect([validVersion("v1.4"), validVersion("soon"), validVersion("1")]).toEqual([false, false, false]);
    expect([validIssueUrl(""), validIssueUrl("https://github.com/o/r/issues/1")]).toEqual([true, true]);
    expect([validIssueUrl("http://x.test"), validIssueUrl("javascript:alert(1)"), validIssueUrl("x")]).toEqual([
      false,
      false,
      false,
    ]);
  });
});
