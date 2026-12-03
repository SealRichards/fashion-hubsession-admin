const CURRENCY_SYMBOLS: Record<string, string> = {
  NGN: "₦",
  USD: "$",
  GBP: "£",
  EUR: "€",
};

export const formatCurrency = (
  amount: number | string | undefined | null,
  currency = "NGN",
): string => {
  const num = Number(amount ?? 0);
  const code = currency.toUpperCase();
  const symbol = CURRENCY_SYMBOLS[code] ?? `${code} `;
  return `${symbol}${num.toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDate = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "—";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

export const formatDateTime = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "—";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const formatShortId = (id?: string): string => {
  if (!id) return "—";
  return `#${id.slice(-8).toUpperCase()}`;
};

export const getStockLevel = (
  quantity: number,
): { label: "High" | "Medium" | "Low" | "Out"; percentage: number; tone: string } => {
  if (quantity <= 0) {
    return { label: "Out", percentage: 0, tone: "bg-red-500" };
  }
  if (quantity <= 10) {
    return {
      label: "Low",
      percentage: Math.min(100, Math.max(12, quantity * 4)),
      tone: "bg-rose-500",
    };
  }
  if (quantity <= 30) {
    return {
      label: "Medium",
      percentage: Math.min(100, quantity * 2),
      tone: "bg-amber-500",
    };
  }
  return {
    label: "High",
    percentage: Math.min(100, Math.max(60, Math.round((quantity / 120) * 100))),
    tone: "bg-emerald-500",
  };
};

