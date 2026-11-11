import type {
  CheckoutDataSource,
} from "./checkoutDataSource";

import type {
  CheckoutOrder,
  PlacedOrder,
} from "./checkoutTypes";

const initialMockOrder: CheckoutOrder = {
  complete: true,
  size: 3,

  bundles: [
    {
      id: 0,
      bundleType: "Bowl",
      priceCents: 1090,
      complete: true,

      entrees: [
        "Orange Chicken",
      ],

      sides: [
        "Chow Mein",
      ],

      drinks: [],
    },
    {
      id: 1,
      bundleType: "Plate",
      priceCents: 1240,
      complete: true,

      entrees: [
        "Beijing Beef",
        "Broccoli Beef",
      ],

      sides: [
        "Fried Rice",
      ],

      drinks: [],
    },
    {
      id: 2,
      bundleType: "Bigger Plate",
      priceCents: 1390,
      complete: true,

      entrees: [
        "Honey Walnut Shrimp",
        "Kung Pao Chicken",
        "Grilled Teriyaki Chicken",
      ],

      sides: [
        "Super Greens",
      ],

      drinks: [
        "Medium Fountain Drink",
      ],
    },
  ],

  discounts: [
    {
      id: 401,
      name: "10% Off",
      description:
        "Save 10% on your current order.",
      selected: false,
    },
    {
      id: 402,
      name: "$5 Off",
      description:
        "Save $5 on eligible orders.",
      selected: false,
    },
  ],

  totalCents: 3720,
};

let mockOrder: CheckoutOrder =
  structuredClone(initialMockOrder);

function wait(
  duration = 250,
): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, duration);
  });
}

function copyOrder(): CheckoutOrder {
  return structuredClone(mockOrder);
}

function getSelectedDiscountAmount(
  subtotalCents: number,
): number {
  const selectedDiscount =
    mockOrder.discounts.find(
      (discount) => discount.selected,
    );

  if (!selectedDiscount) {
    return 0;
  }

  switch (selectedDiscount.id) {
    case 401:
      return Math.round(
        subtotalCents * 0.1,
      );

    case 402:
      return Math.min(
        500,
        subtotalCents,
      );

    default:
      return 0;
  }
}

function recalculateMockOrder():
CheckoutOrder {
  const subtotalCents =
    mockOrder.bundles.reduce(
      (total, bundle) =>
        total + bundle.priceCents,
      0,
    );

  const discountCents =
    getSelectedDiscountAmount(
      subtotalCents,
    );

  const bundlesComplete =
    mockOrder.bundles.length > 0 &&
    mockOrder.bundles.every(
      (bundle) => bundle.complete,
    );

  mockOrder = {
    ...mockOrder,

    complete: bundlesComplete,
    size: mockOrder.bundles.length,

    totalCents: Math.max(
      0,
      subtotalCents - discountCents,
    ),
  };

  return copyOrder();
}

export const mockCheckoutDataSource:
CheckoutDataSource = {
  async getOrder():
  Promise<CheckoutOrder> {
    await wait();

    return recalculateMockOrder();
  },

  async removeBundle(
    bundleId: number,
  ): Promise<CheckoutOrder> {
    await wait();

    const bundleExists =
      mockOrder.bundles.some(
        (bundle) =>
          bundle.id === bundleId,
      );

    if (!bundleExists) {
      throw new Error(
        "The selected bundle was not found.",
      );
    }

    mockOrder = {
      ...mockOrder,

      bundles:
        mockOrder.bundles.filter(
          (bundle) =>
            bundle.id !== bundleId,
        ),
    };

    return recalculateMockOrder();
  },

  async selectDiscount(
    discountId: number,
    selected: boolean,
  ): Promise<CheckoutOrder> {
    await wait();

    const discountExists =
      mockOrder.discounts.some(
        (discount) =>
          discount.id === discountId,
      );

    if (!discountExists) {
      throw new Error(
        "The selected discount was not found.",
      );
    }

    mockOrder = {
      ...mockOrder,

      discounts:
        mockOrder.discounts.map(
          (discount) => ({
            ...discount,

            /*
             * The backend supports only one
             * applied discount at a time.
             */
            selected:
              discount.id === discountId
                ? selected
                : false,
          }),
        ),
    };

    return recalculateMockOrder();
  },

  async placeOrder():
  Promise<PlacedOrder> {
    await wait(600);

    if (
      mockOrder.bundles.length === 0
    ) {
      throw new Error(
        "An empty order cannot be placed.",
      );
    }

    const incompleteBundle =
      mockOrder.bundles.find(
        (bundle) => !bundle.complete,
      );

    if (incompleteBundle) {
      throw new Error(
        `${incompleteBundle.bundleType} is incomplete. Add the required selections before placing the order.`,
      );
    }

    return {
      orderId: 501,
      displayNumber: 15,
    };
  },
};

/*
 * Optional utility for tests or Storybook stories that need to
 * restore the mock after mutating it.
 */
export function resetMockCheckoutOrder():
void {
  mockOrder =
    structuredClone(initialMockOrder);
}