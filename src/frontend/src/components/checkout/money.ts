export function decimalMoneyToCents(
  value: string | number,
): number {
  const numericValue =
    typeof value === "number"
      ? value
      : Number(value);

  if (
    !Number.isFinite(numericValue) ||
    numericValue < 0
  ) {
    throw new Error(
      `Invalid non-negative monetary value: ${value}`,
    );
  }

  /*
   * The backend may return calculated prices with more than
   * two decimal places, such as 9.20125. Checkout displays
   * currency to the nearest cent.
   */
  return Math.round(
    (numericValue + Number.EPSILON) * 100,
  );
}

const currencyFormatter =
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });

export function formatMoney(
  cents: number,
): string {
  if (!Number.isFinite(cents)) {
    return currencyFormatter.format(0);
  }

  return currencyFormatter.format(
    cents / 100,
  );
}