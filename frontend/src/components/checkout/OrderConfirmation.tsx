import type {
    PlacedOrder,
} from "./checkoutTypes";

interface OrderConfirmationProps {
    placedOrder: PlacedOrder;
    onBackToStart: () => void;
}

/**
 * Shows the completed order’s confirmation number and a way to start again.
 *
 * @param placedOrder - Details returned after the order is placed.
 * @param onBackToStart - Handler for returning to the start page.
 */
export function OrderConfirmation({
    placedOrder,
    onBackToStart,
}: OrderConfirmationProps) {
    const confirmationNumber =
        placedOrder.displayNumber ??
        (placedOrder.orderId === undefined
            ? undefined
            : placedOrder.orderId % 1000);

    const formattedNumber =
        confirmationNumber
            ?.toString()
            .padStart(3, "0");

    return (
        <main className="grid min-h-screen min-h-dvh place-items-center bg-stone-100 p-6">
            <section className="w-full max-w-xl rounded-3xl bg-white p-8 text-center shadow-lg sm:p-12">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl font-black text-green-700">
                    ✓
                </div>

                <h1 className="mt-6 text-3xl font-black text-stone-950">
                    Order placed
                </h1>

                <p className="mt-3 text-stone-600">
                    Your order will be ready shortly!
                </p>

                {formattedNumber !== undefined && (
                    <div className="mt-6 rounded-2xl bg-stone-100 p-5">
                        <p className="text-sm font-semibold uppercase tracking-wide text-stone-500">
                            Order number
                        </p>

                        <p className="mt-1 text-3xl font-black text-stone-950">
                            #{formattedNumber}
                        </p>
                    </div>
                )}

                <button
                    type="button"
                    onClick={onBackToStart}
                    className="mt-8 rounded-full bg-red-600 px-7 py-3 font-bold text-white transition hover:bg-red-700"
                >
                    Back to start
                </button>
            </section>
        </main>
    );
}
