// Who may use the member portal. No database or network, so it can be tested on
// its own. The server guard that uses it is lib/require-member-access.ts.

import { ADMIN, PAYMENTS_APPROVER } from "./roles";

export type PlanState = { status: string; expiresAt: Date | null } | null | undefined;

export type Access = "admin" | "member" | "approver" | "suspended" | "locked";

/** A paid membership that has not run out. */
export function hasActivePlan(member: PlanState, now: Date): boolean {
  return Boolean(
    member &&
      member.status === "ACTIVE" &&
      member.expiresAt &&
      member.expiresAt.getTime() > now.getTime(),
  );
}

export function accessFor(
  role: string | null | undefined,
  member: PlanState,
  now: Date,
): Access {
  if (role === ADMIN) return "admin";
  // An approver who has also paid keeps their own member portal.
  if (hasActivePlan(member, now)) return "member";
  if (role === PAYMENTS_APPROVER) return "approver";
  if (member?.status === "SUSPENDED") return "suspended";
  return "locked";
}

/** Where someone who may not use the portal is sent instead. */
export const HOME_FOR: Record<Exclude<Access, "member">, string> = {
  admin: "/admin/dashboard",
  approver: "/staff/payments",
  suspended: "/subscribe",
  locked: "/subscribe",
};
