import type {BundleType} from "./localCart";
import {
    getCart as getLocalCart,
    createBundle as createLocalBundle,
    getRecentBundleId,
    addEntree as addLocalEntree,
    removeEntree as removeLocalEntree,
    addSide as addLocalSide,
    removeSide as removeLocalSide,
    addDrink as addLocalDrink,
    removeDrink as removeLocalDrink,
    getBundle as getLocalBundle,
    removeBundle as removeLocalBundle,
} from "./localCart";

/**
 * Creates a bundle in the local cart.
 *
 * @param type - BundleType describing bundle type.
 * @returns Bundle id of new bundle.
 */
export async function createBundle(type: BundleType) {
    return createLocalBundle(type);
}


/**
 * Removes specified bundle from localCart.
 *
 * @param id - Id for the bundle.
 */
export function removeBundle(id: number) {
    removeLocalBundle(id);
}


/**
 * Gets bundle at specified ID.
 *
 * @param id - Id for the bundle.
 * @returns The bundle, or undefined if it was not found.
 */
export function getBundle(id: number) {
    return getLocalBundle(id);
}


/**
 * Gets a list of Bundle Ids.
 *
 * @returns List of bundle IDs.
 */
export async function getBundleIds() {
    return getLocalCart().bundles.map((b) => b.id);
}


/**
 * Get the id of the most recently created bundle.
 *
 * @returns Id of the newest bundle.
 */
export async function getCurrentBundleId() {
    return getRecentBundleId();
}


/**
 * Adds a side to a bundle.
 *
 * @param bundleId - The ID of the bundle.
 * @param name - Side name.
 */
export async function addSide(bundleId: number, name: string) {
    addLocalSide(bundleId, name);
}


/**
 * Adds an entree to a bundle.
 *
 * @param bundleId - The ID of the bundle.
 * @param name - Entree name.
 */
export async function addEntree(bundleId: number, name: string) {
    addLocalEntree(bundleId, name);
}


/**
 * Adds a drink to a bundle.
 *
 * @param bundleId - The ID of the bundle.
 * @param name - The name of the drink to add.
 */
export async function addDrink(bundleId: number, name: string) {
    addLocalDrink(bundleId, name);
}


/**
 * Remove a drink from a bundle.
 *
 * @param bundleId - The ID of the bundle.
 * @param name - The name of the drink to remove.
 */
export async function removeDrink(bundleId: number, name: string) {
    removeLocalDrink(bundleId, name);
}


/**
 * Removes a side from a bundle.
 *
 * @param bundleId - The ID of the bundle.
 * @param name - The name of the side to remove.
 */
export async function removeSide(bundleId: number, name: string) {
    removeLocalSide(bundleId, name);
}


/**
 * Removes an entree from a bundle.
 *
 * @param bundleId - The ID of the bundle.
 * @param name - Entree name.
 */
export async function removeEntree(bundleId: number, name: string) {
    removeLocalEntree(bundleId, name);
}

/**
 * Represents a single menu item from backend
 */

export interface MenuItem {
    id: number;
    name: string;
    status: string;
    upcharge: number;
    price: number | null;
}

/**
 * Gets menu items of a type.
 *
 * @param type - The type of menu items to load.
 * @returns The menu items of the requested type.
 */
export async function getMenuItems(type: string): Promise<MenuItem[]> {
    const response = await fetch(
        `https://team10-backend-gisp.onrender.com/orders/load/${type}`,
    );

    console.log(response.status);

    if (!response.ok) {
        throw new Error("Failed to load menu items");
    }

    return await response.json();
}


/**
 * Gets the reward score of a user
 *
 * @param email - The email of the user to retrieve reward score for
 * @returns The reward score of the user
 */
export async function getRewardScore(email: string): Promise<number> {
    const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/orders/users/${encodeURIComponent(email)}/rewards`,
    );

    if (!response.ok) {
        throw new Error("Failed to load reward score");
    }

    return await response.json();
}

export interface Discount {
    id: number;
    name: string;
    type: string;
    value: number;
}

/**
 * Redeems a customer's reward and reloads their points balance.
 *
 * @param email - The customer's email address.
 * @param discountId - The discount ID selected by the wheel.
 * @returns The customer's updated reward points.
 */
export async function redeemReward(email: string, discountId: number) {
    const discountsCatalog = await fetch(`${import.meta.env.VITE_API_BASE_URL}/orders/discounts/load`);
    if (!discountsCatalog.ok) {
        throw new Error("Failed to load discounts");
    }

    const discounts: Discount[] = await discountsCatalog.json();
    const discount = discounts.find((item) => item.id === discountId);

    if (!discount) {
        throw new Error("Could not find provided discount");
    }
    const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/orders/users/${encodeURIComponent(email)}/rewards`,
        {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(discount),
        },
    );

    if (!response.ok) {
        throw new Error("Failed to redeem reward");
    }

    return getRewardScore(email);
}
