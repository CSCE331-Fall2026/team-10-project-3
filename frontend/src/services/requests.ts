
/**
 * 
 * @param type string describing bundle type
 * @returns bundle id and type of bundle packaged as json
 */
export async function createBundle(type: string){
    const response = await fetch("http://localhost:8081/orders/bundles", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({type})
    });

    if(!response.ok){
        throw new Error("Failed to create bundle");
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}


/**
 * Gets the number of bundles in an order
 * @return number of bundles
 */
export async function getBundleCount() {
    const response = await fetch(`http://localhost:8081/orders`);
    if (!response.ok) {
        throw new Error("Failed to get order");
    }
    const order = await response.json();
    return order.size;
}

/**
 * Gets a list of Bundle Ids
 * @return list of Bundle Ids
 */
export async function getBundleIds() {
    const response = await fetch(`http://localhost:8081/orders`);
    if (!response.ok) {
        throw new Error("Failed to get order");
    }
    const order = await response.json();
    return order.bundleIds;
}

async function getCurrentBundleId() {
    const count = await getBundleCount();
    return count - 1;
}

/**
 * Adds a side to a bundle.
 * @param bundleId index of the bundle
 * @param name side name
 */
export async function addSide (bundleId: number, name: string) {
    const response = await fetch(`http://localhost:8081/orders/bundles/${bundleId}/sides`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({name})
    });
    if (!response.ok) {
        throw new Error("Failed to add side");
    }
}

/**
 * Adds an entree to a bundle.
 * @param bundleId index of the bundle
 * @param name entree name
 */
export async function addEntree(bundleId: number, name: string) {
    const response = await fetch(`http://localhost:8081/orders/bundles/${bundleId}/entrees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({name})
    });
    if (!response.ok) {
        throw new Error("Failed to add entree");
    }
}

/**
 * Removes an entree from a bundle.
 * @param bundleId index of the bundle
 * @param name entree name
 */
export async function removeEntree(bundleId: number, name: string) {
    const response = await fetch(`http://localhost:8081/orders/bundles/${bundleId}/entrees`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({name})
    });
    if (!response.ok) {
        throw new Error("Failed to remove an entree");
    }
}