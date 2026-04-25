"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  DurationKey,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductPricing,
} from "@/lib/types";
import {
  DURATION_KEYS,
  DURATION_LABELS,
  PAYMENT_LABELS,
} from "@/lib/types";
import { formatDateTimeAr, formatPriceIQD, shortOrderId } from "@/lib/format";
import { buildAdminToCustomerWhatsAppLink } from "@/lib/whatsapp";
import { normalizeDurationFeatures } from "@/lib/product-utils";

type Tab = "orders" | "products";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "completed",
  "cancelled",
];

const STATUS_AR: Record<OrderStatus, string> = {
  pending: "معلق",
  processing: "قيد المعالجة",
  completed: "مكتمل",
  cancelled: "ملغى",
};

function emptyPricing(): ProductPricing {
  return {
    "1m": { price: 0, inStock: true },
    "3m": { price: 0, inStock: true },
    "6m": { price: 0, inStock: true },
    "1y": { price: 0, inStock: true },
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [orderFilter, setOrderFilter] = useState<OrderStatus | "all">("all");
  const [orderSearch, setOrderSearch] = useState("");

  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [formName, setFormName] = useState("");
  const [formImage, setFormImage] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formPricing, setFormPricing] = useState<ProductPricing>(emptyPricing());

  const loadOrders = useCallback(async () => {
    const res = await fetch("/api/admin/orders", { credentials: "include" });
    if (!res.ok) throw new Error("فشل تحميل الطلبات");
    const data = await res.json();
    setOrders(data.orders ?? []);
  }, []);

  const loadProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products", { credentials: "include" });
    if (!res.ok) throw new Error("فشل تحميل المنتجات");
    const data = await res.json();
    const list = (data.products ?? []) as Record<string, unknown>[];
    const parsed: Product[] = [];
    for (const row of list) {
      const pricing = row.pricing as ProductPricing | undefined;
      if (
        row.id &&
        row.name &&
        row.image_url &&
        pricing &&
        typeof pricing === "object"
      ) {
        const duration_features = normalizeDurationFeatures(
          row.duration_features,
        );
        parsed.push({
          id: String(row.id),
          name: String(row.name),
          image_url: String(row.image_url),
          pricing,
          ...(duration_features ? { duration_features } : {}),
        });
      }
    }
    setProducts(parsed);
  }, []);

  const refresh = useCallback(async () => {
    setErr(null);
    setLoading(true);
    try {
      await Promise.all([loadOrders(), loadProducts()]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "خطأ");
    } finally {
      setLoading(false);
    }
  }, [loadOrders, loadProducts]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setErr(null);
      setLoading(true);
      try {
        await Promise.all([loadOrders(), loadProducts()]);
      } catch (e) {
        if (!cancelled) {
          setErr(e instanceof Error ? e.message : "خطأ");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadOrders, loadProducts]);

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE", credentials: "include" });
    router.push("/admin/login");
    router.refresh();
  }

  async function updateOrderStatus(id: string, status: OrderStatus) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setErr("فشل تحديث حالة الطلب");
      return;
    }
    await loadOrders();
  }

  function openCreate() {
    setCreating(true);
    setEditing(null);
    setFormName("");
    setFormImage("");
    setFormPricing(emptyPricing());
  }

  function openEdit(p: Product) {
    setCreating(false);
    setEditing(p);
    setFormName(p.name);
    setFormImage(p.image_url);
    setFormPricing({ ...p.pricing });
  }

  async function saveProduct() {
    const body = {
      name: formName.trim(),
      image_url: formImage.trim(),
      pricing: formPricing,
    };
    if (!body.name || !body.image_url) {
      setErr("الاسم مطلوب، وصورة البرنامج (رفع ملف أو رابط في الخيار المتقدّم)");
      return;
    }
    const url = creating
      ? "/api/admin/products"
      : `/api/admin/products/${editing!.id}`;
    const res = await fetch(url, {
      method: creating ? "POST" : "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setErr(typeof d.error === "string" ? d.error : "فشل الحفظ");
      return;
    }
    setCreating(false);
    setEditing(null);
    await loadProducts();
  }

  async function deleteProduct(id: string) {
    if (!confirm("حذف هذا البرنامج؟")) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) {
      setErr("فشل الحذف");
      return;
    }
    setEditing(null);
    await loadProducts();
  }

  function setPrice(k: DurationKey, field: "price" | "inStock", v: number | boolean) {
    setFormPricing((prev) => ({
      ...prev,
      [k]: { ...prev[k], [field]: v },
    }));
  }

  async function uploadProductImage(file: File) {
    setErr(null);
    setImageUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; url?: string };
      if (!res.ok) {
        setErr(typeof data.error === "string" ? data.error : "فشل رفع الصورة");
        return;
      }
      if (typeof data.url === "string") setFormImage(data.url);
    } finally {
      setImageUploading(false);
    }
  }

  const orderStats = useMemo(() => {
    const acc: Record<OrderStatus, number> = {
      pending: 0,
      processing: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const o of orders) acc[o.status]++;
    return acc;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    let list = orders;
    if (orderFilter !== "all") {
      list = list.filter((o) => o.status === orderFilter);
    }
    const q = orderSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (o) =>
          o.product_name.toLowerCase().includes(q) ||
          o.whatsapp.includes(q) ||
          o.id.toLowerCase().includes(q) ||
          shortOrderId(o.id).toLowerCase().includes(q),
      );
    }
    return list;
  }, [orders, orderFilter, orderSearch]);

  return (
    <div className="min-h-screen bg-[#06080c] text-white">
      <header className="border-b border-white/10 glass-panel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <h1 className="text-lg font-bold sm:text-xl">لوحة التحكم — BETA.STORE</h1>
          <div className="flex gap-2">
            <Link
              href="/"
              className="rounded-full border border-white/20 px-3 py-2 text-sm hover:bg-white/10"
            >
              الموقع
            </Link>
            <button
              type="button"
              onClick={() => refresh()}
              className="rounded-full border border-[#00f2ff]/40 px-3 py-2 text-sm text-[#00f2ff] hover:bg-[#00f2ff]/10"
            >
              تحديث
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-full bg-red-600/80 px-3 py-2 text-sm hover:bg-red-600"
            >
              خروج
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex gap-2 border-b border-white/10 pb-2">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`rounded-t-lg px-4 py-2 text-sm font-medium ${
              tab === "orders"
                ? "bg-[#003366]/60 text-[#00f2ff]"
                : "text-white/60 hover:text-white"
            }`}
          >
            الطلبات
          </button>
          <button
            type="button"
            onClick={() => setTab("products")}
            className={`rounded-t-lg px-4 py-2 text-sm font-medium ${
              tab === "products"
                ? "bg-[#003366]/60 text-[#00f2ff]"
                : "text-white/60 hover:text-white"
            }`}
          >
            البرامج
          </button>
        </div>

        {err && (
          <p className="mb-4 rounded-lg bg-red-900/40 px-3 py-2 text-sm text-red-200">
            {err}
          </p>
        )}

        {loading ? (
          <p className="text-white/60">جاري التحميل…</p>
        ) : tab === "orders" ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  ["pending", "معلق", orderStats.pending],
                  ["processing", "قيد المعالجة", orderStats.processing],
                  ["completed", "مكتمل", orderStats.completed],
                  ["cancelled", "ملغى", orderStats.cancelled],
                ] as const
              ).map(([key, label, count]) => (
                <div
                  key={key}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center"
                >
                  <p className="text-2xl font-bold text-[#00f2ff]">{count}</p>
                  <p className="text-xs text-white/60">{label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setOrderFilter("all")}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    orderFilter === "all"
                      ? "bg-[#00f2ff]/20 text-[#00f2ff]"
                      : "border border-white/15 text-white/70 hover:bg-white/10"
                  }`}
                >
                  الكل ({orders.length})
                </button>
                {ORDER_STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setOrderFilter(s)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                      orderFilter === s
                        ? "bg-[#00f2ff]/20 text-[#00f2ff]"
                        : "border border-white/15 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {STATUS_AR[s]} ({orderStats[s]})
                  </button>
                ))}
              </div>
              <label className="block min-w-[200px] flex-1 text-sm sm:max-w-xs">
                <span className="sr-only">بحث في الطلبات</span>
                <input
                  type="search"
                  placeholder="بحث: برنامج، رقم، معرّف…"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35"
                />
              </label>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full min-w-[880px] text-right text-sm">
                <thead className="bg-white/5 text-white/80">
                  <tr>
                    <th className="p-3">المعرّف</th>
                    <th className="p-3">التاريخ</th>
                    <th className="p-3">البرنامج</th>
                    <th className="p-3">المدة</th>
                    <th className="p-3">واتساب العميل</th>
                    <th className="p-3">الدفع</th>
                    <th className="p-3">الحالة</th>
                    <th className="p-3">مراسلة</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-white/50">
                        لا طلبات بعد (اربط Supabase لعرض البيانات الحقيقية)
                      </td>
                    </tr>
                  ) : filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-white/50">
                        لا نتائج تطابق التصفية أو البحث
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((o) => (
                      <tr
                        key={o.id}
                        className="border-t border-white/10 hover:bg-white/[0.03]"
                      >
                        <td
                          className="p-3 font-mono text-xs text-[#00f2ff]/90"
                          title={o.id}
                          dir="ltr"
                        >
                          {shortOrderId(o.id)}
                        </td>
                        <td className="p-3 whitespace-nowrap text-xs text-white/70">
                          {formatDateTimeAr(o.created_at)}
                        </td>
                        <td className="p-3 font-medium">{o.product_name}</td>
                        <td className="p-3">
                          {DURATION_LABELS[o.duration]?.ar ?? o.duration}
                        </td>
                        <td className="p-3" dir="ltr">
                          {o.whatsapp}
                        </td>
                        <td className="p-3">
                          {PAYMENT_LABELS[o.payment_method as PaymentMethod]?.ar ??
                            o.payment_method}
                        </td>
                        <td className="p-3">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                o.id,
                                e.target.value as OrderStatus,
                              )
                            }
                            className="rounded-lg border border-white/20 bg-[#0a0c10] px-2 py-1 text-xs"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {STATUS_AR[s]}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3">
                          <a
                            href={buildAdminToCustomerWhatsAppLink(o)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex rounded-lg border border-[#25D366]/40 bg-[#25D366]/10 px-2 py-1 text-xs font-medium text-[#5ef29a] hover:bg-[#25D366]/20"
                          >
                            واتساب العميل
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <button
              type="button"
              onClick={openCreate}
              className="btn-glow rounded-full bg-gradient-to-r from-[#003366] to-[#0055aa] px-5 py-2.5 text-sm font-semibold"
            >
              + إضافة برنامج
            </button>

            <div className="grid gap-4 md:grid-cols-2">
              {products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openEdit(p)}
                  className={`rounded-xl border p-4 text-right transition hover:border-[#00f2ff]/40 ${
                    editing?.id === p.id
                      ? "border-[#00f2ff]/50 bg-[#003366]/30"
                      : "border-white/10 glass-panel"
                  }`}
                >
                  <div className="flex gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.image_url}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-lg object-contain"
                    />
                    <div>
                      <p className="font-semibold">{p.name}</p>
                      <p className="mt-1 text-xs text-white/50">
                        {DURATION_KEYS.map((k) => (
                          <span key={k} className="ml-2 inline-block">
                            {DURATION_LABELS[k].ar}:{" "}
                            {p.pricing[k].inStock
                              ? formatPriceIQD(p.pricing[k].price)
                              : "غير متوفر"}
                          </span>
                        ))}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {(creating || editing) && (
              <div className="rounded-2xl border border-[#00f2ff]/25 glass-panel p-5">
                <h2 className="mb-4 text-lg font-bold">
                  {creating ? "برنامج جديد" : "تعديل برنامج"}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    الاسم
                    <input
                      className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                    />
                  </label>
                  <div className="block text-sm sm:col-span-2">
                    <p className="font-medium text-white">صورة الأيقونة / الشعار</p>
                    <p className="mt-1 text-xs text-white/50">
                      ارفع صورة من جهازك (حتى ٢ ميغابايت). يُخزّن الملف في Supabase ويُولَّد
                      الرابط تلقائياً.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                        className="sr-only"
                        disabled={imageUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (f) void uploadProductImage(f);
                        }}
                      />
                      <button
                        type="button"
                        disabled={imageUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-xl border border-[#00f2ff]/40 bg-[#003366]/40 px-4 py-2.5 text-sm font-medium text-[#00f2ff] hover:bg-[#00f2ff]/10 disabled:opacity-50"
                      >
                        {imageUploading ? "جاري الرفع…" : "اختر صورة من الجهاز"}
                      </button>
                    </div>
                    {formImage ? (
                      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={formImage}
                          alt=""
                          className="h-20 w-20 shrink-0 rounded-lg border border-white/10 bg-black/30 object-contain"
                        />
                        <p
                          className="min-w-0 flex-1 break-all text-xs text-white/45"
                          dir="ltr"
                        >
                          {formImage}
                        </p>
                      </div>
                    ) : null}
                    <details className="mt-4 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
                      <summary className="cursor-pointer text-xs text-white/55">
                        خيار متقدّم: لصق رابط صورة يدوياً
                      </summary>
                      <input
                        className="mt-2 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
                        dir="ltr"
                        placeholder="https://…"
                        value={formImage}
                        onChange={(e) => setFormImage(e.target.value)}
                      />
                    </details>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {DURATION_KEYS.map((k) => (
                    <div
                      key={k}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                    >
                      <p className="mb-2 text-sm font-medium text-[#00f2ff]">
                        {DURATION_LABELS[k].ar}
                      </p>
                      <label className="flex items-center gap-2 text-xs text-white/70">
                        السعر (د.ع)
                        <input
                          type="number"
                          min={0}
                          className="w-full rounded border border-white/15 bg-[#0a0c10] px-2 py-1"
                          value={formPricing[k].price}
                          onChange={(e) =>
                            setPrice(k, "price", Number(e.target.value) || 0)
                          }
                        />
                      </label>
                      <label className="mt-2 flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={formPricing[k].inStock}
                          onChange={(e) =>
                            setPrice(k, "inStock", e.target.checked)
                          }
                          className="accent-[#00f2ff]"
                        />
                        متوفر
                      </label>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={saveProduct}
                    className="btn-glow rounded-full bg-gradient-to-r from-[#003366] to-[#00a8cc] px-6 py-2.5 text-sm font-semibold"
                  >
                    حفظ
                  </button>
                  {!creating && editing && (
                    <button
                      type="button"
                      onClick={() => deleteProduct(editing.id)}
                      className="rounded-full border border-red-500/50 px-5 py-2.5 text-sm text-red-300 hover:bg-red-900/30"
                    >
                      حذف
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setCreating(false);
                      setEditing(null);
                    }}
                    className="rounded-full border border-white/20 px-5 py-2.5 text-sm"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
