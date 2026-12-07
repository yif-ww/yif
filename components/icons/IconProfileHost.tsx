"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { OPEN_ICON_EVENT } from "@/components/icons/OpenProfileButton";

// The dialog (and the icon data it reads) loads only when a profile opens.
const IconModal = dynamic(() => import("@/components/icons/IconModal"), {
  ssr: false,
});

/**
 * One per page (mounted in the public layout). Opens an icon's profile when a
 * card asks for it, or when the URL is `#icon-<id>` (used by the hero).
 */
export function IconProfileHost() {
  const [openId, setOpenId] = useState<string | null>(null);
  const openIdRef = useRef<string | null>(null);
  useEffect(() => {
    openIdRef.current = openId;
  }, [openId]);

  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#icon-")) setOpenId(hash.slice("#icon-".length));
    };
    const onOpen = (e: Event) => setOpenId((e as CustomEvent<string>).detail);
    const frame = window.requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    window.addEventListener(OPEN_ICON_EVENT, onOpen);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener(OPEN_ICON_EVENT, onOpen);
    };
  }, []);

  const close = useCallback(() => {
    setOpenId(null);
    // Reset only the hash of the profile being closed: the "related icons"
    // button sets the next profile's hash just before it closes this one.
    if (window.location.hash === `#icon-${openIdRef.current}`) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search + "#icons",
      );
    }
  }, []);

  return openId ? <IconModal iconId={openId} onClose={close} /> : null;
}
