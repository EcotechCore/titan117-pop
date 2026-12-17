"use server";

import { revalidatePath } from "next/cache";

import { portal } from "@/lib/convex";
import { validIssueUrl, validVersion } from "@/lib/format";

/** Mark a group fixed in a release (19.5): the app then says "Fixed in 1.4". Logged in adminAudit. */
export async function markFixed(groupId: string, form: FormData): Promise<void> {
  const fixedIn = String(form.get("fixedIn") ?? "").trim();
  const issueUrl = String(form.get("issueUrl") ?? "").trim();
  if (!validVersion(fixedIn) || !validIssueUrl(issueUrl)) return;
  await portal.markFixed(groupId, fixedIn, issueUrl || undefined);
  revalidatePath("/", "layout");
}

/** An alert seen and handled. Logged in adminAudit. */
export async function acknowledge(groupId: string): Promise<void> {
  await portal.acknowledge(groupId);
  revalidatePath("/", "layout");
}
