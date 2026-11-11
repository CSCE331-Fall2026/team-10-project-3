import type { OrderItem } from "./checkoutTypes";

import { formatMoney } from "./money";

interface OrderItemCardProps {
  item: OrderItem;
  disabled?: boolean;
  onEdit: (item: OrderItem) => void;
  onRemove: (itemId: number) => void;

  onQuantityChange: (
    itemId: number,
    quantity: number,
  ) => void;
}

export function OrderItemCard({
  item,
  disabled = false,
  onEdit,
  onRemove,
  onQuantityChange,
}: OrderItemCardProps) {
  const itemControlsDisabled =
    disabled || !item.available;

  const hasPricingDetails =
    item.premiumUpchargeCents > 0 ||
    item.modifiers.length > 0;

  return (
    <article
      className={[
        "rounded-2xl border bg-white p-5 shadow-sm sm:p-6",
        item.available
          ? "border-stone-200"
          : "border-red-200",
      ].join(" ")}
    >

      <div className="min-w-0">
        <div className="flex items-start justify-between gap-5">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-stone-900">
              {item.name}
            </h2>

            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-stone-400">
              {item.category}
            </p>

            <p className="mt-1 text-sm text-stone-500">
              Base price{" "}
              {formatMoney(item.basePriceCents)}
            </p>
          </div>

          <strong className="shrink-0 text-lg text-stone-900">
            {formatMoney(
              item.totalPriceCents,
            )}
          </strong>
        </div>

        {!item.available && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"
          >
            This item is no longer available.
            Remove it before placing your order.
          </p>
        )}

        {hasPricingDetails && (
          <ul className="my-5 space-y-2 text-sm text-stone-600">
            {item.premiumUpchargeCents > 0 && (
              <li className="flex justify-between gap-4">
                <span>Premium upcharge</span>

                <span>
                  +
                  {formatMoney(
                    item.premiumUpchargeCents,
                  )}
                </span>
              </li>
            )}

            {item.modifiers.map((modifier) => (
              <li
                key={modifier.id}
                className="flex justify-between gap-4"
              >
                <span>{modifier.name}</span>

                {modifier.priceAdjustmentCents !==
                  undefined &&
                  modifier.priceAdjustmentCents >
                    0 && (
                    <span>
                      +
                      {formatMoney(
                        modifier.priceAdjustmentCents,
                      )}
                    </span>
                  )}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex flex-col-reverse items-start justify-between gap-4 border-t border-stone-200 pt-5 sm:flex-row sm:items-center">
          <div className="flex gap-4">
            <button
              type="button"
              disabled={itemControlsDisabled}
              onClick={() => onEdit(item)}
              className="font-semibold text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Edit
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onRemove(item.id)
              }
              className="font-semibold text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}