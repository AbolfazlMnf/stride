export function money(minor: number, currency: string, compact = false) {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency", currency,
    ...(compact ? { trailingZeroDisplay: "stripIfInteger" } : {}),
  });
  return formatter.format(minor / 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2));
}

export const orderNumber = (id: string) => "#ST-" + id.slice(-8).toUpperCase();
export const orderDate = (date: Date) => new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(date);
