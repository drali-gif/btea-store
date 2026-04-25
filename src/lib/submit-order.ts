import { createAnonClient, createServiceClient } from "@/lib/supabase/admin";
import {
  isDurationKey,
  isPaymentMethod,
  isUuid,
  normalizeWhatsappDigits,
} from "@/lib/order-validation";
import { insertOrderViaPostgres } from "@/lib/orders-pg";
import { insertOrderViaRestHttps } from "@/lib/orders-rest-https";

export type SubmitOrderInput = {
  product_id: string;
  product_name: string;
  duration: string;
  whatsapp: string;
  payment_method: string;
};

/** رسالة أوضح عند فشل الشبكة (REST أو Postgres) */
function mapOrderDbError(message: string): string {
  const t = message.trim();
  if (t.startsWith("{")) {
    try {
      const j = JSON.parse(t) as {
        message?: string;
        error?: string;
        hint?: string;
      };
      const detail = [j.message, j.error, j.hint].filter(Boolean).join(" — ");
      if (detail) return detail;
    } catch {
      /* fall through */
    }
  }
  const m = message.toLowerCase();
  /** لا نستخدم includes("timeout") العام — يخفي أخطاء مثل statement timeout */
  const looksLikeTransport =
    m.includes("fetch failed") ||
    m.includes("econnrefused") ||
    m.includes("econnreset") ||
    m.includes("enotfound") ||
    m.includes("getaddrinfo") ||
    m.includes("etimedout") ||
    m.includes("eai_again") ||
    m.includes("rest_https_timeout") ||
    m.includes("socket hang up") ||
    m.includes("network is unreachable") ||
    m.includes("enetunreach") ||
    m.includes("ehostunreach");
  if (looksLikeTransport) {
    return (
      "تعذر الاتصال بقاعدة البيانات. تحقق من الإنترنت، ومن صحة DATABASE_URL أو رابط Supabase في .env.local."
    );
  }
  return message || "فشل حفظ الطلب";
}

function hasDirectPostgresUrl(): boolean {
  for (const key of ["DATABASE_URL", "DIRECT_URL", "ORDER_DATABASE_URL"] as const) {
    const u = process.env[key]?.trim();
    if (
      u &&
      (u.startsWith("postgres://") || u.startsWith("postgresql://"))
    ) {
      return true;
    }
  }
  return false;
}

/** منطق مشترك: مسار API و Server Action */
export async function submitOrderCore(
  input: SubmitOrderInput,
): Promise<
  { ok: true; id: string } | { ok: false; error: string; status: number }
> {
  const product_id = input.product_id ?? "";
  const product_name = input.product_name?.trim() ?? "";
  const duration = input.duration ?? "";
  const whatsappRaw = input.whatsapp ?? "";
  const payment_method = input.payment_method ?? "";

  if (!product_name || !isDurationKey(duration)) {
    return { ok: false, error: "بيانات غير كاملة", status: 400 };
  }

  const whatsapp = normalizeWhatsappDigits(whatsappRaw);
  if (!whatsapp) {
    return {
      ok: false,
      error: "رقم واتساب غير صالح (10–15 رقماً)",
      status: 400,
    };
  }

  if (!isPaymentMethod(payment_method)) {
    return { ok: false, error: "طريقة دفع غير صالحة", status: 400 };
  }

  const insert = {
    product_id: product_id && isUuid(product_id) ? product_id : null,
    product_name,
    duration,
    whatsapp,
    payment_method,
    status: "pending" as const,
  };

  /** 1) PostgREST على 443 (غالباً يعمل حتى لو حُجبت منافذ Postgres)  2) Postgres  3) supabase-js */
  const rest = await insertOrderViaRestHttps(insert);
  if (rest.ok) return { ok: true, id: rest.id };

  let pgErr: string | undefined;
  if (hasDirectPostgresUrl()) {
    const pg = await insertOrderViaPostgres(insert);
    if (pg.ok) return { ok: true, id: pg.id };
    pgErr = pg.error;
  }

  if (process.env.NODE_ENV === "development") {
    console.error("[submitOrderCore] failed paths", {
      rest: rest.error,
      pg: pgErr,
    });
  }

  const anon = createAnonClient();
  const service = createServiceClient();
  const client = anon ?? service;

  if (!client) {
    if (rest.error === "missing_supabase_url_or_service_role") {
      return { ok: true, id: "local-" + Date.now() };
    }
    return {
      ok: false,
      error: mapOrderDbError(rest.error || "missing_supabase_client"),
      status: 500,
    };
  }

  const { data, error } = await client
    .from("orders")
    .insert(insert)
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      error: mapOrderDbError(
        [error.message, rest.error, pgErr].filter(Boolean).join(" | "),
      ),
      status: 500,
    };
  }

  return { ok: true, id: String(data?.id ?? "") };
}
