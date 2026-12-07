/**
 * Requests the manager view uses to talk to the backend under /managers/...
 * (ManagerController.kt for inventory, usage, and restock; ManagerViewController.kt for the rest).
 *
 * Every function throws an Error whose message is safe to show on screen.
 * When the backend sends {"error": "..."}, that sentence becomes the message.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


/** Storage filters the backend accepts for inventory, usage, and restock requests. */
export type StorageFilter = "all" | "pantry" | "fridge" | "freezer";

/** Storage types saved in the inventory table. */
export type StorageType = "Dry" | "Frozen" | "Refrigerated";

/** Storage type each filter stands for (used when filtering on this side). */
const STORAGE_TYPE_OF: Record<Exclude<StorageFilter, "all">, StorageType> = {
    pantry: "Dry",
    fridge: "Refrigerated",
    freezer: "Frozen",
};

/** Menu categories saved in the menu_item table. */
export type MenuCategory = "APPETIZER" | "DRINK" | "ENTREE" | "SIDE";

/** One inventory row (InventoryItem.java). */
export type InventoryItem = {
    id: number;
    name: string;
    currentQuantity: number;
    minimumRestock: number;
    storageType: StorageType;
    shelfLifeDays: number;
};

/** Fields a manager can change on an inventory item (InventoryItemDTO). */
export type InventoryEdit = {
    currentQuantity?: number;
    minimumRestock?: number;
    storageType?: StorageType;
    shelfLifetime?: number;
};

/** One menu row (MenuItem.java). */
export type ManagerMenuItem = {
    id: number;
    name: string;
    category: MenuCategory;
    price: number;
    premiumUpcharge: number;
    status: "ACTIVE" | "INACTIVE";
};

/** A menu item as GET /managers/menu may send it. */
type RawMenuItem = {
    id: number;
    name: string;
    category?: string;
    price?: number | null;
    premiumUpcharge?: number;
    upcharge?: number;
    status?: string;
};

/** Fields a manager can change on a menu item (MenuItemDTO). */
export type MenuEdit = {
    category?: MenuCategory;
    price?: number;
    premiumUpcharge?: number;
    active?: boolean;
};

/** One row of the sales report. */
export type SaleRow = {
    name: string;
    quantity: number;
    revenue: number;
};

/** Revenue for one hour of today (hour is 0-23). */
export type HourlyRevenue = {
    hour: number;
    revenue: number;
    orders: number;
};

/** Ingredient usage: date ("2026-12-06") to ingredient name to units used. */
export type UsageByDay = Record<string, Record<string, number>>;

/** One order in the order history table. */
export type OrderSummary = {
    id: number;
    orderedAt: string;
    subtotal: number;
    tax: number;
    total: number;
};

/** One page of order history plus how many orders match in total. */
export type OrderPage = {
    orders: OrderSummary[];
    totalCount: number;
};

/** One item inside a bundle of an order. */
export type OrderItem = {
    name: string;
    category: MenuCategory;
    portion: number;
    upcharge: number;
};

/** One bundle (meal) inside an order. */
export type OrderBundle = {
    bundleType: string;
    unitPrice: number;
    quantity: number;
    items: OrderItem[];
};

/** Filters for the order history page. Dates are "YYYY-MM-DD". */
export type OrderFilters = {
    start: string;
    end: string;
    orderId?: number;
    itemId?: number;
    page: number;
    size: 10 | 25 | 50;
};


/**
 * Sends one request to the backend and throws a readable error if it fails.
 *
 * @param method HTTP verb
 * @param path path after the base URL, e.g. "/managers/menu"
 * @param body optional data to send as JSON
 * @returns the backend's response
 */
