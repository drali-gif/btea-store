"use client";

import { useState } from "react";

/** شعارات محلية من `/public/brands` لتفادي طلبات CDN المتعددة */
const BRANDS: { label: string; src?: string; textOnly?: boolean }[] = [
  { label: "Adobe", src: "/brands/adobe.svg" },
  { label: "LinkedIn", src: "/brands/linkedin.svg" },
  { label: "Canva", src: "/brands/canva.svg" },
  { label: "ChatGPT", src: "/brands/chatgpt.svg" },
  { label: "Gemini", src: "/brands/gemini.svg" },
  { label: "CapCut", src: "/brands/capcut.svg" },
  { label: "Microsoft", textOnly: true },
  { label: "Freepik", src: "/brands/freepik.svg" },
  { label: "Envato", src: "/brands/envato.svg" },
  { label: "Shahid", src: "/brands/shahid.svg" },
];

function MarqueeLogo({
  src,
  label,
  textOnly,
}: {
  src?: string;
  label: string;
  textOnly?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const showText = textOnly || failed || !src;

  return (
    <div
      className="flex h-11 shrink-0 flex-row items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:h-12 sm:min-w-[7.5rem] sm:px-5"
      title={label}
    >
      {showText ? (
        <span className="logo-glow whitespace-nowrap text-xs font-semibold tracking-wide text-cyan-100/95 sm:text-sm">
          {label}
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- SVG ثابت من المشروع
        <img
          src={src}
          alt=""
          width={112}
          height={36}
          className="logo-glow h-7 w-auto max-h-8 max-w-[6.5rem] object-contain opacity-[0.92] sm:h-8"
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function LogoRow({ suffix }: { suffix: string }) {
  return (
    <>
      {BRANDS.map((b, i) => (
        <MarqueeLogo
          key={`${suffix}-${b.src ?? b.label}-${i}`}
          src={b.src}
          label={b.label}
          textOnly={b.textOnly}
        />
      ))}
    </>
  );
}

export function BrandMarquee() {
  return (
    <div className="marquee-wrap relative w-full overflow-hidden border-b border-cyan-500/10 bg-gradient-to-b from-[#0c1219]/95 to-[#080b10]/90 py-3.5 backdrop-blur-md">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-14 bg-gradient-to-r from-[#080a0e] via-[#080a0e]/90 to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-[2] w-14 bg-gradient-to-l from-[#080a0e] via-[#080a0e]/90 to-transparent sm:w-24" />

      {/* عزل اتجاه LTR ضروري داخل واجهة RTL حتى لا تتحول عناصر الشريط إلى أعمدة */}
      <div className="marquee-viewport" dir="ltr" lang="en">
        <div className="marquee-track">
          <div className="marquee-seg">
            <LogoRow suffix="x1" />
          </div>
          <div className="marquee-seg" aria-hidden>
            <LogoRow suffix="x2" />
          </div>
        </div>
      </div>
    </div>
  );
}
