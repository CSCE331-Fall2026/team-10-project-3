import { OrderItemCard } from "./OrderItemCard";

import type {
  CheckoutOrder,
  OrderItem,
} from "./checkoutTypes";

interface OrderItemsPanelProps {
  order: CheckoutOrder;
  disabled?: boolean;
  onEditItem: (item: OrderItem) => void;
  onRemoveItem: (itemId: number) => void;

  onQuantityChange: (
    itemId: number,
    quantity: number,
  ) => void;
}

export function OrderItemsPanel({
  order,
  disabled = false,
  onEditItem,
  onRemoveItem,
  onQuantityChange,
}: OrderItemsPanelProps) {
  const totalQuantity = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <section
      aria-labelledby="order-items-title"
      className="
        border-b border-stone-200 bg-stone-50 px-6 py-8
        lg:min-h-0
        lg:overflow-y-auto
        lg:overscroll-contain
        lg:border-r
        lg:border-b-0
        lg:px-12
        lg:py-10
      "
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-7 flex items-end justify-between gap-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-orange-600">
              Current order
            </span>

            <h1
              id="order-items-title"
              className="mt-1 text-3xl font-bold text-stone-900"
            >
              Your items
            </h1>
          </div>

          <span className="text-sm text-stone-500">
            {totalQuantity}{" "}
            {totalQuantity === 1
              ? "item"
              : "items"}
          </span>
        </div>

        {order.items.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
            <h2 className="text-xl font-bold text-stone-900">
              Your order is empty
            </h2>

            <p className="mt-2 text-stone-500">
              Return to the menu to add an item.
            </p>
          </div>
        ) : (
          <div className="space-y-4 pb-10">
            {order.items.map((item) => (
              <OrderItemCard
                key={item.id}
                item={item}
                disabled={disabled}
                onEdit={onEditItem}
                onRemove={onRemoveItem}
                onQuantityChange={onQuantityChange}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}