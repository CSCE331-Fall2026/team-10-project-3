export function decimalMoneyToCents(
  value: string | number,
): number {
  const normalized = String(value).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error(
      `Invalid non-negative monetary value: ${normalized}`,
    );
  }

  const [wholePart, decimalPart = ""] =
    normalized.split(".");

  const paddedDecimalPart = decimalPart.padEnd(
    2,
    "0",
  );

  const wholeCents =
    Number.parseInt(wholePart, 10) * 100;

  const fractionalCents = Number.parseInt(
    paddedDecimalPart,
    10,
  );

  return wholeCents + fractionalCents;
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}