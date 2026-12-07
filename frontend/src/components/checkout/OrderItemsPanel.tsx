import type {
    CheckoutOrder,
    OrderBundle,
} from "./checkoutTypes";

interface OrderItemsPanelProps {
    order: CheckoutOrder;
    disabled: boolean;

    onAddMoreItems: () => void;

    onRemoveBundle: (
        bundleId: number,
    ) => void;
}

const currencyFormatter =
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    });

/**
 * Formats an amount in cents for the order items panel.
 *
 * @param cents - The amount in cents.
 * @returns The amount formatted in US dollars.
 */
function formatMoney(cents: number): string {
    return currencyFormatter.format(
        cents / 100,
    );
}

interface BundleSelectionsProps {
    label: string;
    items: string[];
}

/**
 * Displays a bundle’s selections for one menu category when it has items.
 *
 * @param label - The menu category label.
 * @param items - The selected items in that category.
 */
function BundleSelections({
    label,
    items,
}: BundleSelectionsProps) {
    if (items.length === 0) {
        return null;
    }

    return (
        <div>
            <dt className="font-semibold text-stone-700">
                {label}
            </dt>

            <dd className="mt-1 text-stone-600">
                {items.join(", ")}
            </dd>
        </div>
    );
}

interface BundleCardProps {
    bundle: OrderBundle;
    disabled: boolean;

    onRemove: () => void;
}

/**
 * Displays a checkout bundle and its remove control.
 *
 * @param bundle - The bundle to display.
 * @param disabled - Whether the remove control is disabled.
 * @param onRemove - Handler for removing the bundle.
 */
function BundleCard({
    bundle,
    disabled,
    onRemove,
}: BundleCardProps) {
    return (
        <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm max-sm:p-4 max-sm:wrap-anywhere">
            <div className="flex items-start justify-between gap-4 max-sm:gap-2">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-stone-950">
                            {bundle.bundleType}
                        </h3>

                        {!bundle.complete && (
                            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                                Incomplete
                            </span>
                        )}
                    </div>

                    <p className="mt-1 font-semibold text-stone-700">
                        {formatMoney(
                            bundle.priceCents,
                        )}
                    </p>
                </div>

                <button
                    type="button"
                    disabled={disabled}
                    onClick={onRemove}
                    className="rounded-full border border-red-200 px-4 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 max-sm:min-h-11 max-sm:shrink-0"
                >
                    Remove
                </button>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
                <BundleSelections
                    label="Sides"
                    items={bundle.sides}
                />

                <BundleSelections
                    label="Entrees"
                    items={bundle.entrees}
                />

                <BundleSelections
                    label="Drinks"
                    items={bundle.drinks}
                />
            </dl>

            {bundle.entrees.length === 0 &&
                bundle.sides.length === 0 &&
                bundle.drinks.length === 0 && (
                    <p className="mt-4 text-sm text-stone-500">
                        No selections have been added to
                        this bundle.
                    </p>
                )}
        </article>
    );
}


/**
 * Lists the bundles currently in checkout and provides controls for changing the order.
 *
 * @param order - The checkout order to display.
 * @param disabled - Whether order controls are disabled.
 * @param onAddMoreItems - Handler for returning to the menu.
 * @param onRemoveBundle - Handler that receives the ID of the bundle to remove.
 */
export function OrderItemsPanel({
    order,
    disabled,
    onAddMoreItems,
    onRemoveBundle,
}: OrderItemsPanelProps) {
    return (
        <section className="min-w-0 p-5 sm:p-8 lg:overflow-y-auto lg:p-10">
            <div className="mx-auto max-w-3xl">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-stone-950">
                            Your order
                        </h1>

                        <p className="mt-1 text-stone-600">
                            {order.size === 1
                                ? "1 bundle"
                                : `${order.size} bundles`}
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onAddMoreItems}
                        className="rounded-full bg-stone-950 px-5 py-3 font-bold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Add more items
                    </button>
                </div>

                {order.bundles.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                        <h2 className="text-xl font-bold text-stone-900">
                            Your order is empty
                        </h2>

                        <p className="mt-2 text-stone-600">
                            Add a bowl, plate, or bigger
                            plate to continue.
                        </p>

                        <button
                            type="button"
                            disabled={disabled}
                            onClick={onAddMoreItems}
                            className="mt-6 rounded-full bg-red-600 px-6 py-3 font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Start an order
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {order.bundles.map(
                            (bundle) => (
                                <BundleCard
                                    key={bundle.id}
                                    bundle={bundle}
                                    disabled={disabled}
                                    onRemove={() => {
                                        onRemoveBundle(
                                            bundle.id,
                                        );
                                    }}
                                />
                            ),
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
