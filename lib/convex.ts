/**
 * The portal's only backend: the admin functions in titan117-web's Convex
 * (README). Called from the server with the staff member's Clerk token, so
 * nothing about Convex reaches the browser. Every function checks the admin
 * role and a second factor again in Convex, and every view and change is
 * logged there in `adminAudit` (guardrails §12b).
 */
import { auth } from "@clerk/nextjs/server";
import { fetchAction, fetchMutation, fetchQuery } from "convex/nextjs";
import { makeFunctionReference, type FunctionReference } from "convex/server";

import type { AlertKind } from "./format";
import { withStaffSecondFactor } from "./staff-call";

export interface ErrorGroup {
  _id: string;
  feature: string;
  title: string;
  count: number;
  firstSeen: number;
  lastSeen: number;
  versions: string[];
  os: string[];
  fixedIn?: string;
  issueUrl?: string;
  alert?: AlertKind;
  alertAt?: number;
}

/** A report as staff see it: who sent it is never shown, only its reference. */
export interface ErrorReport {
  _id: string;
  ref: string;
  appVersion: string;
  os: string;
  feature: string;
  message: string;
  stack: string;
  logLines: string[];
  note: string;
  at: number;
}

export interface ErrorAlert {
  _id: string;
  title: string;
  feature: string;
  alert: AlertKind;
  alertAt: number;
  count: number;
  fixedIn: string | null;
}

export interface AuditRow {
  _id: string;
  staff: string;
  action: string;
  target: string;
  at: number;
}

export type Screen = "errors" | "error group" | "alerts" | "audit";

type Args = Record<string, unknown>;
const q = <R>(name: string) => makeFunctionReference<"query", Args, R>(name);
const m = <R>(name: string) => makeFunctionReference<"mutation", Args, R>(name);

const fn = {
  groups: q<ErrorGroup[]>("errorReports:groups"),
  groupReports: q<ErrorReport[]>("errorReports:groupReports"),
  alerts: q<ErrorAlert[]>("errorReports:alerts"),
  markFixed: m<{ ok: true }>("errorReports:markFixed"),
  acknowledge: m<{ ok: true }>("errorReports:acknowledge"),
  logView: m<{ ok: true }>("adminAudit:logView"),
  audit: q<AuditRow[]>("adminAudit:recent"),
  confirm: makeFunctionReference<"action", { sessionToken: string }, { until: number }>("staff:confirmSecondFactor"),
};

async function tokens() {
  const { getToken } = await auth();
  const token = await getToken({ template: "convex" });
  if (!token) throw new Error("UNAUTHENTICATED");
  return { token, getToken };
}

async function staffCall<R>(call: (token: string) => Promise<R>): Promise<R> {
  const { token, getToken } = await tokens();
  return withStaffSecondFactor(
    () => call(token),
    async () => {
      const sessionToken = await getToken();
      if (!sessionToken) throw new Error("UNAUTHENTICATED");
      await fetchAction(fn.confirm, { sessionToken }, { token });
    },
  );
}

const read = <R>(ref: FunctionReference<"query", "public", Args, R>, args: Args = {}) =>
  staffCall((token) => fetchQuery(ref, args, { token }));
const write = <R>(ref: FunctionReference<"mutation", "public", Args, R>, args: Args) =>
  staffCall((token) => fetchMutation(ref, args, { token }));

/** Logs the view (adminAudit) before the screen reads anything. */
export async function view(screen: Screen, target?: string) {
  await write(fn.logView, target ? { screen, target } : { screen });
}

export const portal = {
  groups: () => read(fn.groups),
  groupReports: (groupId: string) => read(fn.groupReports, { groupId }),
  alerts: () => read(fn.alerts),
  audit: () => read(fn.audit),
  markFixed: (groupId: string, fixedIn: string, issueUrl?: string) =>
    write(fn.markFixed, issueUrl ? { groupId, fixedIn, issueUrl } : { groupId, fixedIn }),
  acknowledge: (groupId: string) => write(fn.acknowledge, { groupId }),
};
