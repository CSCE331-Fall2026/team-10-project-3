import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ButtonLink from "./ButtonLink";

import { clearCart } from "../services/localCart";

const USERKEY = "user"

export function LogInOutButton() {
    const navigate = useNavigate();

    const [loggedIn, setLoggedIn] = useState<boolean>(loggedInLocally);

    if (!loggedIn) {
        return (<ButtonLink text="Login" to="/login" className="bg-black text-white hover:bg-white hover:text-black text-4xl mt-1"/>);
    }

    return (
        <button
            type="button"
            className="bg-black text-white hover:bg-white hover:text-black text-4xl mt-1 px-6 py-3 rounded-xl font-bold min-w-30 text-center"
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



/**
 * Get name to call customer from local storage.
 * @returns first name if includeLastName is false, full name otherwise, their trimmed email if their name is missing, or null if the user doesn't have their data in local storage
 */
export function getCustomerName(includeLastName: boolean): string | null {
  const stored = localStorage.getItem(USERKEY);
  if ( stored === null) {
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
export function loggedInLocally(): boolean  {
    return (localStorage.getItem(USERKEY) !== null);
}