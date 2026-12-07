import type {
    CheckoutOrder,
} from "./checkoutTypes";

interface OrderSummaryPanelProps {
    order: CheckoutOrder;
    error: string | null;

    disabled: boolean;
    placingOrder: boolean;

    onPlaceOrder: () => void;
}

const currencyFormatter =
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    });

/**
 * Formats an amount in cents for the order summary.
 *
 * @param cents - The amount in cents.
 * @returns The amount formatted in US dollars.
 */
function formatMoney(
    cents: number,
): string {
    return currencyFormatter.format(
        cents / 100,
    );
}


/**
 * Formats a signed adjustment to the order subtotal.
 *
 * @param cents - The adjustment in cents.
 * @returns The signed currency amount, or a formatted zero.
 */
function formatAdjustment(
    cents: number,
): string {
    if (cents > 0) {
        return `+${formatMoney(cents)}`;
    }

    if (cents < 0) {
        return `−${formatMoney(
            Math.abs(cents),
        )}`;
    }

    return formatMoney(0);
}


/**
 * Shows the order totals, applied discount, and Place order control.
 *
 * @param order - The checkout order to summarize.
 * @param error - An error message to show, if present.
 * @param disabled - Whether checkout controls are disabled.
 * @param placingOrder - Whether order submission is in progress.
 * @param onPlaceOrder - Handler for submitting the order.
 */
export function OrderSummaryPanel({
    order,
    error,
    disabled,
    placingOrder,
    onPlaceOrder,
}: OrderSummaryPanelProps) {
    const canPlaceOrder =
        order.bundles.length > 0 &&
        order.complete &&
        !disabled;

    const appliedDiscount = order.discounts.find((discount) => discount.selected);

    return (
        <aside className="border-t border-stone-200 bg-white p-5 sm:p-8 lg:overflow-y-auto lg:border-l lg:border-t-0 lg:p-10">
            <div className="mx-auto max-w-lg">
                <h2 className="text-2xl font-black text-stone-950">
                    Order summary
                </h2>

                {appliedDiscount && (
                    <section className="mt-8 rounded-xl border border-red-500 bg-red-50 p-4">
                        <h3 className="font-bold text-stone-950">
                            Discount applied
                        </h3>
                        <p className="mt-1 text-sm text-stone-700">
                            {appliedDiscount.description}
                        </p>
                    </section>
                )}

                <div className="my-8 border-t border-stone-200" />

                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4 text-stone-700">
                        <span>Subtotal</span>

                        <span>
                            {formatMoney(
                                order.subtotalCents,
                            )}
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-4 text-stone-700">
                        <span>
                            Discounts
                        </span>

                        <span>
                            {formatAdjustment(
                                order.discountCents
                                    ? order.discountCents * -1
                                    : 0,
                            )}
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-4 text-stone-700">
                        <span>
                            Taxes
                        </span>

                        <span>
                            {formatAdjustment(
                                order.taxCents ?? 0,
                            )}
                        </span>
                    </div>

                    <div className="border-t border-stone-200 pt-4">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-lg font-bold text-stone-950">
                                Total
                            </span>

                            <span className="text-2xl font-black text-stone-950">
                                {formatMoney(
                                    order.totalCents,
                                )}
                            </span>
                        </div>
                    </div>
                </div>

                {!order.complete &&
                    order.bundles.length > 0 && (
                        <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm font-medium text-amber-900">
                            One or more bundles are
                            incomplete. Add the required
                            selections before placing the
                            order.
                        </p>
                    )}

                {order.bundles.length === 0 && (
                    <p className="mt-5 rounded-xl bg-stone-100 p-4 text-sm text-stone-700">
                        Add at least one bundle before
                        placing the order.
                    </p>
                )}

                {error && (
                    <p
                        role="alert"
                        className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800"
                    >
                        {error}
                    </p>
                )}

                <button
                    type="button"
                    disabled={!canPlaceOrder}
                    onClick={onPlaceOrder}
                    className="mt-6 w-full rounded-full bg-red-600 px-6 py-4 text-lg font-black text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
                >
                    {placingOrder
                        ? "Placing order…"
                        : "Place order"}
                </button>
            </div>
        </aside>
    );
}
