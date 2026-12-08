"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { paymentSettingsSchema } from "@/lib/bank-transfer-rules";
import { getPaymentSettings } from "@/lib/payment-settings";
import { prisma } from "@/lib/prisma";
import { ADMIN, PAYMENTS_APPROVER } from "@/lib/roles";

export type SettingsState = { error?: string; saved?: string };

const PAGE = "/admin/settings/payments";

async function adminSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session && session.user.role === ADMIN ? session : null;
}

async function setRole(userId: string, role: string) {
  await auth.api.setRole({
    headers: await headers(),
    // The plugin types only its built-in roles; ours are stored as plain strings.
    body: { userId, role: role as "user" },
  });
}

export async function savePaymentSettings(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const session = await adminSession();
  if (!session) return { error: "Unauthorized" };

  const field = (name: string) => String(formData.get(name) ?? "");
  const parsed = paymentSettingsSchema.safeParse({
    bankName: field("bankName"),
    accountName: field("accountName"),
    accountNumber: field("accountNumber"),
    secondBankName: field("secondBankName"),
    secondAccountName: field("secondAccountName"),
    secondAccountNumber: field("secondAccountNumber"),
    whatsappNumber: field("whatsappNumber"),
    bankTransferEnabled: formData.get("bankTransferEnabled") === "on",
    paystackMembershipEnabled: formData.get("paystackMembershipEnabled") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  const { id } = await getPaymentSettings();
  await prisma.paymentSettings.update({
    where: { id },
    data: { ...parsed.data, updatedById: session.user.id },
  });
  revalidatePath(PAGE);
  return { saved: "Saved." };
}

export async function addApprover(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  if (!(await adminSession())) return { error: "Unauthorized" };

  const email = z.email().safeParse(String(formData.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return { error: "Enter a valid email address." };

  const user = await prisma.user.findUnique({ where: { email: email.data } });
  if (!user) return { error: "No account uses that email. Ask them to register first." };
  if (user.role === ADMIN) return { error: "Admins can already approve transfers." };

  await setRole(user.id, PAYMENTS_APPROVER);
  revalidatePath(PAGE);
  return { saved: `${user.name} can now approve bank transfers.` };
}

export async function removeApprover(formData: FormData): Promise<void> {
  if (!(await adminSession())) return;
  const user = await prisma.user.findUnique({
    where: { id: String(formData.get("userId") ?? "") },
  });
  if (user?.role !== PAYMENTS_APPROVER) return;
  await setRole(user.id, "member");
  revalidatePath(PAGE);
}
