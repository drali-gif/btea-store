import { Client } from "pg";

function isPostgresUrl(s: string): boolean {
  return s.startsWith("postgres://") || s.startsWith("postgresql://");
}

/** لا نُلحق sslmode=require تلقائياً — في إصدارات pg الحديثة يُعامل كـ verify-full وقد يسبب «self-signed certificate» مع موصّل Supabase. */
function withSslMode(conn: string): string {
  return conn;
}

function isSupabaseHost(conn: string): boolean {
  try {
    const u = new URL(conn.replace(/^postgresql:/i, "https:"));
    return /supabase\.com$/i.test(u.hostname);
  } catch {
    return /supabase\.com/i.test(conn);
  }
}

/**
 * ترتيب المحاولة: رابط مخصص → اتصال مباشر/جلسة (غالباً 5432) → موصّل المعاملات (6543).
 * بعض الشبكات ترفض منفذ الموصّل بينما 5432 يعمل، أو العكس.
 */
function candidateConnectionStrings(): string[] {
  const raw = [
    process.env.ORDER_DATABASE_URL?.trim(),
    process.env.DIRECT_URL?.trim(),
    process.env.DATABASE_URL?.trim(),
  ].filter((s): s is string => !!s && isPostgresUrl(s));

  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of raw) {
    const n = withSslMode(c);
    if (!seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  }
  return out;
}

export type OrderInsertRow = {
  product_id: string | null;
  product_name: string;
  duration: string;
  whatsapp: string;
  payment_method: string;
  status: string;
};

/**
 * إدراج طلب عبر Postgres (يتجاوز REST/fetch). يجرّب عدة روابط من البيئة إن وُجدت.
 */
export async function insertOrderViaPostgres(
  row: OrderInsertRow,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const urls = candidateConnectionStrings();
  if (urls.length === 0) return { ok: false, error: "no_postgres_url" };

  let lastError = "no_postgres_url";

  for (const connectionString of urls) {
    const client = new Client({
      connectionString,
      connectionTimeoutMillis: 18_000,
      /** موصّل Supabase / Cloudflare — تجنب فشل سلسلة الشهادات على بعض أجهزة macOS */
      ...(isSupabaseHost(connectionString)
        ? { ssl: { rejectUnauthorized: false } }
        : {}),
    });

    try {
      await client.connect();
      const r = await client.query<{ id: string }>(
        `insert into public.orders (product_id, product_name, duration, whatsapp, payment_method, status)
         values ($1::uuid, $2, $3, $4, $5, $6)
         returning id::text as id`,
        [
          row.product_id,
          row.product_name,
          row.duration,
          row.whatsapp,
          row.payment_method,
          row.status,
        ],
      );
      const id = r.rows[0]?.id;
      if (!id) {
        lastError = "no_id_returned";
        continue;
      }
      return { ok: true, id };
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    } finally {
      await client.end().catch(() => {});
    }
  }

  return { ok: false, error: lastError };
}
