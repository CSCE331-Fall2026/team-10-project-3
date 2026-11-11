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

/*
 * Set VITE_API_BASE_URL in .env when necessary:
 *
 * VITE_API_BASE_URL=http://localhost:8081
 *
 * The localhost fallback connects directly to the currently
 * documented Spring Boot server.
 */
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ??
  "http://localhost:8081"
).replace(/\/+$/, "");

function createEndpoint(path: string): string {
  const normalizedPath =
    path.startsWith("/")
      ? path
      : `/${path}`;

  return `${API_BASE_URL}${normalizedPath}`;
}

async function getErrorMessage(
  response: Response,
): Promise<string> {
  const defaultMessage =
    `Request failed with status ${response.status}`;

  try {
    const responseText =
      await response.text();

    if (!responseText) {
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
      await getErrorMessage(response),
    );
  }

  return response;
}

async function requestJson<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await sendRequest(
    path,
    options,
  );

  const responseText =
    await response.text();

  if (!responseText.trim()) {
    throw new Error(
      `The backend returned an empty response for ${path}.`,
    );
  }

  return JSON.parse(responseText) as T;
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

  /*
   * A missing current discount may reasonably be represented by
   * either 204 No Content or 404 Not Found.
   */
  if (
    response.status === 204 ||
    response.status === 404
  ) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response),
    );
  }

  const responseText =
    await response.text();

  if (!responseText.trim()) {
    return null;
  }

  return JSON.parse(responseText) as T;
}

async function requestWithoutRequiredBody(
  path: string,
  options?: RequestInit,
): Promise<string> {
  const response = await sendRequest(
    path,
    options,
  );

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
    requestJson<string>(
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
  return requestJson<BackendDiscountDto[]>(
    "/orders/discounts/load",
  );
}

async function loadCheckoutOrder():
Promise<CheckoutOrder> {
  const summary =
    await requestJson<BackendOrderSummaryDto>(
      "/orders",
    );

  /*
   * The backend documentation describes bundleId as the index
   * assigned to a bundle and only exposes the number of bundles
   * in GET /orders. Therefore the integration loads bundle
   * indexes from 0 through size - 1.
   *
   * A future aggregate GET /orders response containing bundle IDs
   * would remove the need for these additional requests.
   */
  const bundleIds = Array.from(
    {
      length: summary.size,
    },
    (_, index) => index,
  );

  const [
    bundles,
    availableDiscounts,
    currentDiscount,
  ] = await Promise.all([
    Promise.all(
      bundleIds.map(loadBundle),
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

export const kotlinCheckoutDataSource:
CheckoutDataSource = {
  getOrder(): Promise<CheckoutOrder> {
    return loadCheckoutOrder();
  },

  async removeBundle(
    bundleId: number,
  ): Promise<CheckoutOrder> {
    await requestWithoutRequiredBody(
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
      await requestWithoutRequiredBody(
        "/orders/discounts",
        {
          method: "DELETE",
        },
      );

      return loadCheckoutOrder();
    }

    /*
     * PUT /orders/discounts expects the complete backend discount
     * object rather than only its ID.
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

    await requestWithoutRequiredBody(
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
      await requestWithoutRequiredBody(
        "/orders",
        {
          method: "POST",
        },
      );

    if (!responseText.trim()) {
      return mapPlacedOrderDto();
    }

    try {
      const dto =
        JSON.parse(
          responseText,
        ) as BackendPlacedOrderDto;

      return mapPlacedOrderDto(dto);
    } catch {
      /*
       * The documented endpoint does not promise JSON, so a
       * successful non-JSON response still means placement
       * succeeded.
       */
      return mapPlacedOrderDto();
    }
  },
};