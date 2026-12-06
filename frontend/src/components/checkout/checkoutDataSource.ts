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
    ""
).replace(/\/+$/, "");

/**
 * Builds an endpoint URL from the configured base URL and request path.
 *
 * @param path - The backend request path.
 * @returns The URL to pass to fetch.
 */
function createEndpoint(
    path: string,
): string {
    const normalizedPath =
        path.startsWith("/")
            ? path
            : `/${path}`;

    return `${API_BASE_URL}${normalizedPath}`;
}


/**
 * Extracts a message from an unsuccessful response, with the status as a fallback.
 *
 * @param response - The unsuccessful HTTP response.
 * @returns A message describing the request failure.
 */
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


/**
 * Sends a checkout request and turns unsuccessful HTTP responses into errors.
 *
 * @param path - The backend request path.
 * @param options - Optional fetch settings for the request.
 * @returns The successful HTTP response.
 */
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


/**
 * Reads a required JSON response from a checkout endpoint.
 *
 * @param path - The backend request path.
 * @param options - Optional fetch settings for the request.
 * @returns The decoded response body.
 */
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


/**
 * Reads a string from an endpoint that may return JSON or plain text.
 *
 * @param path - The backend request path.
 * @param options - Optional fetch settings for the request.
 * @returns The response string, or an empty string for an empty body.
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


/**
 * Reads JSON from an endpoint where a missing or empty response is valid.
 *
 * @param path - The backend request path.
 * @param options - Optional fetch settings for the request.
 * @returns The decoded response body, or null when it is absent.
 */
async function requestOptionalJson<T>(
    path: string,
    options?: RequestInit,
): Promise<T | null> {
    const response = await fetch(
        createEndpoint(path),
        {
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


/**
 * Sends a checkout request and reads its body as text.
 *
 * @param path - The backend request path.
 * @param options - Optional fetch settings for the request.
 * @returns The response text.
 */
async function requestText(
    path: string,
    options?: RequestInit,
): Promise<string> {
    const response =
        await sendRequest(path, options);

    return response.text();
}


/**
 * Loads a bundle’s price, completion status, and selections from the backend.
 *
 * @param bundleId - The ID of the bundle to load.
 * @returns The assembled backend bundle data.
 */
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


/**
 * Reads the discount currently applied to the order.
 *
 * @returns The applied discount, or null when there is none.
 */
async function loadCurrentDiscount():
    Promise<BackendDiscountDto | null> {
    return requestOptionalJson<BackendDiscountDto>(
        "/orders/discounts",
    );
}


/**
 * Loads the backend discount catalog.
 *
 * @returns The available discounts, or an empty list when there are none.
 */
async function loadAvailableDiscounts():
    Promise<BackendDiscountDto[]> {
    const discounts =
        await requestOptionalJson<
            BackendDiscountDto[]
        >("/orders/discounts/load");

    return discounts ?? [];
}


/**
 * Loads the order summary, bundles, and discounts needed to display checkout.
 *
 * @returns The order in the checkout view’s format.
 */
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


/**
 * Generates a fallback number for an order confirmation.
 *
 * @returns A number from 0 to 999.
 */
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
    /**
     * Loads the backend’s current order for checkout.
     *
     * @returns The current checkout order.
     */
    getOrder(): Promise<CheckoutOrder> {
        return loadCheckoutOrder();
    },

    /**
     * Removes a bundle and reloads the order shown at checkout.
     *
     * @param bundleId - The ID of the bundle to remove.
     * @returns The updated checkout order.
     */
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

    /**
     * Applies or clears a backend order discount and reloads checkout.
     *
     * @param discountId - The ID of the discount to apply.
     * @param selected - Whether to apply the discount or clear it.
     * @returns The updated checkout order.
     */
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

    /**
     * Submits the order and provides a fallback display number when necessary.
     *
     * @returns The order confirmation details.
     */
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