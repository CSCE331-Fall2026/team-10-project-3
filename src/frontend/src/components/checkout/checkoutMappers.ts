import type {
  CheckoutOrder,
  MenuItem,
  OrderItem,
  OrderModifier,
  PlacedOrder,
  SelectableOrderOption,
} from "./checkoutTypes";

import type {
  KotlinMenuItemDto,
  KotlinOrderDto,
  KotlinOrderItemDto,
  KotlinOrderModifierDto,
  KotlinPlacedOrderDto,
  KotlinSelectableOrderOptionDto,
} from "./checkoutDtos";

import { decimalMoneyToCents } from "./money";

export function mapMenuItemDto(
  dto: KotlinMenuItemDto,
): MenuItem {
  return {
    id: dto.id,
    name: dto.name,
    category: dto.category,
    priceCents: decimalMoneyToCents(dto.price),
    premiumUpchargeCents: decimalMoneyToCents(
      dto.premiumUpcharge,
    ),
    status: dto.status,
  };
}

export function mapOrderModifierDto(
  dto: KotlinOrderModifierDto,
): OrderModifier {
  return {
    id: dto.id,
    name: dto.name,
    priceAdjustmentCents:
      dto.priceAdjustment === undefined
        ? undefined
        : decimalMoneyToCents(
            dto.priceAdjustment,
          ),
  };
}

export function mapOrderItemDto(
  dto: KotlinOrderItemDto,
): OrderItem {
  return {
    id: dto.id,
    menuItemId: dto.menuItemId,
    name: dto.name,
    category: dto.category,
    quantity: dto.quantity,

    basePriceCents: decimalMoneyToCents(
      dto.basePrice,
    ),

    premiumUpchargeCents: decimalMoneyToCents(
      dto.appliedPremiumUpcharge,
    ),

    totalPriceCents: decimalMoneyToCents(
      dto.totalPrice,
    ),

    available: dto.available,
    imageUrl: dto.imageUrl,

    modifiers: dto.modifiers.map(
      mapOrderModifierDto,
    ),
  };
}

export function mapSelectableOrderOptionDto(
  dto: KotlinSelectableOrderOptionDto,
): SelectableOrderOption {
  return {
    id: dto.id,
    label: dto.label,
    description: dto.description,
    selected: dto.selected,
    available: dto.available,
  };
}

export function mapCheckoutOrderDto(
  dto: KotlinOrderDto,
): CheckoutOrder {
  return {
    id: dto.id,

    items: dto.items.map(mapOrderItemDto),

    rewards: dto.rewards.map(
      mapSelectableOrderOptionDto,
    ),

    discounts: dto.discounts.map(
      mapSelectableOrderOptionDto,
    ),

    totals: {
      subtotalCents: decimalMoneyToCents(
        dto.totals.subtotal,
      ),

      taxCents: decimalMoneyToCents(
        dto.totals.tax,
      ),

      rewardDiscountCents:
        decimalMoneyToCents(
          dto.totals.rewardDiscount,
        ),

      discountCents: decimalMoneyToCents(
        dto.totals.discount,
      ),

      totalCents: decimalMoneyToCents(
        dto.totals.total,
      ),
    },
  };
}

export function mapPlacedOrderDto(
  dto: KotlinPlacedOrderDto,
): PlacedOrder {
  return {
    orderId: dto.orderId,
    displayNumber: dto.displayNumber,
  };
}