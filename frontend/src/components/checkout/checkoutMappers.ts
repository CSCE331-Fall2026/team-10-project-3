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

/**
 * Converts a backend menu item to the checkout view’s format.
 *
 * @param dto - The backend menu item.
 * @returns The menu item with its price and upcharge in cents.
 */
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


/**
 * Converts a backend bundle to the checkout view’s format.
 *
 * @param dto - The backend bundle.
 * @returns The bundle with its price in cents.
 */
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


/**
 * Formats the discount amount as a customer-facing description.
 *
 * @param dto - The backend discount.
 * @returns A percentage, currency, or fallback description.
 */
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


/**
 * Converts a backend discount and marks it selected when its ID matches the applied discount.
 *
 * @param dto - The backend discount.
 * @param selectedDiscountId - The ID of the applied discount, if present.
 * @returns The discount in the checkout view’s format.
 */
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


/**
 * Combines the backend order details into the model displayed at checkout.
 *
 * @param summary - The backend order summary and total.
 * @param bundleDtos - The bundles in the order.
 * @param discountDtos - The available discounts.
 * @param currentDiscount - The order’s applied discount, if present.
 * @returns The checkout order with its monetary values in cents.
 */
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


/**
 * Converts the backend order confirmation to the checkout view’s format.
 *
 * @param dto - The backend confirmation, if one was returned.
 * @returns The order ID and display number when available.
 */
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
