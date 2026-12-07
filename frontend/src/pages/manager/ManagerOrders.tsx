import {Fragment, useEffect, useState} from "react";

import ManagerLayout from "../../components/manager/ManagerLayout";
import {
    CARD,
    FOCUS,
    INPUT,
    LABEL,
    RED_BUTTON,
    RequestStatus,
    TABLE_BOX,
    TABLE_HEAD,
    daysAgo,
    errorMessage,
    formatMoney,
} from "../../components/manager/managerUi";
import {
    getMenu,
    getOrderItems,
    getOrders,
    type ManagerMenuItem,
    type OrderBundle,
    type OrderFilters,
    type OrderSummary,
} from "../../services/managerRequests";

type PageSize = OrderFilters["size"];

// Base meal prices (same as BUNDLE_PRICES in data_generator.py); anything above these is a drink or upcharge.
const BASE_PRICES: Record<string, {label: string; price: number}> = {
    BOWL: {label: "Bowl", price: 8.5},
    PLATE: {label: "Plate", price: 10.5},
    BIGGER_PLATE: {label: "Bigger Plate", price: 12.5},
};

const PAGE_SIZES: PageSize[] = [10, 25, 50];

type ItemsState = {
    isLoading: boolean;
    error: string | null;
    bundles: OrderBundle[];
};


/**
 * Formats a backend timestamp like "2026-12-06T18:38:12" as "Dec 6, 2026, 6:38 PM".
 *
 * @param value the timestamp
 * @returns the readable date and time
 */
function formatOrderTime(value: string): string {
    return new Date(value).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}


/**
 * Describes one bundle: base meal price in the label, upcharges and paid drinks next to their items.
 *
 * @param bundle the bundle from the backend
 * @returns the bold label and the item list text
 */
function describeBundle(bundle: OrderBundle): {label: string; items: string} {
    const key = bundle.bundleType.toUpperCase().replace(/\s*\+\s*DRINK$|_DRINK$/, "").replace(/\s+/g, "_");
    const base = BASE_PRICES[key];
    const upchargeTotal = bundle.items.reduce((sum, item) => sum + item.upcharge, 0);
    const drinkExtra = base ? bundle.unitPrice - base.price - upchargeTotal : 0;
    const prefix = bundle.quantity > 1 ? `${bundle.quantity} × ` : "";
    const label = base
        ? `${prefix}${base.label} (${formatMoney(base.price)})`
        : `${prefix}${bundle.bundleType} (${formatMoney(bundle.unitPrice)})`;

    const items = bundle.items.map((item) => {
        const notes: string[] = [];

        if (item.category === "SIDE") {
            notes.push(item.portion < 1 ? "Half Side" : "Side");
        }

        if (item.upcharge > 0) {
            notes.push(`+${formatMoney(item.upcharge)}`);
        }

        if (item.category === "DRINK" && drinkExtra > 0.005) {
            notes.push(`+${formatMoney(drinkExtra)}`);
        }

        return notes.length > 0 ? `${item.name} (${notes.join(", ")})` : item.name;
    });

    return {label, items: items.join(", ")};
}


/**
 * Manager Order History page: filters, a paged table, and each order's items on demand.
 *
 * @returns the order history page
 */
