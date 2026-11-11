export type KotlinMenuItemStatusDto =
  | "ACTIVE"
  | "INACTIVE";

/**
 * Matches the menu-item information returned by Kotlin.
 *
 * BigDecimal fields may be serialized as either JSON strings
 * or JSON numbers, depending on the Kotlin/Jackson setup.
 */
export interface KotlinMenuItemDto {
  id: number;
  name: string;
  category: string;
  price: string | number;
  premiumUpcharge: string | number;
  status: KotlinMenuItemStatusDto;
}

export interface KotlinOrderModifierDto {
  id: number;
  name: string;
  priceAdjustment?: string | number;
}

/**
 * This DTO requires an order/cart-line endpoint.
 *
 * The menu_item table alone does not contain quantity,
 * applied modifiers, applied premium upcharge, or line total.
 */
export interface KotlinOrderItemDto {
  /**
   * ID of the order/cart line.
   */
  id: number;

  /**
   * References menu_item.id.
   */
  menuItemId: number;

  name: string;
  category: string;
  quantity: number;

  basePrice: string | number;
  appliedPremiumUpcharge: string | number;
  totalPrice: string | number;

  /**
   * The server can derive this from menu_item.status.
   */
  available: boolean;

  imageUrl?: string;
  modifiers: KotlinOrderModifierDto[];
}

export interface KotlinSelectableOrderOptionDto {
  id: number;
  label: string;
  description?: string;
  selected: boolean;
  available: boolean;
}

export interface KotlinOrderTotalsDto {
  subtotal: string | number;
  tax: string | number;
  rewardDiscount: string | number;
  discount: string | number;
  total: string | number;
}

export interface KotlinOrderDto {
  id: number;
  items: KotlinOrderItemDto[];
  rewards: KotlinSelectableOrderOptionDto[];
  discounts: KotlinSelectableOrderOptionDto[];
  totals: KotlinOrderTotalsDto;
}

export interface KotlinPlacedOrderDto {
  orderId: number;
  displayNumber: number;
}