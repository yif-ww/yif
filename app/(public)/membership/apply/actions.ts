"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { registrationSchema, saveRegistrationProfile } from "@/lib/registration";

export type RegisterState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

/** Creates a free account. Paying happens afterwards, on /subscribe. */
export async function registerAccount(
  _prev: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const reqHeaders = await headers();
  if (await auth.api.getSession({ headers: reqHeaders })) redirect("/subscribe");

  const parsed = registrationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const { fullName, email, password } = parsed.data;

  if (await prisma.user.findUnique({ where: { email } })) {
    return {
      fieldErrors: { email: ["An account with this email already exists. Please sign in."] },
    };
  }

  try {
    const result = await auth.api.signUpEmail({
      body: { name: fullName, email, password },
      headers: reqHeaders,
    });
    await saveRegistrationProfile(result.user.id, parsed.data);
  } catch (err) {
    if (err instanceof APIError) return { error: err.message };
    console.error("[registerAccount] failed:", err);
    return { error: "Could not create your account. Please try again." };
  }

  // Keep the plan someone picked on the membership page.
  const query = new URLSearchParams();
  for (const key of ["tier", "currency"]) {
    const value = formData.get(key);
    if (typeof value === "string" && /^[A-Za-z0-9-]{1,64}$/.test(value)) query.set(key, value);
  }
  redirect(query.size ? `/subscribe?${query}` : "/subscribe");
}