export default function ManagerOrders() {
    const [startDate, setStartDate] = useState(daysAgo(0));
    const [endDate, setEndDate] = useState(daysAgo(0));
    const [orderIdText, setOrderIdText] = useState("");
    const [itemId, setItemId] = useState("");
    const [filters, setFilters] = useState<OrderFilters>({start: daysAgo(0), end: daysAgo(0), page: 0, size: 10});
    const [orders, setOrders] = useState<OrderSummary[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [menu, setMenu] = useState<ManagerMenuItem[]>([]);
    const [openItems, setOpenItems] = useState<Record<number, ItemsState>>({});

    useEffect(() => {
        getMenu()
            .then((items) => setMenu([...items].sort((a, b) => a.name.localeCompare(b.name))))
            .catch(() => setMenu([]));
    }, []);

    useEffect(() => {
        let isCurrent = true;

        setIsLoading(true);
        setError(null);
        setOpenItems({});

        getOrders(filters)
            .then((page) => {
                if (isCurrent) {
                    setOrders(page.orders);
                    setTotalCount(page.totalCount);
                }
            })
            .catch((requestError: unknown) => {
                if (isCurrent) {
                    setError(errorMessage(requestError));
                }
            })
            .finally(() => {
                if (isCurrent) {
                    setIsLoading(false);
                }
            });

        // Ignore a slow response if the filters changed before it arrived.
        return () => {
            isCurrent = false;
        };
    }, [filters]);

    /**
     * Checks the filter form and loads the first page of matching orders.
     */
    function applyFilters(): void {
        const orderId = orderIdText.trim() === "" ? undefined : Number(orderIdText);

        if (startDate > endDate) {
            setError("The start date must be on or before the end date.");
            return;
        }

        if (orderId !== undefined && (!Number.isInteger(orderId) || orderId < 0)) {
            setError("Order ID must be a whole number.");
            return;
        }

        setFilters({
            start: startDate,
            end: endDate,
            orderId,
            itemId: itemId === "" ? undefined : Number(itemId),
            page: 0,
            size: filters.size,
        });
    }

    /**
     * Resets every filter to today's orders.
     */
    function clearFilters(): void {
        const today = daysAgo(0);

        setStartDate(today);
        setEndDate(today);
        setOrderIdText("");
        setItemId("");
        setFilters({start: today, end: today, page: 0, size: filters.size});
    }

    /**
     * Shows or hides one order's items, loading them the first time.
     *
     * @param orderId the order to open or close
     */
    async function toggleItems(orderId: number): Promise<void> {
        if (openItems[orderId]) {
            setOpenItems((current) => {
                const next = {...current};

                delete next[orderId];

                return next;
            });
            return;
        }

        setOpenItems((current) => ({...current, [orderId]: {isLoading: true, error: null, bundles: []}}));

        try {
            const bundles = await getOrderItems(orderId);

            setOpenItems((current) => ({...current, [orderId]: {isLoading: false, error: null, bundles}}));
        } catch (requestError) {
            setOpenItems((current) => ({...current, [orderId]: {isLoading: false, error: errorMessage(requestError), bundles: []}}));
        }
    }

    const firstShown = totalCount === 0 ? 0 : filters.page * filters.size + 1;
    const lastShown = Math.min(totalCount, (filters.page + 1) * filters.size);
    const hasPrevious = filters.page > 0;
    const hasNext = lastShown < totalCount;

    return (
        <ManagerLayout
            title="Order History"
            description="Find past orders and see what was in them."
        >
            <section
                aria-labelledby="filter-heading"
                className={CARD}
            >
                <h2
                    id="filter-heading"
                    className="text-xl font-bold"
                >
                    Filter Orders
                </h2>
                <form
                    className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] items-end gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        applyFilters();
                    }}
                >
                    <div>
                        <label
                            htmlFor="oh-start"
                            className={LABEL}
                        >Start Date</label>
                        <input
                            id="oh-start"
                            className={INPUT}
                            type="date"
                            value={startDate}
                            onChange={(event) => setStartDate(event.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="oh-end"
                            className={LABEL}
                        >End Date</label>
                        <input
                            id="oh-end"
                            className={INPUT}
                            type="date"
                            value={endDate}
                            onChange={(event) => setEndDate(event.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="oh-id"
                            className={LABEL}
                        >Order ID</label>
                        <input
                            id="oh-id"
                            className={INPUT}
                            type="search"
                            inputMode="numeric"
                            placeholder="e.g. 104812"
                            value={orderIdText}
                            onChange={(event) => setOrderIdText(event.target.value)}
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="oh-item"
                            className={LABEL}
                        >Contains Item</label>
                        <select
                            id="oh-item"
                            className={INPUT}
                            value={itemId}
                            onChange={(event) => setItemId(event.target.value)}
                        >
                            <option value="">Any Item</option>
                            {menu.map((item) => (
                                <option
                                    key={item.id}
                                    value={item.id}
                                >{item.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="submit"
                            className={RED_BUTTON}
                        >Apply</button>
                        <button
                            type="button"
                            onClick={clearFilters}
                            className={`min-h-11 rounded-xl border border-gray-500 bg-white px-6 py-3 font-bold text-gray-900 hover:bg-gray-100 ${FOCUS}`}
                        >
                            Clear
                        </button>
                    </div>
                </form>
            </section>

            <p className="text-gray-700">
                Orders from {filters.start === filters.end ? filters.start : `${filters.start} to ${filters.end}`}, newest first.
            </p>
            <RequestStatus
                isLoading={isLoading}
                error={error}
            />

            {!isLoading && !error && orders.length === 0 && (
                <p className="font-bold">No orders match these filters.</p>
            )}

            {orders.length > 0 && (
                <div className={`${TABLE_BOX} shadow-xl`}>
                    <table className="w-full border-collapse">
                        <caption className="sr-only">Customer orders, newest first</caption>
                        <thead className={TABLE_HEAD}>
                            <tr>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left"
                                >Order ID</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left"
                                >Ordered At</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >Subtotal</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >Tax</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >Total</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left"
                                >Items</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order, index) => {
                                const details = openItems[order.id];
                                const detailId = `items-${order.id}`;

                                return (
                                    <Fragment key={order.id}>
                                        <tr className={`border-t border-gray-200 ${index % 2 ? "bg-gray-50" : "bg-white"}`}>
                                            <th
                                                scope="row"
                                                className="px-4 py-2.5 text-left font-semibold"
                                            >#{order.id}</th>
                                            <td className="px-4 py-2.5">{formatOrderTime(order.orderedAt)}</td>
                                            <td className="px-4 py-2.5 text-right">{formatMoney(order.subtotal)}</td>
                                            <td className="px-4 py-2.5 text-right">{formatMoney(order.tax)}</td>
                                            <td className="px-4 py-2.5 text-right font-bold">{formatMoney(order.total)}</td>
                                            <td className="px-4 py-1.5">
                                                <button
                                                    type="button"
                                                    aria-expanded={Boolean(details)}
                                                    aria-controls={detailId}
                                                    aria-label={`${details ? "Hide" : "View"} items in order ${order.id}`}
                                                    onClick={() => void toggleItems(order.id)}
                                                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-red-700 bg-white px-4 py-2 font-bold text-red-700 hover:bg-red-50 ${FOCUS}`}
                                                >
                                                    {details ? "Hide Items" : "View Items"}
                                                    <span aria-hidden="true">{details ? "▲" : "▼"}</span>
                                                </button>
                                            </td>
                                        </tr>
                                        {details && (
                                            <tr
                                                id={detailId}
                                                className="bg-red-50"
                                            >
                                                <td
                                                    colSpan={6}
                                                    className="py-3 pl-8 pr-4"
                                                >
                                                    {details.isLoading && <p role="status">Loading items…</p>}
                                                    {details.error && <p
                                                        role="alert"
                                                        className="font-semibold text-red-900"
                                                    >{details.error}</p>}
                                                    {!details.isLoading && !details.error && details.bundles.length === 0 && <p>No items recorded for this order.</p>}
                                                    <ul className="flex flex-col gap-1.5">
                                                        {details.bundles.map((bundle, bundleIndex) => {
                                                            const text = describeBundle(bundle);

                                                            return (
                                                                <li key={bundleIndex}>
                                                                    <span className="font-bold">{text.label}:</span> {text.items}
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-6 text-[15px] text-gray-700">
                <div className="flex items-center gap-2">
                    <label htmlFor="oh-per-page">Rows per page:</label>
                    <select
                        id="oh-per-page"
                        value={filters.size}
                        onChange={(event) => setFilters({...filters, page: 0, size: Number(event.target.value) as PageSize})}
                        className={`min-h-11 rounded-lg border border-gray-500 bg-white px-2.5 py-2 text-gray-900 ${FOCUS}`}
                    >
                        {PAGE_SIZES.map((size) => (
                            <option
                                key={size}
                                value={size}
                            >{size}</option>
                        ))}
                    </select>
                </div>
                <p>{firstShown}–{lastShown} of {totalCount}</p>
                <nav
                    aria-label="Order history pages"
                    className="flex gap-1"
                >
                    <button
                        type="button"
                        aria-label="Previous page"
                        disabled={!hasPrevious || isLoading}
                        onClick={() => setFilters({...filters, page: filters.page - 1})}
                        className={`inline-flex size-11 items-center justify-center rounded-full text-xl text-gray-900 hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-gray-400 ${FOCUS}`}
                    >
                        <span aria-hidden="true">‹</span>
                    </button>
                    <button
                        type="button"
                        aria-label="Next page"
                        disabled={!hasNext || isLoading}
                        onClick={() => setFilters({...filters, page: filters.page + 1})}
                        className={`inline-flex size-11 items-center justify-center rounded-full text-xl text-gray-900 hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-gray-400 ${FOCUS}`}
                    >
                        <span aria-hidden="true">›</span>
                    </button>
                </nav>
            </div>
        </ManagerLayout>
    );
}
