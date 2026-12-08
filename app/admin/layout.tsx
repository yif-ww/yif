import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { BANK_TRANSFER } from "@/lib/bank-transfer-rules";
import { prisma } from "@/lib/prisma";
import AdminShell from "./_AdminShell";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = NOINDEX;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if ((session.user as { role?: string }).role !== "admin")
    redirect("/dashboard");

  const adminName = session.user.name ?? session.user.email;

  const waitingTransfers = await prisma.transaction.count({
    where: { provider: BANK_TRANSFER, status: "PENDING", receiptSentAt: { not: null } },
  });

  return (
    <AdminShell adminName={adminName} waitingTransfers={waitingTransfers}>
      {children}
    </AdminShell>
  );
}
