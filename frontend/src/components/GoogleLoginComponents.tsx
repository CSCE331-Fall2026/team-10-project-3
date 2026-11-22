// Import Google OAuth Utilities
import {
    GoogleLogin,
    type CredentialResponse,
} from "@react-oauth/google";
import { useNavigate } from "react-router-dom";

export default function LoginButton({toLanding = false}) {
    const navigate = useNavigate();

    const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
        // return with error if we don't get a credential from Google's response
        if (!credentialResponse.credential) {
            console.error("Google didn't provide a credential");
            return;
        }

        try {
            // 
             const response = await fetch(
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

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error ?? "Application login failed");
            }

            console.log("Authenticated user:", data);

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