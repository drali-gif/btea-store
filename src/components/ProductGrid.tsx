"use client";

import type { Product } from "@/lib/types";

export function ProductGrid({
  products,
  onSelect,
}: {
  products: Product[];
  onSelect: (p: Product) => void;
}) {
  if (products.length === 0) {
    return (
      <p className="py-16 text-center text-white/60">
        لا توجد برامج معروضة حالياً.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <article
          key={p.id}
          className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-white/[0.04] shadow-[0_0_0_1px_rgba(0,242,255,0.06),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition hover:border-[#00f2ff]/40 hover:shadow-[0_0_28px_rgba(0,242,255,0.12)]"
        >
          <div className="relative flex min-h-[11rem] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0d1f33]/80 via-[#081018]/60 to-transparent px-6 py-8">
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background:
                  "radial-gradient(ellipse 80% 60% at 50% 30%, rgba(0,242,255,0.14), transparent 65%)",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.image_url}
              alt={p.name}
              className="logo-glow relative z-[1] max-h-28 w-auto max-w-[78%] object-contain drop-shadow-[0_0_20px_rgba(0,242,255,0.25)] transition duration-300 group-hover:scale-[1.06]"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="flex flex-1 flex-col gap-3 border-t border-white/10 p-4 pt-5">
            <h3 className="text-center text-lg font-semibold leading-snug text-white">
              {p.name}
            </h3>
            <p className="text-center text-xs text-white/45">
              الأسعار والمدد داخل البطاقة بعد الضغط
            </p>
            <button
              type="button"
              onClick={() => onSelect(p)}
              className="btn-glow mt-auto w-full rounded-full bg-gradient-to-r from-[#003366] to-[#0055aa] py-2.5 text-sm font-medium text-white"
            >
              عرض التفاصيل والأسعار
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
