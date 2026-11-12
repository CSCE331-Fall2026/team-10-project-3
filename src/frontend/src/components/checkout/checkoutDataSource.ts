import type {
  CheckoutOrder,
  PlacedOrder,
} from "./checkoutTypes";

import type {
  BackendDiscountDto,
  BackendOrderBundleDto,
  BackendOrderSummaryDto,
  BackendPlacedOrderDto,
} from "./checkoutDtos";

import {
  mapCheckoutOrderDto,
  mapPlacedOrderDto,
} from "./checkoutMappers";

export interface CheckoutDataSource {
  getOrder(): Promise<CheckoutOrder>;

  removeBundle(
    bundleId: number,
  ): Promise<CheckoutOrder>;

  selectDiscount(
    discountId: number,
    selected: boolean,
  ): Promise<CheckoutOrder>;

  placeOrder(): Promise<PlacedOrder>;
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ??
  "http://localhost:8081"
).replace(/\/+$/, "");

function createEndpoint(
  path: string,
): string {
  const normalizedPath =
    path.startsWith("/")
      ? path
      : `/${path}`;

  return `${API_BASE_URL}${normalizedPath}`;
}

async function getResponseError(
  response: Response,
): Promise<string> {
  const defaultMessage =
    `Request failed with status ${response.status}`;

  try {
    const responseText =
      await response.text();

    if (!responseText.trim()) {
      return defaultMessage;
    }

    try {
      const responseBody =
        JSON.parse(responseText) as {
          message?: unknown;
          error?: unknown;
        };

      if (
        typeof responseBody.message ===
        "string"
      ) {
        return responseBody.message;
      }

      if (
        typeof responseBody.error ===
        "string"
      ) {
        return responseBody.error;
      }
    } catch {
      return responseText;
    }

    return defaultMessage;
  } catch {
    return defaultMessage;
  }
}

async function sendRequest(
  path: string,
  options?: RequestInit,
): Promise<Response> {
  const hasBody =
    options?.body !== undefined &&
    options.body !== null;

  const response = await fetch(
    createEndpoint(path),
    {
      credentials: "include",
      ...options,

      headers: {
        Accept: "application/json",

        ...(hasBody
          ? {
              "Content-Type":
                "application/json",
            }
          : {}),

        ...options?.headers,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      await getResponseError(response),
    );
  }

  return response;
}

async function requestJson<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response =
    await sendRequest(path, options);

  const responseText =
    await response.text();

  if (!responseText.trim()) {
    throw new Error(
      `The backend returned an empty response for ${path}.`,
    );
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new Error(
      `The backend returned invalid JSON for ${path}.`,
    );
  }
}

/*
 * Spring may serialize ResponseEntity<String> as plain text
 * instead of a JSON string. This handles either format.
 */
async function requestString(
  path: string,
  options?: RequestInit,
): Promise<string> {
  const response =
    await sendRequest(path, options);

  const responseText =
    await response.text();

  if (!responseText.trim()) {
    return "";
  }

  try {
    const parsed =
      JSON.parse(responseText) as unknown;

    if (typeof parsed === "string") {
      return parsed;
    }
  } catch {
    // The response is plain text.
  }

  return responseText;
}

async function requestOptionalJson<T>(
  path: string,
  options?: RequestInit,
): Promise<T | null> {
  const response = await fetch(
    createEndpoint(path),
    {
      credentials: "include",
      ...options,

      headers: {
        Accept: "application/json",

        ...(options?.body
          ? {
              "Content-Type":
                "application/json",
            }
          : {}),

        ...options?.headers,
      },
    },
  );

  if (
    response.status === 204 ||
    response.status === 404
  ) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      await getResponseError(response),
    );
  }

  const responseText =
    await response.text();

  if (!responseText.trim()) {
    return null;
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new Error(
      `The backend returned invalid JSON for ${path}.`,
    );
  }
}

async function requestText(
  path: string,
  options?: RequestInit,
): Promise<string> {
  const response =
    await sendRequest(path, options);

  return response.text();
}

