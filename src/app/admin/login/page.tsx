"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "فشل الدخول");
        return;
      }
      router.push("/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#06080c] px-4">
      <Link href="/" className="mb-8">
        <BrandLogo />
      </Link>
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl border border-[#00f2ff]/20 glass-panel p-8"
      >
        <h1 className="mb-6 text-center text-xl font-bold text-white">
          دخول الإدارة
        </h1>
        <label className="block text-sm text-white/80">
          كلمة المرور
          <input
            type="password"
            autoComplete="current-password"
            className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-[#00f2ff]/50"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <p className="mt-3 text-center text-sm text-red-400">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-glow mt-6 w-full rounded-full bg-gradient-to-r from-[#003366] to-[#00a8cc] py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? "…" : "دخول"}
        </button>
        <p className="mt-4 text-center text-xs text-white/45">
          عيّن ADMIN_SECRET و ADMIN_PASSWORD في ملف البيئة
        </p>
      </form>
    </div>
  );
}
