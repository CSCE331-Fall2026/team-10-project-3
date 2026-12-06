import GoogleLoginComponents from "../components/GoogleLoginComponents";
import ButtonLink from "../components/ButtonLink";
import logo from "../assets/panda-express-logo.png";
import LanguageSelector from "../components/LanguageSelector.tsx";

/**
 * Shows the Google sign-in page.
 */
export default function Login() {
    return (
        <main className="min-h-screen bg-red-700 text-center items-center flex flex-col relative">
            <div className="items-center flex flex-col max-w-150 w-4/5 p-5">
                <img
                    className="w-80 mx-auto"
                    src={logo}
                    alt="Panda Express's logo"
                />

                <h1 className="text-4xl font-bold text-white mt-8">
                    Sign in with Google to access your account and rewards!
                </h1>

                <br />

                <div className="items-center relative rounded-3xl bg-white px-8 py-12 text-center">
                    <h1>Use your Google Account?</h1>
                    <br />
                    <GoogleLoginComponents toLanding />
                </div>

                <br />

                <p className="text-xl font-bold text-white mt-8">
                    *We use your Google Account for the exclusive purposes of
                    providing you access to rewards and past orders.*
                </p>

                <br />

                <ButtonLink
                    text="Go Back"
                    to="/"
                    className="bg-black text-white hover:bg-white hover:text-black text-4xl"
                />
                <div className="absolute bottom-4 left-4">
                    <LanguageSelector up />
                </div>
            </div>
        </main>
    );
}