async function send(method: string, path: string, body?: unknown): Promise<Response> {
    let res: Response;

    try {
        res = await fetch(`${API_BASE_URL}${path}`, {
            method,
            credentials: "include",
            headers: body === undefined ? undefined : { "Content-Type": "application/json" },
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new Error("Can't reach the server. Check your connection and try again.");
    }

    if (!res.ok) {
        throw new Error(await readError(res));
    }

    return res;
}


/**
 * Converts a storage filter to the name ManagerController.kt expects ("fridge" is "refrigerator" there).
 *
 * @param storage the filter chosen on screen
 * @returns the backend's name for it
 */
function toBackendStorage(storage: StorageFilter): string {
    return storage === "fridge" ? "refrigerator" : storage;
}


/**
 * Keeps only the items stored in one area.
 *
 * @param items inventory items to filter
 * @param storage the filter chosen on screen
 * @returns the matching items
 */
function filterByStorage(items: InventoryItem[], storage: StorageFilter): InventoryItem[] {
    if (storage === "all") {
        return items;
    }

    return items.filter((item) => item.storageType === STORAGE_TYPE_OF[storage]);
}


/**
 * Pulls the {"error": "..."} sentence out of a failed response.
 *
 * @param res the failed response
 * @returns a message safe to show to the manager
 */
async function readError(res: Response): Promise<string> {
    try {
        const data = await res.json() as { error?: string };

        if (data.error) {
            return data.error;
        }
    } catch {
        // The body was empty or not JSON; fall through to the generic message.
    }

    return `The server couldn't complete that request (error ${res.status}).`;
}


/**
 * Loads inventory items for one storage filter.
 *
 * @param storage which storage area to show
 * @param lowStock true to show only items at or below their restock level
 * @returns matching inventory items
 */
export async function getInventory(storage: StorageFilter, lowStock: boolean): Promise<InventoryItem[]> {
    // Low stock is always fetched for "all" and filtered here, which avoids the backend's
    // broken low-stock + storage query in ManagerController.kt.
    const backendStorage = lowStock ? "all" : toBackendStorage(storage);
    const res = await send("GET", `/managers/inventory?storageType=${backendStorage}&lowStock=${lowStock}`);
    const items: InventoryItem[] = await res.json();

    return lowStock ? filterByStorage(items, storage) : items;
}


/**
 * Saves changes to one inventory item.
 *
 * @param name the item's name
 * @param edit only the fields that changed
 */
export async function updateInventoryItem(name: string, edit: InventoryEdit): Promise<void> {
    await send("PUT", `/managers/inventory/${encodeURIComponent(name)}`, edit);
}


/**
 * Loads every menu item, including items that are turned off.
 *
 * @returns all menu items
 */
export async function getMenu(): Promise<ManagerMenuItem[]> {
    const res = await send("GET", "/managers/menu");
    const raw: RawMenuItem[] = await res.json();

    // GET /managers/menu is Rylan's endpoint; accept either field name for the upcharge.
    return raw.map((item) => ({
        id: item.id,
        name: item.name,
        category: (item.category ?? "") as MenuCategory,
        price: item.price ?? 0,
        premiumUpcharge: item.premiumUpcharge ?? item.upcharge ?? 0,
        status: item.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    }));
}


/**
 * Saves changes to one menu item.
 *
 * @param name the item's name
 * @param edit only the fields that changed
 */
export async function updateMenuItem(name: string, edit: MenuEdit): Promise<void> {
    await send("PUT", `/managers/menu/${encodeURIComponent(name)}`, edit);
}


/**
 * Loads revenue per menu item between two date-times.
 *
 * @param start start as "YYYY-MM-DDTHH:mm"
 * @param end end as "YYYY-MM-DDTHH:mm"
 * @returns rows sorted by revenue, highest first
 */
export async function getSalesReport(start: string, end: string): Promise<SaleRow[]> {
    const query = `startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`;
    const res = await send("GET", `/managers/reports/revenue?${query}`);

    return res.json();
}


/**
 * Loads daily ingredient usage for one storage filter.
 *
 * @param storage which storage area to show
 * @param startDate first day as "YYYY-MM-DD"
 * @param endDate last day as "YYYY-MM-DD"
 * @returns usage per day per ingredient
 */
export async function getUsage(storage: StorageFilter, startDate: string, endDate: string): Promise<UsageByDay> {
    const query = `startDate=${startDate}T00:00&endDate=${endDate}T23:59`;
    const res = await send("GET", `/managers/reports/usage/${toBackendStorage(storage)}?${query}`);

    return res.json();
}


/**
 * Loads items at or below their restock level for one storage filter.
 *
 * @param storage which storage area to show
 * @returns low-stock inventory items
 */
export async function getRestockReport(storage: StorageFilter): Promise<InventoryItem[]> {
    // Fetch "all" and filter here for the same reason as getInventory.
    const res = await send("GET", "/managers/reports/restock/all");
    const items: InventoryItem[] = await res.json();

    return filterByStorage(items, storage);
}


/**
 * Loads today's revenue for each of the 24 hours.
 *
 * @returns 24 entries, hour 0 through 23
 */
export async function getXReport(): Promise<HourlyRevenue[]> {
    const res = await send("GET", "/managers/reports/x");

    return res.json();
}


/**
 * Loads one page of order history.
 *
 * @param filters dates, optional order and item filters, and paging
 * @returns the page of orders and the total number that match
 */
export async function getOrders(filters: OrderFilters): Promise<OrderPage> {
    const params = new URLSearchParams({
        start: filters.start,
        end: filters.end,
        page: String(filters.page),
        size: String(filters.size),
    });

    if (filters.orderId !== undefined) {
        params.set("orderId", String(filters.orderId));
    }

    if (filters.itemId !== undefined) {
        params.set("itemId", String(filters.itemId));
    }

    const res = await send("GET", `/managers/orders?${params.toString()}`);

    return res.json();
}


/**
 * Loads the bundles and items in one order.
 *
 * @param orderId the order's id
 * @returns the order's bundles
 */
export async function getOrderItems(orderId: number): Promise<OrderBundle[]> {
    const res = await send("GET", `/managers/orders/${orderId}/items`);

    return res.json();
}