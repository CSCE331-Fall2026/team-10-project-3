// Import Google OAuth Utilities
import {
    GoogleLogin,
} from "@react-oauth/google";
import { useNavigate } from "react-router-dom";

export default function LoginButton({toLanding = false}) {
    const navigate = useNavigate();

    return (
        <GoogleLogin
            // system behavior
            onSuccess={credentialResponse => {
                console.log(credentialResponse);

                // send to landing page if setLanding is set true in implementation
                if (toLanding) {
                    navigate("/");
                }
            }}
            onError={() => {
                console.log('Login Failed');
            }}

            // styling
            shape="circle"
            text="signin_with"
            width="200"
            size="large"
        />
    );
}