async function loadBundle(
  bundleId: number,
): Promise<BackendOrderBundleDto> {
  const encodedBundleId =
    encodeURIComponent(bundleId);

  const [
    type,
    price,
    complete,
    entrees,
    sides,
    drinks,
  ] = await Promise.all([
    requestString(
      `/orders/bundles/${encodedBundleId}/type`,
    ),

    requestJson<string | number>(
      `/orders/bundles/${encodedBundleId}/price`,
    ),

    requestJson<boolean>(
      `/orders/bundles/${encodedBundleId}/complete`,
    ),

    requestJson<string[]>(
      `/orders/bundles/${encodedBundleId}/entrees`,
    ),

    requestJson<string[]>(
      `/orders/bundles/${encodedBundleId}/sides`,
    ),

    requestJson<string[]>(
      `/orders/bundles/${encodedBundleId}/drinks`,
    ),
  ]);

  return {
    id: bundleId,
    type,
    price,
    complete,
    entrees,
    sides,
    drinks,
  };
}

async function loadCurrentDiscount():
Promise<BackendDiscountDto | null> {
  return requestOptionalJson<BackendDiscountDto>(
    "/orders/discounts",
  );
}

async function loadAvailableDiscounts():
Promise<BackendDiscountDto[]> {
  const discounts =
    await requestOptionalJson<
      BackendDiscountDto[]
    >("/orders/discounts/load");

  return discounts ?? [];
}

async function loadCheckoutOrder():
Promise<CheckoutOrder> {
  const summary =
    await requestJson<BackendOrderSummaryDto>(
      "/orders",
    );

  const [
    bundles,
    availableDiscounts,
    currentDiscount,
  ] = await Promise.all([
    /*
     * Use the real IDs returned by the backend instead
     * of assuming they are sequential.
     */
    Promise.all(
      summary.bundleIds.map(loadBundle),
    ),

    loadAvailableDiscounts(),

    loadCurrentDiscount(),
  ]);

  return mapCheckoutOrderDto(
    summary,
    bundles,
    availableDiscounts,
    currentDiscount,
  );
}

function generateDisplayNumber(): number {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues ===
      "function"
  ) {
    const values = new Uint32Array(1);

    crypto.getRandomValues(values);

    return values[0] % 1000;
  }

  return Date.now() % 1000;
}

export const kotlinCheckoutDataSource:
CheckoutDataSource = {
  getOrder(): Promise<CheckoutOrder> {
    return loadCheckoutOrder();
  },

  async removeBundle(
    bundleId: number,
  ): Promise<CheckoutOrder> {
    await requestText(
      `/orders/bundles/${encodeURIComponent(
        bundleId,
      )}`,
      {
        method: "DELETE",
      },
    );

    return loadCheckoutOrder();
  },

  async selectDiscount(
    discountId: number,
    selected: boolean,
  ): Promise<CheckoutOrder> {
    if (!selected) {
      await requestText(
        "/orders/discounts",
        {
          method: "DELETE",
        },
      );

      return loadCheckoutOrder();
    }

    /*
     * The backend expects the complete Discount object.
     */
    const availableDiscounts =
      await loadAvailableDiscounts();

    const selectedDiscount =
      availableDiscounts.find(
        (discount) =>
          discount.id === discountId,
      );

    if (!selectedDiscount) {
      throw new Error(
        "The selected discount is no longer available.",
      );
    }

    await requestText(
      "/orders/discounts",
      {
        method: "PUT",

        body: JSON.stringify(
          selectedDiscount,
        ),
      },
    );

    return loadCheckoutOrder();
  },

  async placeOrder():
  Promise<PlacedOrder> {
    const responseText =
      await requestText(
        "/orders",
        {
          method: "POST",
        },
      );

    if (responseText.trim()) {
      try {
        const dto =
          JSON.parse(
            responseText,
          ) as BackendPlacedOrderDto;

        const placedOrder =
          mapPlacedOrderDto(dto);

        return {
          ...placedOrder,

          displayNumber:
            placedOrder.displayNumber ??
            generateDisplayNumber(),
        };
      } catch {
        // The current endpoint does not promise JSON.
      }
    }

    return {
      displayNumber:
        generateDisplayNumber(),
    };
  },
};