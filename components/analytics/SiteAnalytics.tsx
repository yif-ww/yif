"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

// Query strings and these paths carry reset tokens, invitation codes and
// payment references. Only campaign tags (utm_*) are kept.
function withoutPrivateParts(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url);
  for (const key of [...url.searchParams.keys()]) {
    if (!key.startsWith("utm_")) url.searchParams.delete(key);
  }
  url.pathname = url.pathname.replace(/^\/(join|subscribe\/transfer)\/[^/]+/, "/$1/[code]");
  url.hash = "";
  return { ...event, url: url.toString() };
}

export function SiteAnalytics() {
  return <Analytics beforeSend={withoutPrivateParts} />;
}
