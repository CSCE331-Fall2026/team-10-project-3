import type {
    BundleType,
    CartBundle,
    LocalCart,
} from "../../services/localCart"

const BASE_BUNDLE_PRICE_DOLLARS: Record<BundleType, number> = {
    Bowl: 8.5,
    Plate: 10.5,
    "Bigger Plate": 12.5,
};

const TAX_RATE = 0.0825;

const REQUIRED_ENTREES: Record<BundleType, number> = {
    Bowl: 1,
    Plate: 2,
    "Bigger Plate": 3,
};

const REQUIRED_SIDES = 1;

export function dollarsToCents(dollars: number): number {
    if (!Number.isFinite(dollars)) {
        return 0;
    }

    return Math.round(dollars * 100);
}

export function parseAmount(value: unknown): number {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : 0;
    }

    if (typeof value === "string") {
        const cleanedNumber = value.replace(/[^0-9.-]/g, "");
        const parsedNumber = Number.parseFloat(cleanedNumber);

        return Number.isFinite(parsedNumber) ? parsedNumber : 0;
    }

    return 0;
}

function formatDollars(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
}