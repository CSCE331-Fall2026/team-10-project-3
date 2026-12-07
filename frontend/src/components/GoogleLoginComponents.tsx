import {GoogleLogin, type CredentialResponse} from "@react-oauth/google";
import {useNavigate} from "react-router-dom";
import { getCustomerRole } from "./SiteLoginComponents";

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

            let role: string | null = null;
            try {
                role = await getCustomerRole(data.email);
            } catch (roleError) {
                console.error("Could not load customer role:", roleError);
            }

            localStorage.setItem(USERKEY, JSON.stringify({ ...data, role }));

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