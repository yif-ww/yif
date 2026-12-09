// The one row of payment settings, edited by admins in /admin/settings/payments.
// Bank details live only here: never in code or environment files.

import { prisma } from "@/lib/prisma";

const ID = "default";

export async function getPaymentSettings() {
  return (
    (await prisma.paymentSettings.findUnique({ where: { id: ID } })) ??
    (await prisma.paymentSettings.upsert({ where: { id: ID }, create: { id: ID }, update: {} }))
  );
}
