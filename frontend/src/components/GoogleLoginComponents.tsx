import {GoogleLogin, type CredentialResponse} from "@react-oauth/google";
import {useNavigate} from "react-router-dom";

const USERKEY = "user"

interface AuthResponse {
    email: string;
    name?: string;
}

type GoogleLoginProps = {
    toLanding?: boolean;
};

/**
 * Signs the customer in with Google.
 *
 * @param toLanding - Whether to go to the landing page after signing in.
 */
export default function GoogleLoginComponents({
    toLanding = false,
}: GoogleLoginProps) {
    const navigate = useNavigate();

    /**
     * Exchanges the Google credential for a customer profile and loads the customer’s order account.
     *
     * @param credentialResponse - The result from Google Sign-In.
     */
    const handleGoogleSuccess = async (
        credentialResponse: CredentialResponse,
    ) => {
        if (!credentialResponse.credential) {
            console.error("Google didn't provide a credential");
            return;
        }

        try {
            const authResponse = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/auth/google`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        credential: credentialResponse.credential,
                    })
                }
            );

            const data = (await await authResponse.json()) as AuthResponse;

            if (!authResponse.ok) {
                throw new Error("Application login failed");
            }

            if (!data.email) {
                throw new Error("Backend did not send a valid email");
            }

            const customerResponse = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/orders/users/${encodeURIComponent(data.email)}`,
                {
                    method: "PUT",
                    credentials: "include",
                },
            );

            if (!customerResponse.ok) {
                throw new Error("Unable to load customer");
            }

            localStorage.setItem(USERKEY, JSON.stringify(data));

            if (toLanding) {
                navigate("/");
            }
        } catch (error) {
            console.error("Authentication error:", error);
        }
    };

    return (
        <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
                console.log("Google Login Failed");
            }}
            shape="circle"
            text="signin_with"
            width="200"
            size="large"
        />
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