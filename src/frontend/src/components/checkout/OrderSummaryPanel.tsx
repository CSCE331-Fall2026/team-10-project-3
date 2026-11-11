import type {
  CheckoutOrder,
  SelectableOrderOption,
} from "./checkoutTypes";

import { formatMoney } from "./money";

interface OrderSummaryPanelProps {
  order: CheckoutOrder;
  disabled?: boolean;
  placingOrder?: boolean;
  error?: string | null;

  onRewardChange: (
    rewardId: number,
    selected: boolean,
  ) => void;

  onDiscountChange: (
    discountId: number,
    selected: boolean,
  ) => void;

  onPlaceOrder: () => void;
}

interface SummaryRowProps {
  label: string;
  amount: number;
  negative?: boolean;
}

function SummaryRow({
  label,
  amount,
  negative = false,
}: SummaryRowProps) {
  return (
    <div className="flex justify-between gap-6">
      <span>{label}</span>

      <span>
        {negative ? "−" : ""}
        {formatMoney(Math.abs(amount))}
      </span>
    </div>
  );
}

interface OptionGroupProps {
  title: string;
  options: SelectableOrderOption[];
  disabled: boolean;

  onChange: (
    id: number,
    selected: boolean,
  ) => void;
}

function OptionGroup({
  title,
  options,
  disabled,
  onChange,
}: OptionGroupProps) {
  return (
    <fieldset className="mt-6 border-t border-stone-200 pt-5">
      <legend className="mb-3 font-bold">
        {title}
      </legend>

      <div className="space-y-2">
        {options.map((option) => {
          const optionDisabled =
            disabled || !option.available;

          return (
            <label
              key={option.id}
              className={[
                "flex items-center justify-between gap-4 rounded-xl bg-stone-100 p-3",
                optionDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer",
              ].join(" ")}
            >
              <span className="flex flex-col">
                <strong className="text-sm">
                  {option.label}
                </strong>

                {option.description && (
                  <small className="mt-0.5 text-stone-500">
                    {option.description}
                  </small>
                )}
              </span>

              <input
                type="checkbox"
                checked={option.selected}
                disabled={optionDisabled}
                onChange={(event) =>
                  onChange(
                    option.id,
                    event.target.checked,
                  )
                }
                className="h-5 w-5 accent-orange-600"
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function OrderSummaryPanel({
  order,
  disabled = false,
  placingOrder = false,
  error,
  onRewardChange,
  onDiscountChange,
  onPlaceOrder,
}: OrderSummaryPanelProps) {
  const { totals } = order;

  const unavailableItems = order.items.filter(
    (item) => !item.available,
  );

  const cannotPlaceOrder =
    disabled ||
    order.items.length === 0 ||
    unavailableItems.length > 0;

  return (
    <aside
      aria-labelledby="order-summary-title"
      className="
        bg-stone-200/70 p-6
        lg:min-h-0
        lg:overflow-y-auto
        lg:overscroll-contain
        lg:p-10
      "
    >
      <div className="mx-auto w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-xl shadow-stone-900/5 lg:p-8">
        <span className="text-xs font-extrabold uppercase tracking-widest text-orange-600">
          Checkout
        </span>

        <h2
          id="order-summary-title"
          className="mt-1 text-2xl font-bold text-stone-900"
        >
          Order summary
        </h2>

        <div className="mt-7 space-y-3 text-stone-700">
          <SummaryRow
            label="Subtotal"
            amount={totals.subtotalCents}
          />

          <SummaryRow
            label="Tax"
            amount={totals.taxCents}
          />

          {totals.rewardDiscountCents > 0 && (
            <SummaryRow
              label="Rewards"
              amount={totals.rewardDiscountCents}
              negative
            />
          )}

          {totals.discountCents > 0 && (
            <SummaryRow
              label="Discounts"
              amount={totals.discountCents}
              negative
            />
          )}
        </div>

        {order.rewards.length > 0 && (
          <OptionGroup
            title="Available rewards"
            options={order.rewards}
            disabled={disabled}
            onChange={onRewardChange}
          />
        )}

        {order.discounts.length > 0 && (
          <OptionGroup
            title="Discounts"
            options={order.discounts}
            disabled={disabled}
            onChange={onDiscountChange}
          />
        )}

        <div className="mt-7 flex items-center justify-between border-t border-stone-200 pt-6">
          <span className="text-xl font-bold">
            Total
          </span>

          <strong className="text-2xl">
            {formatMoney(totals.totalCents)}
          </strong>
        </div>

        {unavailableItems.length > 0 && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"
          >
            Remove unavailable items before placing the
            order.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={cannotPlaceOrder}
          onClick={onPlaceOrder}
          className="mt-7 min-h-[52px] w-full rounded-full bg-orange-600 px-6 font-bold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {placingOrder
            ? "Placing order…"
            : `Place order · ${formatMoney(
                totals.totalCents,
              )}`}
        </button>
      </div>
    </aside>
  );
}