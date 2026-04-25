import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 glass-panel">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 sm:py-4">
        <Link href="/" className="min-w-0" aria-label="الرئيسية">
          <BrandLogo />
        </Link>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href="#order-status"
            className="btn-glow rounded-full border border-[#00f2ff]/35 bg-[#003366]/40 px-3 py-2 text-xs font-medium text-[#b8e8ff] transition hover:border-[#00f2ff]/60 hover:text-white sm:px-4 sm:text-sm"
          >
            حالة الطلبات
          </a>
          <a
            href="#store-contact"
            className="btn-glow rounded-full border border-white/20 bg-white/[0.06] px-3 py-2 text-xs font-medium text-white/85 transition hover:border-[#00f2ff]/45 hover:text-white sm:px-4 sm:text-sm"
          >
            تواصل معنا
          </a>
        </div>
      </div>
    </header>
  );
}
