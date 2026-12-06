export type MenuItemStatus =
    | "ACTIVE"
    | "INACTIVE";

export interface MenuItem {
    id: number;
    name: string;
    category: string;
    priceCents: number;
    premiumUpchargeCents: number;
    status: MenuItemStatus;
}

export interface OrderBundle {
    id: number;
    bundleType: string;
    priceCents: number;
    complete: boolean;

    entrees: string[];
    sides: string[];
    drinks: string[];
}

export interface SelectableDiscount {
    id: number;
    name: string;
    description: string;
    selected: boolean;
}

export interface CheckoutOrder {
    complete: boolean;
    size: number;

    bundles: OrderBundle[];
    discounts: SelectableDiscount[];

    /*
     * Calculated by adding the prices returned by each
     * bundle-price endpoint.
     */
    subtotalCents: number;

    /*
     * Authoritative price returned by GET /orders.
     */
    totalCents: number;
}

export interface PlacedOrder {
    orderId?: number;
    displayNumber?: number;
}