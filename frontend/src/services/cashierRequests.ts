/**
 * Requests the cashier view uses to talk to the backend (OrderController.kt).
 *
 * The cashier builds orders in the BACKEND's cart, which is the same cart the
 * checkout page reads (kotlinCheckoutDataSource) and the one POST /orders
 * saves to the database. It does not use localCart.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/** Bundle types the backend accepts (see bundlePrices in ServerModel.java). */
export type BundleType = "Bowl" | "Plate" | "Bigger Plate";

/**
 * One menu item, in the shape the backend sends and accepts
 * (matches MenuItemSummaryDto in OrderController.kt).
 */
export type MenuItem = {
    id: number;
    name: string;
    status: string;
    upcharge: number;
    price: number | null;
};

/**
 * Sends one request to the backend and throws if it fails.
 *
 * @param method - HTTP verb ("GET", "POST", "PUT", "DELETE").
 * @param path - Path after the base URL, e.g. "/orders/bundles".
 * @param body - Optional data to send as JSON.
 * @returns The backend's response.
 */
async function send(method: string, path: string, body?: unknown): Promise<Response> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: body === undefined ? undefined : {"Content-Type": "application/json"},
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) {
        throw new Error(`${method} ${path} failed: HTTP ${res.status}`);
    }
    return res;
}


/**
 * Loads every menu item of one type from the database.
 *
 * @param itemType - "entree", "side", or "drink" (the backend uppercases it).
 * @returns List of menu items of that type.
 */
export async function getMenuItems(itemType: string): Promise<MenuItem[]> {
    const res = await send("GET", `/orders/load/${itemType}`);
    return res.json();
}


/**
 * Adds an empty bundle to the backend order.
 *
 * @param type - The bundle type.
 * @returns The new bundle's id.
 */
export async function createOrderBundle(type: BundleType): Promise<number> {
    const res = await send("POST", "/orders/bundles", {type});
    return Number(await res.json());
}


/**
 * Removes a bundle from the backend order.
 *
 * @param bundleId - Id of the bundle to remove.
 */
export async function removeOrderBundle(bundleId: number): Promise<void> {
    await send("DELETE", `/orders/bundles/${bundleId}`);
}


/**
 * Toggles half-and-half sides on a bundle (a new bundle starts with it off).
 *
 * @param bundleId - Id of the bundle.
 */
export async function toggleOrderSplitSide(bundleId: number): Promise<void> {
    await send("PUT", `/orders/bundles/${bundleId}/split-sides`);
}


/**
 * Adds one menu item to a bundle. Sends the whole item because the backend's request body (MenuItemSummaryDto) expects every field.
 *
 * @param bundleId - Id of the bundle.
 * @param kind - Which list to add to: "entrees", "sides", or "drinks".
 * @param item - The menu item to add.
 */
export async function addOrderItem(
    bundleId: number,
    kind: "entrees" | "sides" | "drinks",
    item: MenuItem
): Promise<void> {
    await send("POST", `/orders/bundles/${bundleId}/${kind}`, item);
}

/** Summary of an order, matched to OrderController.kt on the backend. */
export type OrderInfo = {
    complete: boolean;
    price: number;
    size: number;
    nextId: number;
    bundleIds: number[];
}

/**
 * Reads backend order's status, price, size, and bundle ids.
 * @returns the current order's summary
 */
export async function getOrderInfo(): Promise<OrderInfo> {
    const res = await send("GET", "/orders");
    return res.json();
}


/** Clears (deletes) the order currently held in the backend. */
export async function deleteOrder(): Promise<void> {
    await send("DELETE", "/orders");
}


/**
 * Applies a discount the order in backend.
 * Full discount is sent, as expected by backend.
 * @param discount the discount to apply.
 */
export async function setOrderDiscount(discount: unknown): Promise<void> {
    await send("PUT", "/orders/discounts", discount);
}


/**
 * Reads whether a bundle has been made with split sides
 * @param bundleId id of the bundle to check
 * @returns true if the sides are split
 */
export async function getOrderSplitSide(bundleId: number): Promise<boolean> {
    const res = await send("GET", `/orders/bundles/${bundleId}/split-sides`);
    return res.json();
}


/**
 * Writes backend order to the database and clears it.
 */
export async function finalizeOrder(): Promise<void> {
    await send("POST", "/orders");
}
