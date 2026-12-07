import type {
    CheckoutOrder,
    PlacedOrder,
} from "./checkoutTypes";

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
