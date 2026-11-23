const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
import type { BundleType } from "./localCart";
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
  removeBundle as removeLocalBundle
} from "./localCart";

export type MenuItem = {
  id: number; name: string; status: string;
  upcharge: number; price: number | null;
};

/**
 *
 * @param type BundleType describing bundle type
 * @returns bundle id of new bundle
 */
export async function createBundle(type: BundleType){
  return createLocalBundle(type);
}


/**
 * Removes specified bundle from localCart
 * @param id id for the bundle
 */
export function removeBundle(id: number){
    removeLocalBundle(id);
}

/**
 * Gets bundle at specified ID
 * @param id id for the bundle
 */
export function getBundle(id: number){
    return getLocalBundle(id);
}

/**
 * Gets a list of Bundle Ids
 * @return list of Bundle Ids
 */
export async function getBundleIds() {
  return getLocalCart().bundles.map(b => b.id);
}

/**
 * Get the id of the most recently created bundle
 * @returns id of the newest bundle
 */
export async function getCurrentBundleId() {
  return getRecentBundleId();
}

/**
 * Adds a side to a bundle.
 * @param bundleId index of the bundle
 * @param name side name
 */
export async function addSide(bundleId: number, name: string) {
  addLocalSide(bundleId, name);
}

/**
 * Adds an entree to a bundle.
 * @param bundleId index of the bundle
 * @param name entree name
 */
export async function addEntree(bundleId: number, name: string) {
  addLocalEntree(bundleId, name);
}

/**
 * Adds an drink to a bundle.
 * @param bundleId index of the bundle
 * @param name entree name
 */
export async function addDrink(bundleId: number, name: string) {
  addLocalDrink(bundleId, name);
}

/**
 * Remove a drink from a bundle.
 * @param bundleId index of the bundle
 * @param name entree name
 */
export async function removeDrink(bundleId: number, name: string) {
  removeLocalDrink(bundleId, name);
}

/**
 * Removes a side from a bundle.
 * @param bundleId index of the bundle
 * @param name entree name
 */
export async function removeSide(bundleId: number, name: string) {
  removeLocalSide(bundleId, name);
}

/**
 * Removes an entree from a bundle.
 * @param bundleId index of the bundle
 * @param name entree name
 */
export async function removeEntree(bundleId: number, name: string) {
  removeLocalEntree(bundleId, name);
}



/**
 * --------------------------------------------
 */

/**
 * Represents a single menu item from backend
 */

export interface MenuItem{
    id: number;
    name: string;
    status: string;
    upcharge: number;
    price: number | null;
}


/**
 * Gets menu items of a type
 */
export async function getMenuItems(type: string): Promise<MenuItem[]>{
    const response = await fetch(`/orders/load/${type}`);

    console.log(response.status);

    if(!response.ok){
        throw new Error("Failed to load menu items");
    }
    
    return await response.json();
}
