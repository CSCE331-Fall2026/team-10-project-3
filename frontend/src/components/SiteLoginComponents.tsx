import {useState} from "react";
import ButtonLink from "./ButtonLink";

import {clearCart} from "../services/localCart";

const USERKEY = "user"

/**
 * A button for logging in and out based on your current login status.
 * @param param0 className allows additional styling to be used
 * @returns a login button if logged out, and a log out button if logged in
 */
export function LogInOutButton({className = ""}) {
    const [loggedIn, setLoggedIn] = useState<boolean>(loggedInLocally);

    const styling = `px-6 py-3 rounded-xl font-bold ${className} min-w-30 text-center`

    if (!loggedIn) {
        return (<ButtonLink
            text="Login"
            to="/login"
            className={styling}
        />);
    }

    return (
        <button
            type="button"
            className={styling}
            onClick={() => {
                localStorage.removeItem(USERKEY);
                clearCart();
                setLoggedIn(false);
                window.location.assign("/");
            }}
        >
            Log Out
        </button>
    );
}

type Customer = {
    id: number;
    email: string;
    role: string;
    rewardScore: number;
};

/**
 * Reads the role of a customer given their email
 * @param email customer email to read role from
 * @returns the role of the customer (customer, cashier, manager)
 */
export async function getCustomerRole(email: string): Promise<string> {
    const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/orders/users/${encodeURIComponent(email)}`,
    );

    if (!response.ok) {
        throw new Error("Failed to load customer info");
    }

    const customer = (await response.json()) as Customer;

    if (typeof customer.role !== "string") {
        throw new Error("Backend did not send a customer role");
    }

    return customer.role;
}


/**
 * Reads the customer's role from local storage.
 * @returns the currently logged in user's role, falls back to "customer" on failure
 */
export function getCurrentCustomerRole(): string {
    const stored = localStorage.getItem(USERKEY);
    if (stored === null) {
        return "customer";
    }

    try {
        const user = JSON.parse(stored) as {role?: string;};

        return user.role ? user.role : "customer";
    } catch {
        return "customer";
    }
}


/**
 * Get name to call customer from local storage.
 * @returns first name if includeLastName is false, full name otherwise, their trimmed email if their name is missing, or null if the user doesn't have their data in local storage
 */
export function getCustomerName(includeLastName: boolean): string | null {
    const stored = localStorage.getItem(USERKEY);
    if (stored === null) {
        return null;
    }

    try {
        const user = JSON.parse(stored) as {
            name?: string;
            email?: string;
        };

        const name = user.name?.trim();

        // returns first name + last name (if its inclusion is set true)
        if (name) {
            return includeLastName ? name : name.split(" ")[0];
        }

        // name is null -> refer to user by their email
        const email = user.email?.trim();

        return email ? email.split("@")[0] : null;
    } catch {
        return null;
    }
}


/**
 * Reads whether the user is logged in with respect to local storage.
 * @returns true if local storage has the user's information
 */
export function loggedInLocally(): boolean {
    return (localStorage.getItem(USERKEY) !== null);
}
