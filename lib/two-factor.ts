/**
 * Whether a Clerk session has passed a second factor. Clerk's `fva` claim is
 * [minutes since first factor, minutes since second factor], with -1 when
 * the second factor was never verified (clerk.com/docs, session tokens,
 * checked 9 Nov 2026). The same rule as hasSecondFactor in the backend's
 * convex/lib/functions.ts.
 */
export function hasSecondFactor(claims: Record<string, unknown> | null | undefined): boolean {
  const fva = claims?.fva;
  return Array.isArray(fva) && typeof fva[1] === "number" && fva[1] >= 0;
}

/**
 * Two-factor is required unless PORTAL_TWO_FACTOR is exactly
 * "off-until-clerk-pro". Clerk's free plan has no multi-factor at all, so
 * until Clerk Pro the portal opens with sign-in only (decisions §37). Any
 * other value, a typo or no value keeps it required. The owner chose to build
 * the error screens before Clerk Pro (17 Dec 2026): the switch stays for
 * local development only and goes with Clerk Pro (owner checklist).
 */
export const TWO_FACTOR_OFF = "off-until-clerk-pro";

export function secondFactorRequired(setting: string | undefined): boolean {
  return setting !== TWO_FACTOR_OFF;
}
