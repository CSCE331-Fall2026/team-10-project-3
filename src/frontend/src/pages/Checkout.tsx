import {
  useCallback,
  useEffect,
  useState,
} from "react";

import logo from "../assets/panda-express-logo.png";

import type { CheckoutDataSource } from "../components/checkout/checkoutDataSource";

import { mockCheckoutDataSource } from "../components/checkout/mockCheckoutDataSource";

import type {
  CheckoutOrder,
  OrderItem,
  PlacedOrder,
} from "../components/checkout/checkoutTypes";

import { OrderItemsPanel } from "../components/checkout/OrderItemsPanel";
import { OrderSummaryPanel } from "../components/checkout/OrderSummaryPanel";
import { OrderConfirmation } from "../components/checkout/OrderConfirmation";

interface CheckoutPageProps {
  dataSource?: CheckoutDataSource;
  onBackToStart?: () => void;
  onEditItem?: (item: OrderItem) => void;
}

function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  return error instanceof Error
    ? error.message
    : fallback;
}

export default function CheckoutPage({
  dataSource = mockCheckoutDataSource,

  onBackToStart = () => {
    window.location.assign("/");
  },

  onEditItem = (item: OrderItem) => {
    const searchParams =
      new URLSearchParams({
        orderItemId: item.id.toString(),
      });

    window.location.assign(
      `/configure/${item.menuItemId}?${searchParams.toString()}`,
    );
  },
}: CheckoutPageProps) {
  const [order, setOrder] =
    useState<CheckoutOrder | null>(null);

  const [placedOrder, setPlacedOrder] =
    useState<PlacedOrder | null>(null);

  const [loading, setLoading] =
    useState<boolean>(true);

  const [pendingAction, setPendingAction] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const loadOrder =
    useCallback(async (): Promise<void> => {
      setLoading(true);
      setError(null);

      try {
        const currentOrder =
          await dataSource.getOrder();

        setOrder(currentOrder);
      } catch (requestError: unknown) {
        setError(
          getErrorMessage(
            requestError,
            "Unable to load the order.",
          ),
        );
      } finally {
        setLoading(false);
      }
    }, [dataSource]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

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
      setError(
        getErrorMessage(
          requestError,
          "Unable to update the order.",
        ),
      );
    } finally {
      setPendingAction(null);
    }
  }

  async function handlePlaceOrder(): Promise<void> {
    if (
      !order ||
      order.items.length === 0 ||
      pendingAction !== null
    ) {
      return;
    }

    const hasUnavailableItems =
      order.items.some(
        (item) => !item.available,
      );

    if (hasUnavailableItems) {
      setError(
        "Remove unavailable items before placing the order.",
      );

      return;
    }

    setPendingAction("place-order");
    setError(null);

    try {
      const result =
        await dataSource.placeOrder();

      setPlacedOrder(result);
    } catch (requestError: unknown) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to place the order.",
        ),
      );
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
        >
          <img
            className="h-full w-auto object-contain"
            src={logo}
            alt="Panda Express's logo"
          />
        </button>

        <nav className="flex items-center gap-6">
          <button
            type="button"
            className="font-semibold hover:text-red-400"
          >
            Rewards
          </button>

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
          <p className="text-stone-600">
            Loading order…
          </p>
        </div>
      ) : !order ? (
        <div className="grid min-h-0 flex-1 place-items-center overflow-y-auto p-6 text-center">
          <div>
            <p className="text-red-700">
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
        /*
        * Below lg:
        * - A single vertically stacked layout.
        * - This parent scrolls both panels together.
        *
        * At lg and above:
        * - Two-column layout.
        * - The parent does not scroll.
        * - Each panel manages its own vertical overflow.
        */
        <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)] lg:overflow-hidden">
          <OrderItemsPanel
            order={order}
            disabled={pendingAction !== null}
            onEditItem={onEditItem}
            onRemoveItem={(itemId: number) => {
              void updateOrder(
                `remove-${itemId}`,
                () => dataSource.removeItem(itemId),
              );
            }}
            onQuantityChange={(
              itemId: number,
              quantity: number,
            ) => {
              void updateOrder(
                `quantity-${itemId}`,
                () =>
                  dataSource.updateItemQuantity(
                    itemId,
                    quantity,
                  ),
              );
            }}
          />

          <OrderSummaryPanel
            order={order}
            error={error}
            disabled={pendingAction !== null}
            placingOrder={
              pendingAction === "place-order"
            }
            onRewardChange={(
              rewardId: number,
              selected: boolean,
            ) => {
              void updateOrder(
                `reward-${rewardId}`,
                () =>
                  dataSource.selectReward(
                    rewardId,
                    selected,
                  ),
              );
            }}
            onDiscountChange={(
              discountId: number,
              selected: boolean,
            ) => {
              void updateOrder(
                `discount-${discountId}`,
                () =>
                  dataSource.selectDiscount(
                    discountId,
                    selected,
                  ),
              );
            }}
            onPlaceOrder={() => {
              void handlePlaceOrder();
            }}
          />
        </div>
      )}
    </main>
  );
}
