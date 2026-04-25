import * as dns from "node:dns";
import * as https from "node:https";
import { URL } from "node:url";

function lookupIpv4(
  hostname: string,
  _opts: object,
  cb: (err: NodeJS.ErrnoException | null, address: string, family?: number) => void,
) {
  dns.lookup(hostname, { family: 4 }, cb);
}

function parseInsertedRow(raw: string): { id?: string } | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed[0] ?? null;
    if (parsed && typeof parsed === "object" && "id" in parsed) {
      return parsed as { id?: string };
    }
  } catch {
    return null;
  }
  return null;
}

type OrderInsert = {
  product_id: string | null;
  product_name: string;
  duration: string;
  whatsapp: string;
  payment_method: string;
  status: string;
};

function insertOnce(
  row: OrderInsert,
  base: string,
  key: string,
  lookup?: typeof lookupIpv4,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const target = new URL(`${base}/rest/v1/orders`);
  const body = JSON.stringify(row);

  return new Promise((resolve) => {
    const req = https.request(
      {
        method: "POST",
        hostname: target.hostname,
        port: target.port || 443,
        path: `${target.pathname}${target.search}`,
        rejectUnauthorized: false,
        ...(lookup ? { lookup } : {}),
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Prefer: "return=representation",
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Length": Buffer.byteLength(body, "utf8"),
        },
        timeout: 22_000,
      },
      (res) => {
        let raw = "";
        res.on("data", (c) => {
          raw += c;
        });
        res.on("end", () => {
          const code = res.statusCode ?? 0;
          if (code >= 200 && code < 300) {
            const parsedRow = parseInsertedRow(raw);
            const id = parsedRow?.id;
            if (id) {
              resolve({ ok: true, id: String(id) });
              return;
            }
            resolve({ ok: false, error: raw || "empty_rest_body" });
            return;
          }
          resolve({
            ok: false,
            error: raw || `rest_http_${code}`,
          });
        });
      },
    );

    req.on("error", (e) => {
      resolve({ ok: false, error: e.message });
    });
    req.on("timeout", () => {
      req.destroy();
      resolve({ ok: false, error: "rest_https_timeout" });
    });

    req.write(body);
    req.end();
  });
}

/**
 * إدراج عبر PostgREST باستخدام `https.request` (بدون `fetch`).
 * يجرّب DNS الافتراضي أولاً، ثم IPv4-only عند أخطاء DNS الشائعة.
 */
export async function insertOrderViaRestHttps(
  row: OrderInsert,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!base || !key) {
    return { ok: false, error: "missing_supabase_url_or_service_role" };
  }
  if (/xxxx\.supabase\.co/i.test(base) || /\/xxxx\./i.test(base)) {
    return {
      ok: false,
      error:
        "NEXT_PUBLIC_SUPABASE_URL ما زال نموذجاً (xxxx). ضع مرجع مشروعك الحقيقي من Supabase → Settings → API.",
    };
  }

  let last = await insertOnce(row, base, key, undefined);
  if (last.ok) return last;

  const dnsLike =
    /getaddrinfo|ENOTFOUND|EAI_AGAIN|no address associated with hostname/i.test(
      last.error,
    );
  if (dnsLike) {
    last = await insertOnce(row, base, key, lookupIpv4);
    if (last.ok) return last;
  }

  return last;
}
