// lib/enquiries.ts — delivers what visitors send from the public forms.
import { resend, FROM_EMAIL } from "@/lib/resend";
import { ORG } from "@/lib/org-facts";

/** Emails the foundation's inbox. Returns false when the message did not go. */
export async function emailFoundation(input: {
  subject: string;
  lines: string[];
  replyTo: string;
}): Promise<boolean> {
  try {
    const { error } = await resend.emails.send({
      from: `YIF Website <${FROM_EMAIL}>`,
      to: [...ORG.emails],
      replyTo: input.replyTo,
      subject: input.subject,
      text: input.lines.join("\n"),
    });
    if (error) console.error("[emailFoundation] Resend error:", error);
    return !error;
  } catch (err) {
    console.error("[emailFoundation] Unexpected error:", err);
    return false;
  }
}

/** Saves a newsletter address to the Resend contact list. */
export async function addNewsletterContact(email: string): Promise<boolean> {
  try {
    const { error } = await resend.contacts.create({ email });
    if (error) console.error("[addNewsletterContact] Resend error:", error);
    return !error;
  } catch (err) {
    console.error("[addNewsletterContact] Unexpected error:", err);
    return false;
  }
}
