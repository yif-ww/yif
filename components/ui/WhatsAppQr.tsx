import { renderSVG } from "uqr";

/**
 * A QR code for people on a computer: scanning it with a phone opens WhatsApp
 * with the receipt message already filled in. Drawn on the server, so nothing
 * extra is sent to the browser. Hidden on phones, where the button does the job.
 */
export function WhatsAppQr({ link }: { link: string }) {
  const svg = renderSVG(link, { ecc: "L", border: 2, blackColor: "#111b33", whiteColor: "#ffffff" });
  const src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

  return (
    <div className="hidden w-full max-w-md items-center gap-4 rounded-xl border-[1.5px] border-[#e2d7c2] bg-white p-3 sm:flex">
      {/* A data image drawn above, so next/image has nothing to optimise. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        width={192}
        height={192}
        alt="QR code that opens WhatsApp with your message filled in"
        className="shrink-0"
      />
      <p className="text-sm text-[#4a4a4a]">
        <strong className="block text-[#111b33]">On a computer?</strong>
        Scan this with your phone&apos;s camera to open WhatsApp with the message filled in.
      </p>
    </div>
  );
}
