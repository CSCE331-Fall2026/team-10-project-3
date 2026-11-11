export type MenuItemStatus =
  | "ACTIVE"
  | "INACTIVE";

/*
 * These menu-item types can remain available for the menu and
 * bundle-configuration screens. Checkout itself now works with
 * OrderBundle instead of individual cart lines.
 */
export interface MenuItem {
  id: number;
  name: string;
  category: string;
  priceCents: number;
  premiumUpchargeCents: number;
  status: MenuItemStatus;
}

export interface OrderModifier {
  id: number;
  name: string;
  priceAdjustmentCents?: number;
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

  totalCents: number;
}

/*
 * POST /orders currently has no documented response body.
 * These values are optional so the frontend can also support a
 * future backend response containing an order ID or display number.
 */
export interface PlacedOrder {
  orderId?: number;
  displayNumber?: number;
}