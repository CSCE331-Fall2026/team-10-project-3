export type BackendMenuItemStatusDto =
    | "ACTIVE"
    | "INACTIVE";

export interface BackendMenuItemDto {
    id: number;
    name: string;
    category: string;
    price: string | number;
    premiumUpcharge: string | number;
    status: BackendMenuItemStatusDto;
}

/*
 * Response from GET /orders.
 */
export interface BackendOrderSummaryDto {
    complete: boolean;
    price: string | number;
    size: number;
    bundleIds: number[];
}

/*
 * Assembled by the frontend from the individual
 * bundle endpoints.
 */
export interface BackendOrderBundleDto {
    id: number;
    type: string;
    price: string | number;
    complete: boolean;

    entrees: string[];
    sides: string[];
    drinks: string[];
}

/*
 * Matches the backend Discount JSON shape.
 */
export interface BackendDiscountDto {
    id: number;
    name: string;
    type: string;
    value: string | number;
}

/*
 * POST /orders currently returns no body. These properties
 * allow the frontend to support a response later without
 * requiring another rewrite.
 */
export interface BackendPlacedOrderDto {
    orderId?: number;
    displayNumber?: number;
    id?: number;
}
