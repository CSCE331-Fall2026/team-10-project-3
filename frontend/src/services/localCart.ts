/**
 * Essentially, localCart.ts is for handling bundles
 * and order selections. Local only though.
 */

/**
 * -----------------------------------------------------
 * MANAGING CART
 */

//bundle types
export type BundleType = "Bowl" | "Plate" | "Bigger Plate";



/**
 * Represents one bundle in the customer's cart
 */
export interface CartBundle{
    id: number;
    type: BundleType;
    sides: string[];
    entrees: string[];
    drinks: string[];
    splitSides: boolean;
}


/**
 * Represents the entire person's order
 */

export interface LocalCart{
    nextBundleId: number;
    bundles: CartBundle[];

    // Allows assignment of a single discount, value will be null if no discount is used
    discountId: number | null;
}

//key for local storage
const KEY = "cart";



/**
 * Vs an empty cart
 * @returns empty cart
 */
function createNewCart(): LocalCart{
    return{
        nextBundleId: 1,
        bundles: [],
        discountId: null,
    };
}

/**
 * Gets the cart from local storage, or returns empty one if it has not been created yet
 * @returns current cart for customer
 */
export function getCart(): LocalCart{
    const cart = localStorage.getItem(KEY);
    //If the cart exists already in local storage, parse it to be LocalCart
    if(cart){
        return JSON.parse(cart) as LocalCart;
    }
    //Otherwise, create a new, empty cart and return it
    return createNewCart();
}

/**
 * Saves cart to local storage
 * @param cart cart to save
 */
function saveCart(cart: LocalCart){
    localStorage.setItem(KEY, JSON.stringify(cart));
}


/**
 * Clears the cart fully
 */
export function clearCart(){
    localStorage.removeItem(KEY);
}


/**
 *
 * -------------------------------------------------------------------------
 * MANAGING BUNDLES IN CART
 */


// how many entrees can a person select?
export const NUMBER_ENTREES: Record<BundleType, number> = {
    Bowl: 1,
    Plate: 2,
    "Bigger Plate": 3,
};

/**
 * Creates a new bundle and adds it to cart
 * @returns the id for the bundle
 */
export function createBundle(type: BundleType){
    const cart = getCart();

    const id = cart.nextBundleId;
    cart.nextBundleId += 1;

    cart.bundles.push({
        id,
        type,
        sides: [],
        entrees: [],
        drinks: [],
        splitSides: false
    });

    saveCart(cart);
    return id;
}

/**
 * @returns most recently created bundle
 */
export function getRecentBundleId(): number | undefined{
    return getCart().bundles.at(-1)?.id;
}


/**
 * Adds one entree to provided bundle
 * @param id represents current bundle id
 * @param entree name of the entree to add to bundle
 */
export function addEntree(id: number, entree: string){
    const cart = getCart();

    const bundle = cart.bundles.find(b => b.id === id);

    //if there is no bundle, cannot update entree
    if(!bundle){
        return;
    }

    //if you can still add
    if(bundle.entrees.length < NUMBER_ENTREES[bundle.type]){
        bundle.entrees.push(entree);
    }

    saveCart(cart);
}


/**
 * Removes one entree from provided bundle
 */
export function removeEntree(id: number, entree: string){
    const cart = getCart();

    const bundle = cart.bundles.find(b => b.id === id);

    if(!bundle) {
        return;
    }

    const idx = bundle.entrees.indexOf(entree);

    if(idx !== -1){
        bundle.entrees.splice(idx, 1);
    }
    saveCart(cart);
}


/**
 * Adds a side to the bundle
 * @param id id of the bundle to add to
 * @param side string of side to add
 */
export function addSide(id: number, side: string){
    const cart = getCart();

    const bundle = cart.bundles.find(b => b.id === id);
    
    if(!bundle){
        return;
    }

    if(bundle.sides.length < 2 && !bundle.sides.includes(side)){
        bundle.sides.push(side);
    }

    bundle.splitSides = bundle.sides.length === 2;

    saveCart(cart);
}

/**
 * Removes a side from the bundle
 * @param id id of the bundle to add to
 * @param side string of side to remove
 */
export function removeSide(id: number, side: string){
    const cart = getCart();

    const bundle = cart.bundles.find(b => b.id === id);
    if(!bundle){
        return;
    }

    bundle.sides = bundle.sides.filter(s => s !== side);

    bundle.splitSides = bundle.sides.length === 2;

    saveCart(cart);

}


/**
 * Adds a drink to the provided bundle
 * @param id id referring to the bundle
 * @param drink string of the name of the drink to add
 */
export function addDrink(id: number, drink: string){
    const cart = getCart();

    const bundle = cart.bundles.find(b => b.id === id);

    if(!bundle){
        return;
    }

    bundle.drinks.push(drink);

    saveCart(cart);
}

/**
 * Removes a drink from the provided bundle
 * @param id id referring to the bundle
 * @param drink string of the name of the drink to remove
 */
export function removeDrink(id: number, drink: string){
    const cart = getCart();

    const bundle = cart.bundles.find(b => b.id === id);

    if(!bundle){
        return;
    }

    const idx = bundle.drinks.indexOf(drink);
    if(idx !== -1){
        bundle.drinks.splice(idx, 1);
    }

    saveCart(cart);
}

/**
 * Gets an existing bundle by ID
 * @param id id of the bundle to retrieve
 * @returns the bundle, or undefined if not found
 */
export function getBundle(id: number): CartBundle | undefined{
    const cart = getCart();

    return cart.bundles.find(b => b.id === id);
}

/**
 * Removes an existing bundle by ID
 * @param id id of the bundle to remove
 */
export function removeBundle(id: number){
    const cart = getCart();

    cart.bundles = cart.bundles.filter(b => b.id !== id);


    saveCart(cart);
}

/**
 * Applies a discount to the cart, or removes current discount when null is passed in.
 * Setting a discount does not add atop the previously applied discount, it replaces it.
 * @param discountId id of the discount to apply to cart, or null for removal
 */
export function setDiscount(discountId: number | null) {
    const cart = getCart();
    cart.discountId = discountId;
    saveCart(cart);
}

/**
 * Checks if a bundle is complete based on the number of entrees and sides it contains
 * @param bundle bundle being checked for completion
 * @returns true if bundle's entrees equal the expected amount and it has at least one side.
 */
export function isBundleComplete(bundle: CartBundle): boolean {
    return (
        bundle.entrees.length == NUMBER_ENTREES[bundle.type] && bundle.sides.length >= 1
    );
}