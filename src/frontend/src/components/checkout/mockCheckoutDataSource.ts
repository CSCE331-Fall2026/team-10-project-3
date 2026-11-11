import type { CheckoutDataSource } from "./checkoutDataSource";

import type {
  CheckoutOrder,
  PlacedOrder,
} from "./checkoutTypes";

let mockOrder: CheckoutOrder = {
  id: 1,

  items: [
    {
      id: 101,
      menuItemId: 1001,
      name: "Placeholder Entree",
      category: "ENTREE",
      quantity: 1,
      basePriceCents: 1099,
      premiumUpchargeCents: 150,
      totalPriceCents: 1249,
      available: true,
      modifiers: [
        {
          id: 201,
          name: "Regular",
        },
        {
          id: 202,
          name: "Premium option",
        },
        {
          id: 203,
          name: "Sauce option",
        },
      ],
    },
    {
      id: 102,
      menuItemId: 1002,
      name: "Placeholder Side",
      category: "SIDE",
      quantity: 2,
      basePriceCents: 700,
      premiumUpchargeCents: 0,
      totalPriceCents: 1400,
      available: true,
      modifiers: [
        {
          id: 204,
          name: "Base option",
        },
      ],
    },
    {
      id: 103,
      menuItemId: 1003,
      name: "Unavailable Example",
      category: "DRINK",
      quantity: 1,
      basePriceCents: 300,
      premiumUpchargeCents: 0,
      totalPriceCents: 300,
      available: false,
      modifiers: [],
    },
  ],

  rewards: [
    {
      id: 301,
      label: "$5 reward",
      description: "Placeholder available reward",
      selected: false,
      available: true,
    },
  ],

  discounts: [
    {
      id: 401,
      label: "Example discount",
      description: "Placeholder 10% discount",
      selected: false,
      available: true,
    },
  ],

  totals: {
    subtotalCents: 2949,
    taxCents: 243,
    rewardDiscountCents: 0,
    discountCents: 0,
    totalCents: 3192,
  },
};

function wait(duration = 250): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, duration);
  });
}

function copyOrder(): CheckoutOrder {
  return structuredClone(mockOrder);
}

function recalculateMockOrder(): CheckoutOrder {
  const subtotalCents = mockOrder.items.reduce(
    (total, item) =>
      total + item.totalPriceCents,
    0,
  );

  const rewardSelected = mockOrder.rewards.some(
    (reward) => reward.selected,
  );

  const discountSelected =
    mockOrder.discounts.some(
      (discount) => discount.selected,
    );

  const rewardDiscountCents = rewardSelected
    ? Math.min(500, subtotalCents)
    : 0;

  const discountCents = discountSelected
    ? Math.round(subtotalCents * 0.1)
    : 0;

  const taxableCents = Math.max(
    0,
    subtotalCents -
      rewardDiscountCents -
      discountCents,
  );

  const taxCents = Math.round(
    taxableCents * 0.0825,
  );

  mockOrder = {
    ...mockOrder,
    totals: {
      subtotalCents,
      taxCents,
      rewardDiscountCents,
      discountCents,
      totalCents: taxableCents + taxCents,
    },
  };

  return copyOrder();
}

export const mockCheckoutDataSource: CheckoutDataSource =
  {
    async getOrder(): Promise<CheckoutOrder> {
      await wait();

      return recalculateMockOrder();
    },

    async updateItemQuantity(
      orderItemId: number,
      quantity: number,
    ): Promise<CheckoutOrder> {
      await wait();

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error(
          "Quantity must be a positive whole number.",
        );
      }

      const targetItem = mockOrder.items.find(
        (item) => item.id === orderItemId,
      );

      if (!targetItem) {
        throw new Error("Order item was not found.");
      }

      if (!targetItem.available) {
        throw new Error(
          `${targetItem.name} is no longer available.`,
        );
      }

      mockOrder = {
        ...mockOrder,

        items: mockOrder.items.map((item) => {
          if (item.id !== orderItemId) {
            return item;
          }

          const unitTotalCents =
            item.quantity > 0
              ? Math.round(
                  item.totalPriceCents /
                    item.quantity,
                )
              : item.basePriceCents +
                item.premiumUpchargeCents;

          return {
            ...item,
            quantity,
            totalPriceCents:
              unitTotalCents * quantity,
          };
        }),
      };

      return recalculateMockOrder();
    },

    async removeItem(
      orderItemId: number,
    ): Promise<CheckoutOrder> {
      await wait();

      const itemExists = mockOrder.items.some(
        (item) => item.id === orderItemId,
      );

      if (!itemExists) {
        throw new Error("Order item was not found.");
      }

      mockOrder = {
        ...mockOrder,

        items: mockOrder.items.filter(
          (item) => item.id !== orderItemId,
        ),
      };

      return recalculateMockOrder();
    },

    async selectReward(
      rewardId: number,
      selected: boolean,
    ): Promise<CheckoutOrder> {
      await wait();

      mockOrder = {
        ...mockOrder,

        rewards: mockOrder.rewards.map(
          (reward) => ({
            ...reward,

            selected:
              reward.id === rewardId
                ? selected
                : false,
          }),
        ),
      };

      return recalculateMockOrder();
    },

    async selectDiscount(
      discountId: number,
      selected: boolean,
    ): Promise<CheckoutOrder> {
      await wait();

      mockOrder = {
        ...mockOrder,

        discounts: mockOrder.discounts.map(
          (discount) => ({
            ...discount,

            selected:
              discount.id === discountId
                ? selected
                : false,
          }),
        ),
      };

      return recalculateMockOrder();
    },

    async placeOrder(): Promise<PlacedOrder> {
      await wait(600);

      if (mockOrder.items.length === 0) {
        throw new Error(
          "An empty order cannot be placed.",
        );
      }

      const unavailableItem =
        mockOrder.items.find(
          (item) => !item.available,
        );

      if (unavailableItem) {
        throw new Error(
          `${unavailableItem.name} is no longer available. Remove it before placing the order.`,
        );
      }

      return {
        orderId: 501,
        displayNumber: 15,
      };
    },
  };