"use server";

import { revalidatePath } from "next/cache";
import { approveTransfer, rejectTransfer, type ReviewResult } from "@/lib/bank-transfer";
import { requireApprover } from "@/lib/require-member-access";

export async function reviewTransfer(
  _prev: ReviewResult,
  formData: FormData,
): Promise<ReviewResult> {
  const { session } = await requireApprover();
  const id = String(formData.get("id") ?? "");

  let result: ReviewResult;
  try {
    result =
      formData.get("decision") === "approve"
        ? await approveTransfer(id, session.user.id)
        : await rejectTransfer(id, session.user.id, String(formData.get("note") ?? ""));
  } catch (err) {
    console.error("[reviewTransfer] failed:", err);
    return { error: "Something went wrong and nothing was changed. Please try again." };
  }
  if (!result.error) revalidatePath("/staff/payments");
  return result;
}
