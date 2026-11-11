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
}

/*
 * This DTO is assembled by the frontend from the individual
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
 * Used by:
 * GET    /orders/discounts
 * PUT    /orders/discounts
 * GET    /orders/discounts/load
 */
export interface BackendDiscountDto {
  id: number;
  name: string;
  type: string;
  value: string | number;
}

/*
 * POST /orders has no documented response body, but this allows
 * the frontend to use IDs if the backend returns them later.
 */
export interface BackendPlacedOrderDto {
  orderId?: number;
  displayNumber?: number;
  id?: number;
}