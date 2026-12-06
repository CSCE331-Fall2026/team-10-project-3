// Import Google OAuth Utilities
import {
    GoogleLogin,
    type CredentialResponse,
} from "@react-oauth/google";
import { useNavigate } from "react-router-dom";

interface AuthResponse {
    email: string;
    name?: string;
}

const USERKEY = "user";

export default function LoginButton({toLanding = false}) {
    const navigate = useNavigate();

    const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
        // return with error if we don't get a credential from Google's response
        if (!credentialResponse.credential) {
            console.error("Google didn't provide a credential");
            return;
        }

        try {
            // send credentials to backend, receive Google's authentication response
             const authResponse = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/auth/google`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        credential: credentialResponse.credential,
                    })
                }
            );

            const data = await (await authResponse.json()) as AuthResponse;

            if (!authResponse.ok) {
                throw new Error("Application login failed");
            }

            if (!data.email) {
                throw new Error("Backend did not send a valid email")
            }

            const customerResponse = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/orders/users/${encodeURIComponent(data.email)}`,
                {
                    method: "PUT",
                    credentials: "include",
                }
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
    }



    return (
        <GoogleLogin
            // success/fail routes
            onSuccess={handleGoogleSuccess}
            onError={() => {
                console.log('Google Login Failed');
            }}

            // styling
            shape="circle"
            text="signin_with"
            width="200"
            size="large"
        />
    );
}