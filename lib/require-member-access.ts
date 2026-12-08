// Server guard for the member portal. Call it first in every portal page and
// server action: layouts do not run again on client-side navigation.

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { accessFor, HOME_FOR } from "./membership-access";
import { prisma } from "./prisma";
import { canApprovePayments } from "./roles";

/** The signed-in person, their membership and what they may open. */
export async function getViewer() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const member = await prisma.member.findUnique({
    where: { userId: session.user.id },
    include: { tier: true, pendingTier: true },
  });
  const role = (session.user as { role?: string | null }).role;
  return { session, member, role, access: accessFor(role, member, new Date()) };
}

export async function requireMemberAccess() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.access !== "member") redirect(HOME_FOR[viewer.access]);
  return { session: viewer.session, member: viewer.member! };
}

/** For the bank-transfer queue: payments approvers and admins only. */
export async function requireApprover() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const role = (session.user as { role?: string | null }).role;
  if (!canApprovePayments(role)) redirect("/dashboard");
  return { session, role };
}
