import {useCallback, useEffect, useState} from "react";

import logo from "../assets/panda-express-logo.png";
import LanguageSelector from "../components/LanguageSelector";
import type {CheckoutDataSource} from "../components/checkout/checkoutDataSource";

import {
  localCheckoutDataSource,
} from "../components/checkout/localCheckoutDataSource";

import type {
  CheckoutOrder,
  PlacedOrder,
} from "../components/checkout/checkoutTypes";
import {OrderItemsPanel} from "../components/checkout/OrderItemsPanel";
import {OrderSummaryPanel} from "../components/checkout/OrderSummaryPanel";
import {OrderConfirmation} from "../components/checkout/OrderConfirmation";

interface CheckoutPageProps {
    dataSource?: CheckoutDataSource;

    onBackToStart?: () => void;
    onAddMoreItems?: () => void;
}

const defaultCheckoutDataSource = localCheckoutDataSource;

/**
 * Extracts a message from an error or uses a fallback.
 *
 * @param error - The value caught by the caller.
 * @param fallback - The message to use when the value is not an Error.
 * @returns The message to show to the customer.
 */
function getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
}


/**
 * Loads the current checkout order and handles updates and submission.
 *
 * @param dataSource - The source of checkout data and operations.
 * @param onBackToStart - Handler for returning to the start page.
 * @param onAddMoreItems - Handler for returning to the menu.
 */
export default function CheckoutPage({
    dataSource = defaultCheckoutDataSource,

    onBackToStart = () => {
        window.location.assign("/order");
    },

    /*
     * This only navigates away. It deliberately does not delete
     * the current backend order, so newly selected items are added
     * to the same in-progress order.
     *
     * Replace "/" if your menu uses a different route.
     */
    onAddMoreItems = () => {
        window.location.assign("/order");
    },
}: CheckoutPageProps) {
    const [order, setOrder] = useState<CheckoutOrder | null>(null);

    const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

    const [loading, setLoading] = useState<boolean>(true);

    const [pendingAction, setPendingAction] = useState<string | null>(null);

    const [error, setError] = useState<string | null>(null);

    /**
     * Refreshes the checkout order and displays an error if loading fails.
     */
    const loadOrder = useCallback(async (): Promise<void> => {
        setLoading(true);
        setError(null);

        try {
            const currentOrder = await dataSource.getOrder();

            setOrder(currentOrder);
        } catch (requestError: unknown) {
            setOrder(null);

            setError(getErrorMessage(requestError, "Unable to load the order."));
        } finally {
            setLoading(false);
        }
    }, [dataSource]);

    useEffect(() => {
        void loadOrder();
    }, [loadOrder]);

    /**
     * Runs an order update while preventing overlapping checkout actions.
     *
     * @param actionName - The identifier for the pending action.
     * @param action - The operation that returns the updated order.
     */
    async function updateOrder(
        actionName: string,
        action: () => Promise<CheckoutOrder>,
    ): Promise<void> {
        if (pendingAction !== null) {
            return;
        }

        setPendingAction(actionName);
        setError(null);

        try {
            const updatedOrder = await action();

            setOrder(updatedOrder);
        } catch (requestError: unknown) {
            setError(getErrorMessage(requestError, "Unable to update the order."));
        } finally {
            setPendingAction(null);
        }
    }

    /**
     * Submits a complete order and displays its confirmation or an error.
     */
    async function handlePlaceOrder(): Promise<void> {
        if (
            !order ||
            order.bundles.length === 0 ||
            !order.complete ||
            pendingAction !== null
        ) {
            return;
        }

        setPendingAction("place-order");
        setError(null);

        try {
            const result = await dataSource.placeOrder();

            setPlacedOrder(result);
        } catch (requestError: unknown) {
            setError(getErrorMessage(requestError, "Unable to place the order."));
        } finally {
            setPendingAction(null);
        }
    }

    if (placedOrder) {
        return (
            <OrderConfirmation
                placedOrder={placedOrder}
                onBackToStart={onBackToStart}
            />
        );
    }

    return (
        <main className="flex h-screen h-dvh flex-col overflow-hidden bg-stone-100">
            <header className="flex h-[72px] shrink-0 items-center justify-between bg-stone-950 px-6 text-white lg:px-10">
                <button
                    type="button"
                    onClick={onBackToStart}
                    className="flex h-[90%] items-center"
                    aria-label="Back to start"
                >
                    <img
                        className="h-full w-auto object-contain"
                        src={logo}
                        alt="Panda Express logo"
                    />
                </button>

                <nav className="flex items-center gap-6">
                    <LanguageSelector isCheckout />
                    <button
                        type="button"
                        className="font-semibold hover:text-red-400"
                    >
                        Account
                    </button>
                </nav>
            </header>

            {loading ? (
                <div className="grid min-h-0 flex-1 place-items-center">
                    <p className="text-stone-600">Loading order…</p>
                </div>
            ) : !order ? (
                <div className="grid min-h-0 flex-1 place-items-center overflow-y-auto p-6 text-center">
                    <div>
                        <p
                            role="alert"
                            className="text-red-700"
                        >
                            {error ?? "Unable to load the order."}
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                void loadOrder();
                            }}
                            className="mt-4 rounded-full bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-700"
                        >
                            Try again
                        </button>
                    </div>
                </div>
            ) : (
                <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)] lg:overflow-hidden">
                    <OrderItemsPanel
                        order={order}
                        disabled={pendingAction !== null}
                        onAddMoreItems={onAddMoreItems}
                        onRemoveBundle={(bundleId: number) => {
                            void updateOrder(`remove-bundle-${bundleId}`, () =>
                                dataSource.removeBundle(bundleId),
                            );
                        }}
                    />

                    <OrderSummaryPanel
                        order={order}
                        error={error}
                        disabled={
                            pendingAction !== null
                        }
                        placingOrder={
                            pendingAction ===
                            "place-order"
                        }
                        onPlaceOrder={() => {
                            void handlePlaceOrder();
                        }}
                    />
                </div>
            )}
        </main>
    );
}
