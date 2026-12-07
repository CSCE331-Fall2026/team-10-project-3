import type {CheckoutDataSource} from "./checkoutDataSource";

import type {
    CheckoutOrder,
    OrderBundle,
    PlacedOrder,
    SelectableDiscount,
} from "./checkoutTypes";

import type {BackendDiscountDto} from "./checkoutDtos";

import type {BundleType, CartBundle} from "../../services/localCart";

import {
    clearCart,
    getCart,
    removeBundle as removeLocalBundle,
    setDiscount,
    isBundleComplete,
} from "../../services/localCart";

import {getMenuItems, type MenuItem} from "../../services/requests";

import {
    addOrderItem,
    createOrderBundle,
    deleteOrder,
    finalizeOrder,
    getOrderInfo,
    getOrderSplitSide,
    setOrderDiscount,
    toggleOrderSplitSide,
} from "../../services/cashierRequests";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/**
 *  Monetary Constants and Functions
 */

/** Base price of bundle variants in dollars */
const BASE_DOLLARS: Record<BundleType, number> = {
    Bowl: 8.5,
    Plate: 10.5,
    "Bigger Plate": 12.5,
};

/** Constant value for sales tax, reflects server-side hardcoded handling of tax */
const TAX_RATE = 0.0825;

/** Safely converts finite dollar numbers to cents */
function toCents(dollars: number): number {
    return Number.isFinite(dollars) ? Math.round(dollars * 100) : 0;
}

/**
 * Menu Catalog
 */

interface MenuCatalog {
    entreesAndSides: Map<string, MenuItem>;
    drinks: Map<string, MenuItem>;
}

/**
 * Builds a lookup for cart selections stored by menu item name.
 *
 * @param items - The menu items to index.
 * @returns The menu items keyed by name.
 */
function indexByName(items: MenuItem[]): Map<string, MenuItem> {
    return new Map(items.map((item) => [item.name, item]));
}

let catalogPromise: Promise<MenuCatalog> | null = null;

/** Loads and caches the menu catalog used to price and submit the cart. */
function loadCatalog(): Promise<MenuCatalog> {
    if (!catalogPromise) {
        catalogPromise = Promise.all([
            getMenuItems("ENTREE"),
            getMenuItems("SIDE"),
            getMenuItems("DRINK"),
        ])
            .then(([entrees, sides, drinks]) => ({
                entreesAndSides: indexByName([...entrees, ...sides]),
                drinks: indexByName(drinks),
            }))
            .catch((error: unknown) => {
                catalogPromise = null;
                throw error;
            });
    }

    return catalogPromise;
}


/**
 * Bundle Pricing
 */

function priceBundle(
    cartBundle: CartBundle,
    catalog: MenuCatalog,
): OrderBundle {
    let priceCents = toCents(BASE_DOLLARS[cartBundle.type] ?? 0);
    let allResolved = BASE_DOLLARS[cartBundle.type] !== undefined;

    // add upcharges of entrees and sides
    for (const name of [...cartBundle.entrees, ...cartBundle.sides]) {
        const item = catalog.entreesAndSides.get(name);

        if (!item) {
            allResolved = false;
            continue;
        }

        // entrees and sides only contribute to price through upcharges
        priceCents += toCents(item.upcharge);
    }

    // add costs of drinks
    for (const name of cartBundle.drinks) {
        const item = catalog.drinks.get(name);

        if (!item) {
            allResolved = false;
            continue;
        }

        // Drink prices may be missing from the catalog.
        priceCents += toCents(item.upcharge) + toCents(item.price ?? 0);
    }

    return {
        id: cartBundle.id,
        bundleType: cartBundle.type,
        priceCents: Math.max(0, priceCents),
        complete: allResolved && isBundleComplete(cartBundle),

        entrees: [...cartBundle.entrees],
        sides: [...cartBundle.sides],
        drinks: [...cartBundle.drinks]
    };
}


/**
 * Discounts
 */


/** Generates a simple description for discounts based on their value and type */
function describeDiscount(dto: BackendDiscountDto): string {
    const value = Number(dto.value);

    if (!Number.isFinite(value)) {
        return "Discount";
    }

    return dto.type === "PERCENT"
        ? `${value}% off your order`
        : `$${value.toFixed(2)} off your order`;
}


/** Returns value being discounted from subtotal in cents */
function discountAmountCents(
    dto: BackendDiscountDto,
    subtotalCents: number,
): number {
    const value = Number(dto.value);

    if (!Number.isFinite(value) || value <= 0) {
        return 0;
    }

    // For both types, the amount being discounted will never exceed the value of the subtotal

    if (dto.type === "PERCENT") {
        return Math.min(
            subtotalCents,
            Math.round(subtotalCents * (value / 100)),
        );
    }

    if (dto.type === "FIXED") {
        return Math.min(subtotalCents, toCents(value))
    }

    return 0;
}


/** Loads the available discounts, falling back to an empty list when the catalog is unavailable. */
async function loadDiscounts(): Promise<BackendDiscountDto[]> {
    try {
        const response = await fetch(
            `${API_BASE_URL}/orders/discounts/load`,
            {headers: {Accept: "applications/json"}},
        );

        if (!response.ok) {
            return [];
        }

        const parsed: unknown = await response.json();

        return Array.isArray(parsed)
            ? (parsed as BackendDiscountDto[])
            : [];
    } catch {
        return [];
    }
}


