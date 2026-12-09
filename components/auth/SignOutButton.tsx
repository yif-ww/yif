"use client";

import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await signOut();
        router.push("/login");
        router.refresh();
      }}
      className="min-h-11 rounded-lg border border-white/35 px-4 text-sm text-white transition-colors hover:border-[var(--yif-gold-light)] hover:text-[var(--yif-gold-light)]"
    >
      Sign out
    </button>
  );
}
