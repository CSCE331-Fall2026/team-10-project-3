export type MenuItemStatus = "ACTIVE" | "INACTIVE";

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

export interface OrderItem {
  /**
   * ID of the order/cart line.
   *
   * This is not necessarily the same as menuItemId.
   */
  id: number;

  /**
   * References menu_item.id.
   */
  menuItemId: number;

  name: string;
  category: string;
  quantity: number;

  /**
   * Base menu item price when it was added to the order.
   */
  basePriceCents: number;

  /**
   * Premium upcharge actually applied to this order line.
   *
   * This may be zero even if the menu item has a possible
   * premium upcharge.
   */
  premiumUpchargeCents: number;

  /**
   * Server-calculated line total, including quantity,
   * selected modifiers, and any applicable upcharge.
   */
  totalPriceCents: number;

  /**
   * Determines whether the item can still be ordered.
   */
  available: boolean;

  imageUrl?: string;
  modifiers: OrderModifier[];
}

export interface SelectableOrderOption {
  id: number;
  label: string;
  description?: string;
  selected: boolean;
  available: boolean;
}

export interface OrderTotals {
  subtotalCents: number;
  taxCents: number;
  rewardDiscountCents: number;
  discountCents: number;
  totalCents: number;
}

export interface CheckoutOrder {
  id: number;
  items: OrderItem[];
  rewards: SelectableOrderOption[];
  discounts: SelectableOrderOption[];
  totals: OrderTotals;
}

export interface PlacedOrder {
  orderId: number;
  displayNumber: number;
}