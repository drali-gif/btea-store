#!/usr/bin/env node
/**
 * تحقق من تطابق مشروع Supabase في .env.local (بدون طباعة المفاتيح كاملة).
 * التشغيل: node scripts/verify-supabase-env.mjs
 */

import * as fs from "node:fs";
import * as path from "node:path";
import * as https from "node:https";

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  const text = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function jwtPayload(jwt) {
  if (!jwt || typeof jwt !== "string" || jwt.split(".").length < 2) return null;
  try {
    const b64 = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = Buffer.from(b64, "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function refFromSupabaseUrl(url) {
  try {
    const h = new URL(url.trim()).hostname;
    const sub = h.replace(/\.supabase\.co$/i, "");
    if (!sub || sub.includes(".")) return null;
    return sub;
  } catch {
    return null;
  }
}

function probeRest(baseUrl, anonKey) {
  return new Promise((resolve) => {
    const u = new URL(`${baseUrl.replace(/\/$/, "")}/rest/v1/products?select=id&limit=1`);
    const req = https.request(
      {
        method: "GET",
        hostname: u.hostname,
        path: u.pathname + u.search,
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
        timeout: 12_000,
      },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () =>
          resolve({
            status: res.statusCode,
            ok: (res.statusCode ?? 0) >= 200 && (res.statusCode ?? 0) < 300,
            bodyPreview: body.slice(0, 120),
          }),
        );
      },
    );
    req.on("error", (e) => resolve({ error: e.message }));
    req.on("timeout", () => {
      req.destroy();
      resolve({ error: "timeout" });
    });
    req.end();
  });
}

const root = process.cwd();
const local = parseEnvFile(path.join(root, ".env.local"));
const env = { ...parseEnvFile(path.join(root, ".env")), ...local };

const url = env.NEXT_PUBLIC_SUPABASE_URL || "";
if (/xxxx\.supabase\.co/i.test(url)) {
  console.error(
    "\n⚠️  NEXT_PUBLIC_SUPABASE_URL يحتوي على «xxxx» — استبدله بمرجع مشروعك (مثل abcdefghijklmnop).",
  );
}
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const svc = env.SUPABASE_SERVICE_ROLE_KEY || "";
const refUrl = refFromSupabaseUrl(url);

const pa = jwtPayload(anon);
const ps = jwtPayload(svc);

console.log("— ملخص التحقق (.env.local يطغى على .env) —\n");

console.log("NEXT_PUBLIC_SUPABASE_URL:", url ? `${refUrl}.supabase.co` : "(فارغ)");
console.log("طول مفتاح anon:", anon.length, "| طول service_role:", svc.length);

if (pa) {
  console.log("JWT anon — ref:", pa.ref, "| role:", pa.role);
} else {
  console.log("JWT anon: تعذر فكّه (مفتاح غير صالح أو ناقص)");
}

if (ps) {
  console.log("JWT service — ref:", ps.ref, "| role:", ps.role);
} else {
  console.log("JWT service: تعذر فكّه");
}

const urlTrim = url.trim().replace(/\/$/, "");
const okUrl =
  !!refUrl &&
  refUrl.length >= 10 &&
  refUrl !== "xxxx" &&
  /^https:\/\/[a-z0-9]+\.supabase\.co$/i.test(urlTrim);
console.log("\nشكل الرابط صالح:", okUrl);

const matchAnon = refUrl && pa?.ref === refUrl;
const matchSvc = refUrl && ps?.ref === refUrl;
console.log("تطابق ref الرابط مع JWT anon:", matchAnon);
console.log("تطابق ref الرابط مع JWT service:", matchSvc);

const db = env.DATABASE_URL || "";
const dbUserOk =
  refUrl &&
  db.includes(`postgres.${refUrl}`) &&
  (db.includes("pooler.supabase.com") || db.includes("supabase.co"));
console.log("DATABASE_URL يبدو لمشروع نفس ref:", dbUserOk);

if (url && anon) {
  console.log("\n— اختبار شبكة (GET منتجات من PostgREST) —");
  const r = await probeRest(url, anon);
  if (r.error) console.log("النتيجة:", r.error);
  else console.log("HTTP:", r.status, "| نجاح:", r.ok, r.ok ? "" : "| " + r.bodyPreview);
}

console.log(
  "\nإن كان ref غير متطابق: انسخ Project URL و anon و service من لوحة Supabase → Settings → API مرة أخرى.",
);
console.log(
  "إن فشل اختبار الشبكة من هذا السكربت: المشكلة خارج الكود (جدار ناري، DNS، مشروع متوقف، مفتاح منتهي).",
);

const allGood =
  okUrl &&
  matchAnon &&
  matchSvc &&
  anon.length > 100 &&
  svc.length > 100;
process.exit(allGood ? 0 : 1);
