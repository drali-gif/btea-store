"use client";

export function SuccessDialog({
  orderId,
  whatsappUrl,
  onContinue,
}: {
  orderId: string;
  whatsappUrl: string;
  onContinue: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-title"
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#00f2ff]/30 bg-[#0c1018]/95 p-8 text-center shadow-[0_0_48px_rgba(0,242,255,0.2)]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#003366]/80 text-2xl text-[#00f2ff]">
          ✓
        </div>
        <h3
          id="success-title"
          className="text-lg font-bold text-white sm:text-xl"
        >
          تم تسجيل طلبك
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-white/75">
          رقم الطلب للمرجعية — احفظه أو أرسله عبر الواتساب مع رسالة جاهزة
          للمتجر.
        </p>
        <p
          className="mt-3 rounded-xl border border-[#00f2ff]/25 bg-[#003366]/40 px-3 py-2 font-mono text-sm text-[#00f2ff] sm:text-base"
          dir="ltr"
        >
          {orderId}
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-glow mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(37,211,102,0.35)]"
        >
          <span className="text-lg" aria-hidden>
            ✉
          </span>
          فتح واتساب برسالة جاهمة
        </a>
        <button
          type="button"
          onClick={onContinue}
          className="mt-3 w-full rounded-full border border-white/20 py-3 text-sm font-medium text-white/90 hover:bg-white/10"
        >
          متابعة التصفّح
        </button>
      </div>
    </div>
  );
}
