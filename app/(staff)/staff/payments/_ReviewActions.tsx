"use client";

// Approve or refuse, each with a second step on the page.

import { startTransition, useActionState, useState } from "react";
import type { ReviewResult } from "@/lib/bank-transfer";
import { reviewTransfer } from "./actions";

const BUTTON = "min-h-11 rounded-lg px-4 text-sm font-semibold disabled:opacity-60";
const APPROVE = `${BUTTON} bg-[var(--yif-green)] text-white`;
const PLAIN = `${BUTTON} border border-white/35 text-white`;

export function ReviewActions({
  id,
  reference,
  amount,
}: {
  id: string;
  reference: string;
  amount: string;
}) {
  const [state, action, pending] = useActionState<ReviewResult, FormData>(reviewTransfer, {});
  const [asking, setAsking] = useState<"approve" | "reject" | null>(null);

  const error = state.error && (
    <p role="alert" className="text-sm text-red-300">
      {state.error}
    </p>
  );

  if (!asking) {
    return (
      <div className="flex flex-col items-start gap-2 lg:items-end">
        {error}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={PLAIN} onClick={() => setAsking("reject")}>
            Not confirmed
          </button>
          <button type="button" className={APPROVE} onClick={() => setAsking("approve")}>
            Approve
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      // Submitted by hand so a rejected reason stays in the box.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="flex w-full flex-col gap-3 text-left rounded-xl bg-[var(--yif-cream)] p-4 text-[var(--yif-charcoal)]"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="decision" value={asking} />
      {asking === "approve" ? (
        <p>
          <strong>
            Has {amount} with reference {reference} arrived in the account?
          </strong>{" "}
          Approving switches the membership on and emails the member.
        </p>
      ) : (
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Why is {reference} not confirmed? The member sees this.
          <textarea
            name="note"
            rows={3}
            required
            minLength={5}
            maxLength={500}
            className="rounded-lg border-[1.5px] border-[#d6c9b0] bg-white p-3 text-[15px] font-normal"
          />
        </label>
      )}
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          className={`${BUTTON} border border-[#b8ab92] text-[var(--yif-navy)]`}
          onClick={() => setAsking(null)}
        >
          Back
        </button>
        <button
          type="submit"
          disabled={pending}
          className={asking === "approve" ? APPROVE : `${BUTTON} bg-[#a8452d] text-white`}
        >
          {pending ? "Working…" : asking === "approve" ? "Yes, approve" : "Send to member"}
        </button>
      </div>
    </form>
  );
}
