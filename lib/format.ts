/** How long ago, in the portal's words: "just now", "5 min ago", "3 h ago", "2 days ago". */
export function ago(at: number, now: number): string {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
}

export type AlertKind = "new" | "back" | "spike";

/** The alert's badge (decided 17 Dec 2026). */
export function alertLabel(kind: AlertKind): string {
  return { new: "New", back: "Back after fix", spike: "Spike" }[kind];
}

/** The release that fixed a group, as the backend accepts it: 1.4 or 1.4.2. */
export function validVersion(text: string): boolean {
  return /^\d+\.\d+(\.\d+)?$/.test(text.trim());
}

/** An issue link: https only, kept as the backend keeps it. */
export function validIssueUrl(text: string): boolean {
  if (!text.trim()) return true;
  try {
    return new URL(text.trim()).protocol === "https:";
  } catch {
    return false;
  }
}
