"use client";

import { useCallback, useEffect, useState } from "react";
import type { DurationKey, PaymentMethod, Product } from "@/lib/types";
import { DURATION_KEYS, DURATION_LABELS, PAYMENT_LABELS } from "@/lib/types";
import { formatPriceIQD } from "@/lib/format";
import { getDurationFeatures, durationLabelAr } from "@/lib/subscription-copy";
import {
  buildOrderSubmittedWhatsAppLink,
  buildWhatsAppLink,
  displayStorePhoneLocal,
} from "@/lib/whatsapp";
import { submitOrderFromBrowser } from "@/lib/submit-order-client";

const PAYMENT_ORDER: PaymentMethod[] = [
  "zain_cash",
  "fib",
  "master_al_rafidain",
];

export function ProductDetailModal({
  product,
  onClose,
  onSubmitted,
}: {
  product: Product;
  onClose: () => void;
  onSubmitted: (data: { orderId: string; whatsappUrl: string }) => void;
}) {
  const [duration, setDuration] = useState<DurationKey>(() => {
    const first =
      DURATION_KEYS.find((k) => product.pricing[k].inStock) ?? "1m";
    return first;
  });
  const [whatsapp, setWhatsapp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prev;
    };
  }, [handleKey]);

  const priceInfo = product.pricing[duration];
  const currentPrice = priceInfo?.price ?? 0;
  const inStock = priceInfo?.inStock ?? false;
  const bullets = getDurationFeatures(product, duration);
  const waLink = buildWhatsAppLink(
    product.name,
    durationLabelAr(duration),
  );

  async function submitLead() {
    const p = product;
    setError(null);
    setLoading(true);
    try {
      /**
       * 1) إدراج من المتصفح مباشرة إلى Supabase — يتجاوز فشل اتصال Node بالسيرفر.
       * 2) احتياطي: POST إلى /api/orders على نفس المنشأ.
       */
      let orderId: string | null = null;

      const fromBrowser = await submitOrderFromBrowser({
        product_id: p.id,
        product_name: p.name,
        duration,
        whatsapp,
        payment_method: "zain_cash",
      });

      if (fromBrowser.success) {
        orderId = fromBrowser.id;
      } else {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            product_id: p.id,
            product_name: p.name,
            duration,
            whatsapp,
            payment_method: "zain_cash",
          }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          error?: string;
          id?: string;
        };
        if (!res.ok || !payload.id) {
          setError(
            typeof payload.error === "string"
              ? payload.error
              : fromBrowser.error ||
                  "تعذر حفظ الطلب. تحقق من المفاتيح العامة في .env.local والاتصال.",
          );
          return;
        }
        orderId = payload.id;
      }

      const whatsappUrl = buildOrderSubmittedWhatsAppLink({
        orderId,
        productName: p.name,
        durationLabelAr: durationLabelAr(duration),
        customerContact: whatsapp.trim(),
      });
      onSubmitted({ orderId, whatsappUrl });
      onClose();
    } catch {
      setError(
        "تعذر إرسال الطلب. تحقق من الاتصال ثم أعد المحاولة.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-label="إغلاق"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[#00f2ff]/20 bg-[#0a0c10]/95 p-5 shadow-[0_0_40px_rgba(0,242,255,0.12)] sm:rounded-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute left-3 top-3 rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
          aria-label="إغلاق"
        >
          ✕
        </button>

        <div className="flex flex-col items-center gap-3 border-b border-white/10 pb-4 pt-2">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image_url}
              alt=""
              className="h-full w-full object-contain"
            />
          </div>
          <h2 id="modal-title" className="text-center text-xl font-bold text-white">
            {product.name}{" "}
            <span className="text-[#00f2ff]/90">2026</span>
          </h2>
        </div>

        <div className="mt-5 space-y-6">
          <p className="text-center text-sm text-white/70">
            اختر مدة الاشتراك لعرض التفاصيل والسعر
          </p>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {DURATION_KEYS.map((k) => {
              const pr = product.pricing[k];
              const active = duration === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDuration(k)}
                  className={`relative rounded-xl border px-2 py-3 text-center text-sm transition ${
                    active
                      ? "border-[#00f2ff] bg-[#003366]/50 shadow-[0_0_16px_rgba(0,242,255,0.25)]"
                      : "border-white/15 bg-white/5 hover:border-[#00f2ff]/40"
                  }`}
                >
                  <span className="block font-medium text-white">
                    {DURATION_LABELS[k].ar}
                  </span>
                  {!pr.inStock && (
                    <span className="mt-1 inline-block rounded bg-red-600/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      نفذت الكمية
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <section className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <h3 className="text-sm font-semibold text-[#00f2ff]">
              تفاصيل الاشتراك — {durationLabelAr(duration)}
            </h3>
            <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-relaxed text-white/85">
              {bullets.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>

          <div className="rounded-xl border border-[#00f2ff]/25 bg-[#003366]/30 px-4 py-3 text-center">
            <p className="text-xs text-white/60">السعر لهذه المدة</p>
            <p className="text-2xl font-bold text-[#00f2ff]">
              {inStock ? formatPriceIQD(currentPrice) : "—"}
            </p>
            {!inStock && (
              <p className="mt-1 text-sm text-red-400">
                غير متوفر حالياً — اختر مدة أخرى أو راسلنا على الواتساب
              </p>
            )}
          </div>

          <section>
            <h3 className="text-sm font-semibold text-white">
              يتوفر لدينا طرق الدفع التالية
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-white/80">
              {PAYMENT_ORDER.map((m) => (
                <li
                  key={m}
                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00f2ff]" />
                  {PAYMENT_LABELS[m].ar}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-white/50">
              يمكن التوافق على طريقة الدفع المناسبة عند التواصل عبر الواتساب.
            </p>
          </section>

          <section className="space-y-3 rounded-xl border border-[#00f2ff]/20 bg-[#003366]/20 p-4">
            <h3 className="text-center text-sm font-semibold text-white">
              أرسل الطلب من الموقع
            </h3>
            <p className="text-center text-xs text-white/60">
              بعد الإرسال سيظهر رقم طلبك وزر لفتح الواتساب برسالة جاهمة للمتجر.
            </p>
            <p className="rounded-lg border border-dashed border-white/15 bg-white/[0.03] px-3 py-2 text-center text-xs text-[#00f2ff]/90">
              المدة المختارة:{" "}
              <strong>{durationLabelAr(duration)}</strong> — {product.name}
            </p>
            <label className="block text-sm text-white/80">
              رقم الواتساب أو الجوال
              <input
                type="tel"
                dir="ltr"
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-left text-white outline-none focus:border-[#00f2ff]/50 focus:ring-2 focus:ring-[#00f2ff]/30"
                placeholder="مثال: 077xxxxxxxx"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
              />
            </label>
            {error && (
              <p className="text-center text-sm text-red-400">{error}</p>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={submitLead}
              className="btn-glow w-full rounded-full bg-gradient-to-r from-[#003366] to-[#00a8cc] py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading
                ? "جاري الإرسال…"
                : "إرسال الطلب ثم فتح الواتساب"}
            </button>
          </section>

          <div className="relative py-2 text-center">
            <span className="relative z-[1] bg-[#0a0c10] px-3 text-xs text-white/45">
              أو
            </span>
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />
          </div>

          <section className="rounded-xl border border-[#00f2ff]/20 bg-[#003366]/25 p-4">
            <h3 className="text-center text-sm font-semibold text-white">
              تواصل مباشرة عبر واتساب المتجر
            </h3>
            <p className="mt-1 text-center text-xs text-white/55" dir="ltr">
              {displayStorePhoneLocal()}
            </p>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glow mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(37,211,102,0.35)]"
            >
              <span className="text-lg" aria-hidden>
                ✉
              </span>
              فتح واتساب — استفسار عام
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
