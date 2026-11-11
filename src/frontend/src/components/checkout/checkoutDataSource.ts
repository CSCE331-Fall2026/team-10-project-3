import type {
  CheckoutOrder,
  PlacedOrder,
} from "./checkoutTypes";

import type {
  KotlinOrderDto,
  KotlinPlacedOrderDto,
} from "./checkoutDtos";

import {
  mapCheckoutOrderDto,
  mapPlacedOrderDto,
} from "./checkoutMappers";

export interface CheckoutDataSource {
  getOrder(): Promise<CheckoutOrder>;

  updateItemQuantity(
    orderItemId: number,
    quantity: number,
  ): Promise<CheckoutOrder>;

  removeItem(
    orderItemId: number,
  ): Promise<CheckoutOrder>;

  selectReward(
    rewardId: number,
    selected: boolean,
  ): Promise<CheckoutOrder>;

  selectDiscount(
    discountId: number,
    selected: boolean,
  ): Promise<CheckoutOrder>;

  placeOrder(): Promise<PlacedOrder>;
}

async function request<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(endpoint, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const responseBody = (await response.json()) as {
        message?: string;
      };

      if (responseBody.message) {
        message = responseBody.message;
      }
    } catch {
      // Keep the default status-based message when the
      // response does not contain JSON.
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const kotlinCheckoutDataSource: CheckoutDataSource =
  {
    async getOrder(): Promise<CheckoutOrder> {
      const dto = await request<KotlinOrderDto>(
        "/api/TODO/order",
      );

      return mapCheckoutOrderDto(dto);
    },

    async updateItemQuantity(
      orderItemId: number,
      quantity: number,
    ): Promise<CheckoutOrder> {
      const dto = await request<KotlinOrderDto>(
        `/api/TODO/order/items/${orderItemId}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            quantity,
          }),
        },
      );

      return mapCheckoutOrderDto(dto);
    },

    async removeItem(
      orderItemId: number,
    ): Promise<CheckoutOrder> {
      const dto = await request<KotlinOrderDto>(
        `/api/TODO/order/items/${orderItemId}`,
        {
          method: "DELETE",
        },
      );

      return mapCheckoutOrderDto(dto);
    },

    async selectReward(
      rewardId: number,
      selected: boolean,
    ): Promise<CheckoutOrder> {
      const dto = await request<KotlinOrderDto>(
        "/api/TODO/order/reward",
        {
          method: "POST",
          body: JSON.stringify({
            rewardId,
            selected,
          }),
        },
      );

      return mapCheckoutOrderDto(dto);
    },

    async selectDiscount(
      discountId: number,
      selected: boolean,
    ): Promise<CheckoutOrder> {
      const dto = await request<KotlinOrderDto>(
        "/api/TODO/order/discount",
        {
          method: "POST",
          body: JSON.stringify({
            discountId,
            selected,
          }),
        },
      );

      return mapCheckoutOrderDto(dto);
    },

    async placeOrder(): Promise<PlacedOrder> {
      const dto =
        await request<KotlinPlacedOrderDto>(
          "/api/TODO/order/place",
          {
            method: "POST",
          },
        );

      return mapPlacedOrderDto(dto);
    },
  };