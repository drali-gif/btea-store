import { NextResponse } from "next/server";
import { createAdminCookieValue, isAdminConfigured } from "@/lib/admin-auth";

const COOKIE = "beta_admin";
const MAX_AGE = 60 * 60 * 24 * 7;

export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "لم يتم ضبط ADMIN_SECRET و ADMIN_PASSWORD في المتغيرات البيئية",
      },
      { status: 503 },
    );
  }
  let body: { password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const password = body.password ?? "";
  if (password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "كلمة المرور غير صحيحة" }, { status: 401 });
  }
  let token: string;
  try {
    token = createAdminCookieValue();
  } catch {
    return NextResponse.json({ error: "خطأ في الإعداد" }, { status: 500 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
