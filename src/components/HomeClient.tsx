"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandMarquee } from "./BrandMarquee";
import { SiteHeader } from "./SiteHeader";
import { ProductGrid } from "./ProductGrid";
import { ProductDetailModal } from "./ProductDetailModal";
import { SuccessDialog } from "./SuccessDialog";
import {
  STORE_INSTAGRAM_HANDLE,
  STORE_INSTAGRAM_URL,
  storeWhatsAppContactUrl,
} from "@/lib/store-contact";
import { displayStorePhoneLocal } from "@/lib/whatsapp";
import type { Product } from "@/lib/types";

export function HomeClient({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const [products] = useState<Product[]>(initialProducts);
  const [selected, setSelected] = useState<Product | null>(null);
  const [success, setSuccess] = useState(false);
  const [successData, setSuccessData] = useState<{
    orderId: string;
    whatsappUrl: string;
  } | null>(null);

  return (
    <div className="flex min-h-screen flex-col">
      <section className="relative">
        <BrandMarquee />
        <SiteHeader />
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6 sm:pt-14">
          <h1 className="text-center text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl">
            ابدأ اشتراكك الرقمي
            <span className="block bg-gradient-to-l from-[#00f2ff] to-white bg-clip-text text-transparent">
              BETA.STORE — 2026
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-center text-sm text-white/65 sm:text-base">
            اشتراكات موثوقة لأشهر المنصّات، بواجهة سريعة ودعم مباشر عبر
            الواتساب.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 sm:px-6">
        <ProductGrid products={products} onSelect={setSelected} />

        <section
          id="order-status"
          className="mt-16 scroll-mt-28 rounded-2xl border border-white/10 glass-panel p-6 text-center sm:scroll-mt-32"
        >
          <h2 className="text-lg font-semibold text-white">حالة الطلبات</h2>
          <p className="mt-2 text-sm text-white/65">
            لمتابعة طلبك بعد الإرسال، راسلنا على الواتساب مع ذكر اسم البرنامج
            والمدة. نستجيب خلال ساعات العمل.
          </p>
        </section>
      </main>

      <footer
        id="store-contact"
        className="mt-auto scroll-mt-28 border-t border-white/10 bg-black/20 sm:scroll-mt-32"
      >
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-white">BETA.STORE</p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/60">
                متجر اشتراكات رقمية — منصّات احترافية بدعم مباشر عبر الواتساب.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:items-end">
              <p className="text-xs font-medium tracking-wide text-white/45">
                تواصل معنا
              </p>
              <a
                href={STORE_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-sm text-white/80 transition hover:text-[#00f2ff]"
              >
                <span
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 transition group-hover:border-[#00f2ff]/40"
                  aria-hidden
                >
                  <svg
                    className="h-[1.125rem] w-[1.125rem]"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 7.2A4.8 4.8 0 1 0 16.8 12 4.805 4.805 0 0 0 12 7.2Zm0 7.92A3.12 3.12 0 1 1 15.12 12 3.124 3.124 0 0 1 12 15.12ZM16.44 5.76a1.08 1.08 0 1 1-1.08 1.08 1.082 1.082 0 0 1 1.08-1.08Zm3.12 1.08c0-1.8-.48-3.24-1.44-4.2-.96-.96-2.4-1.44-4.2-1.44H9.96c-1.8 0-3.24.48-4.2 1.44C4.8 3.6 4.32 5.04 4.32 6.84v10.32c0 1.8.48 3.24 1.44 4.2.96.96 2.4 1.44 4.2 1.44h10.32c1.8 0 3.24-.48 4.2-1.44.96-.96 1.44-2.4 1.44-4.2V6.84Zm-2.64 10.68a3.12 3.12 0 0 1-3.12 3.12H9.96a3.12 3.12 0 0 1-3.12-3.12V9.96a3.12 3.12 0 0 1 3.12-3.12h4.32a3.12 3.12 0 0 1 3.12 3.12v7.56Z" />
                  </svg>
                </span>
                <span dir="ltr">@{STORE_INSTAGRAM_HANDLE}</span>
                <span className="text-white/40">— إنستغرام</span>
              </a>
              <a
                href={storeWhatsAppContactUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-sm text-white/80 transition hover:text-[#00f2ff]"
              >
                <span
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 transition group-hover:border-[#00f2ff]/40"
                  aria-hidden
                >
                  <svg
                    className="h-[1.125rem] w-[1.125rem]"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.123 1.034 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                  </svg>
                </span>
                <span dir="ltr">{displayStorePhoneLocal()}</span>
                <span className="text-white/40">— واتساب</span>
              </a>
            </div>
          </div>
          <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-white/45">
            © {new Date().getFullYear()} BETA.STORE — جميع الحقوق محفوظة
            <span className="mx-2 text-white/25">·</span>
            <Link
              href="/admin/login"
              className="text-white/35 hover:text-white/55"
            >
              إدارة
            </Link>
          </div>
        </div>
      </footer>

      {selected && (
        <ProductDetailModal
          product={selected}
          onClose={() => setSelected(null)}
          onSubmitted={(data) => {
            setSuccessData(data);
            setSuccess(true);
          }}
        />
      )}
      {success && successData && (
        <SuccessDialog
          orderId={successData.orderId}
          whatsappUrl={successData.whatsappUrl}
          onContinue={() => {
            setSuccess(false);
            setSuccessData(null);
          }}
        />
      )}
    </div>
  );
}