/**
 * Order Assembly
 */

/** Build the entire checkout order from loading data, totaling prices, and returning a new CheckoutOrder */
async function buildOrder(): Promise<CheckoutOrder> {
    const cart = getCart();

    const [catalog, discountDtos] = await Promise.all([
        loadCatalog(),
        loadDiscounts(),
    ])

    const bundles = cart.bundles.map((cartBundle) =>
        priceBundle(cartBundle, catalog),
    );

    const subtotalCents = bundles.reduce(
        (sum, bundle) => sum + bundle.priceCents, 0,
    );

    const appliedDiscountDto =
        cart.discountId === null
            ? undefined
            : discountDtos.find(
                (dto) => dto.id == cart.discountId,
            );

    const discountCents = appliedDiscountDto ? discountAmountCents(appliedDiscountDto, subtotalCents) : 0;
    const discounted = subtotalCents - discountCents;

    const taxCents = Math.round(discounted * TAX_RATE);
    const totalCents = discounted + taxCents;

    const discounts: SelectableDiscount[] = discountDtos.map((dto) => ({
        id: dto.id,
        name: dto.name,
        description: describeDiscount(dto),
        selected: dto.id === cart.discountId,
    }));

    return {
        complete: bundles.length > 0 && bundles.every((bundle) => bundle.complete),
        size: bundles.length,
        bundles,
        discounts,
        subtotalCents,
        discountCents,
        taxCents,
        totalCents
    };
}


/** Generate a display number to be shown on the order confirmation page */
function generateDisplayNumber(): number {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.getRandomValues === "function"
    ) {
        const values = new Uint32Array(1);
        crypto.getRandomValues(values);

        return values[0] % 1000;
    }

    return Date.now() % 1000;
}


/**
 * Backend Order Placement Utilities
 */

function requireItem(name: string, index: Map<string, MenuItem>): MenuItem {
    const item = index.get(name);

    if (!item) {
        throw new Error(`"${name}" is not on our menu. Please remove it and try again.`)
    }

    return item;
}


/**
 * Copies a local bundle and its selections into the server order.
 *
 * @param cartBundle - The bundle to copy.
 * @param catalog - The menu lookup used to resolve the saved item names.
 */
async function replayBundle(cartBundle: CartBundle, catalog: MenuCatalog): Promise<void> {
    const serverBundleId = await createOrderBundle(cartBundle.type);

    for (const name of cartBundle.entrees) {
        await addOrderItem(
            serverBundleId,
            "entrees",
            requireItem(name, catalog.entreesAndSides)
        );
    }

    for (const name of cartBundle.sides) {
        await addOrderItem(
            serverBundleId,
            "sides",
            requireItem(name, catalog.entreesAndSides)
        );
    }

    for (const name of cartBundle.drinks) {
        await addOrderItem(
            serverBundleId,
            "drinks",
            requireItem(name, catalog.drinks)
        );
    }

    // Match the server's split-side flag to the number of sides saved in the local cart.
    if ((await getOrderSplitSide(serverBundleId)) !== (cartBundle.sides.length === 2)) {
        await toggleOrderSplitSide(serverBundleId);
    }
}

/**
 * DataSource Setup
 */

export const localCheckoutDataSource: CheckoutDataSource = {
    /** Builds the checkout order from the current local cart. */
    getOrder(): Promise<CheckoutOrder> {
        return buildOrder();
    },

    /**
     * Removes a bundle and returns the updated checkout order.
     *
     * @param bundleId - The local bundle to remove.
     */
    async removeBundle(bundleId: number): Promise<CheckoutOrder> {
        removeLocalBundle(bundleId);
        return buildOrder();
    },

    /**
     * Updates the selected discount and returns the recalculated checkout order.
     *
     * @param discountId - The discount to apply when selected.
     * @param selected - Whether to apply the discount or clear the selection.
     */
    async selectDiscount(discountId: number, selected: boolean,): Promise<CheckoutOrder> {
        setDiscount(selected ? discountId : null);
        return buildOrder();
    },

    /** Copies the local cart to the server, verifies its contents, and finalizes the order. */
    async placeOrder(): Promise<PlacedOrder> {
        const cart = getCart();

        if (cart.bundles.length === 0) {
            throw new Error("Your order is empty.")
        }

        const [catalog, discountDtos] = await Promise.all([
            loadCatalog(),
            loadDiscounts(),
        ]);

        // clear lingering data from past order sessions
        await deleteOrder();

        // add all bundles
        for (const cartBundle of cart.bundles) {
            await replayBundle(cartBundle, catalog);
        }

        // set discount if selected
        if (cart.discountId !== null) {
            const dto = discountDtos.find((d) => d.id === cart.discountId);

            if (dto) {
                await setOrderDiscount(dto);
            }
        }

        // load the summary of the current order from the backend, then use it to compare with the local cart
        const summary = await getOrderInfo();

        if (!summary.complete || summary.size !== cart.bundles.length) {
            throw new Error("The order could not be verified before placing. Please retry.");
        }

        await finalizeOrder();

        clearCart(); // clears the local cart

        return {displayNumber: generateDisplayNumber()};
    },
};
