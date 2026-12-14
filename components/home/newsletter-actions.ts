"use server";

import { z } from "zod";
import { addNewsletterContact, emailFoundation } from "@/lib/enquiries";

export type NewsletterState = { success?: boolean; message?: string };

export async function subscribeToNewsletter(
  _prevState: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  // Hidden field that people never see; bots fill it in.
  if (formData.get("website")) return { success: true };

  const parsed = z.email().max(254).safeParse(String(formData.get("email") ?? "").trim());
  if (!parsed.success) {
    return { success: false, message: "Please enter a valid email address." };
  }
  const email = parsed.data.toLowerCase();

  // Either route keeps the address, so one failing does not lose the signup.
  const [saved, notified] = await Promise.all([
    addNewsletterContact(email),
    emailFoundation({
      subject: "New newsletter signup",
      lines: [`${email} signed up for YIF news on the website.`],
      replyTo: email,
    }),
  ]);

  return saved || notified
    ? { success: true }
    : { success: false, message: "We could not sign you up just now. Please try again." };
}
