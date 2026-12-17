/**
 * Convex admits staff for 8 hours after a second factor it has checked
 * itself (decisions §65.8): the portal sends the Clerk session token to
 * `staff.confirmSecondFactor`, which needs a second factor at most ten
 * minutes old. So a call refused with FORBIDDEN confirms once and tries again;
 * a second refusal stands (not staff, or the second factor is too old).
 */
export function refusedWith(error: unknown, code: string): boolean {
  const data = (error as { data?: unknown } | null)?.data;
  const text = typeof data === "string" ? data : error instanceof Error ? error.message : String(error);
  return text.includes(code);
}

export async function withStaffSecondFactor<T>(call: () => Promise<T>, confirm: () => Promise<unknown>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (!refusedWith(error, "FORBIDDEN")) throw error;
    await confirm();
    return await call();
  }
}
