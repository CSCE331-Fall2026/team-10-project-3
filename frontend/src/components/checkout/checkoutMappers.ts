import type {
  CheckoutOrder,
  MenuItem,
  OrderBundle,
  PlacedOrder,
  SelectableDiscount,
} from "./checkoutTypes";

import type {
  BackendDiscountDto,
  BackendMenuItemDto,
  BackendOrderBundleDto,
  BackendOrderSummaryDto,
  BackendPlacedOrderDto,
} from "./checkoutDtos";

import {
  decimalMoneyToCents,
} from "./money";

export function mapMenuItemDto(
  dto: BackendMenuItemDto,
): MenuItem {
  return {
    id: dto.id,
    name: dto.name,
    category: dto.category,

    priceCents: decimalMoneyToCents(
      dto.price,
    ),

    premiumUpchargeCents:
      decimalMoneyToCents(
        dto.premiumUpcharge,
      ),

    status: dto.status,
  };
}

export function mapOrderBundleDto(
  dto: BackendOrderBundleDto,
): OrderBundle {
  return {
    id: dto.id,
    bundleType: dto.type,

    priceCents: decimalMoneyToCents(
      dto.price,
    ),

    complete: dto.complete,
    entrees: dto.entrees,
    sides: dto.sides,
    drinks: dto.drinks,
  };
}

function getDiscountDescription(
  dto: BackendDiscountDto,
): string {
  const normalizedType =
    dto.type.trim().toUpperCase();

  const numericValue = Number(dto.value);

  if (
    normalizedType.includes("PERCENT") &&
    Number.isFinite(numericValue)
  ) {
    return `${numericValue}% off`;
  }

  if (
    (
      normalizedType.includes("FIXED") ||
      normalizedType.includes("AMOUNT") ||
      normalizedType.includes("DOLLAR")
    ) &&
    Number.isFinite(numericValue)
  ) {
    return `${new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: "USD",
      },
    ).format(numericValue)} off`;
  }

  return `${dto.type}: ${dto.value}`;
}

export function mapDiscountDto(
  dto: BackendDiscountDto,
  selectedDiscountId?: number,
): SelectableDiscount {
  return {
    id: dto.id,
    name: dto.name,

    description:
      getDiscountDescription(dto),

    selected:
      dto.id === selectedDiscountId,
  };
}

export function mapCheckoutOrderDto(
  summary: BackendOrderSummaryDto,
  bundleDtos: BackendOrderBundleDto[],
  discountDtos: BackendDiscountDto[],
  currentDiscount: BackendDiscountDto | null,
): CheckoutOrder {
  const bundles =
    bundleDtos.map(mapOrderBundleDto);

  const subtotalCents =
    bundles.reduce(
      (total, bundle) =>
        total + bundle.priceCents,
      0,
    );

  return {
    complete: summary.complete,

    /*
     * bundleIds is safer than model.maxIndex when bundles
     * have been removed.
     */
    size: bundles.length,

    bundles,

    discounts: discountDtos.map(
      (discount) =>
        mapDiscountDto(
          discount,
          currentDiscount?.id,
        ),
    ),

    subtotalCents,

    totalCents: decimalMoneyToCents(
      summary.price,
    ),
  };
}

export function mapPlacedOrderDto(
  dto?: BackendPlacedOrderDto | null,
): PlacedOrder {
  if (!dto) {
    return {};
  }

  const orderId =
    dto.orderId ?? dto.id;

  const rawDisplayNumber =
    dto.displayNumber ?? orderId;

  return {
    orderId,

    displayNumber:
      rawDisplayNumber === undefined
        ? undefined
        : rawDisplayNumber % 1000,
  };
}