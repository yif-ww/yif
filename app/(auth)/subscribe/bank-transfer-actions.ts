"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cancelBankTransfer, markReceiptSent } from "@/lib/bank-transfer";
import { getViewer } from "@/lib/require-member-access";

async function ownRequest(formData: FormData) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return { viewer, reference: String(formData.get("reference") ?? "") };
}

export async function confirmReceiptSent(formData: FormData) {
  const { viewer, reference } = await ownRequest(formData);
  await markReceiptSent(viewer.session.user.id, reference);
  revalidatePath(`/subscribe/transfer/${reference}`);
}

export async function cancelTransfer(formData: FormData) {
  const { viewer, reference } = await ownRequest(formData);
  await cancelBankTransfer(viewer.session.user.id, reference);
  redirect(viewer.access === "member" ? "/dashboard/membership" : "/subscribe");
}
