export function formatPriceIQD(n: number): string {
  return `${new Intl.NumberFormat("ar-IQ").format(n)} د.ع`;
}

export function formatDateTimeAr(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-IQ", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}

export function shortOrderId(id: string): string {
  if (id.startsWith("local-")) return id;
  return id.replace(/-/g, "").slice(0, 8);
}
