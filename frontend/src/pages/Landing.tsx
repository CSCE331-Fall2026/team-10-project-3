import logo from "../assets/panda-express-logo.png";
import ButtonLink from "../components/ButtonLink";
import {
    getCurrentCustomerRole,
    getCustomerName,
    LogInOutButton,
} from "../components/SiteLoginComponents";
import LanguageSelector from "../components/LanguageSelector";

/**
 * Shows where to start an order or sign in.
 */
export default function Landing() {
    const customerName = getCustomerName(false);
    const customerRole = getCurrentCustomerRole();

    return (
        <main className="min-h-screen bg-red-700 text-center flex flex-col relative max-sm:min-h-dvh max-sm:p-4 max-sm:wrap-anywhere">
            <img
                className="w-[50vw] max-w-80 h-auto mx-auto pt-5"
                src={logo}
                alt="Panda Express's logo"
            />

            {customerName !== null && (
                <div>
                    <h1 className="text-4xl font-bold text-white mt-8 max-sm:text-3xl">
                        Hello, {customerName}!
                    </h1>
                    <h1 className="text-4xl font-bold text-white mt-8 max-sm:mt-2 max-sm:text-3xl">
                        You're logged in!
                    </h1>
                </div>
            )}

            {customerName === null && (
                <h1 className="text-4xl font-bold text-white mt-8 max-sm:text-3xl">
                    Welcome to Panda Express!
                </h1>
            )}

            <h1 className="text-4xl font-bold text-white mb-8 max-sm:mt-2 max-sm:text-3xl">Start an order below.</h1>
            <div className="flex flex-col items-center gap-4 mb-4">
                <LogInOutButton className="bg-black text-white hover:bg-white hover:text-black text-4xl mt-1 max-sm:text-2xl" />
                <ButtonLink
                    text="Start Order"
                    to="/order"
                    className="bg-white text-red-700 hover:bg-gray-200 text-4xl mt-1 max-sm:text-2xl"
                />
                {customerRole == "cashier" && (
                    <ButtonLink
                        text="Cashier View"
                        to="/cashier"
                        className="bg-black text-white hover:bg-gray-700 text-4xl mt-1 max-sm:text-2xl"
                    />
                )}
                {customerRole == "manager" && (
                    <ButtonLink
                        text="Manager View"
                        to="/manager"
                        className="bg-black text-white hover:bg-gray-700 text-4xl mt-1 max-sm:text-2xl"
                    />
                )}
            </div>
            <div className="absolute bottom-4 left-4 max-sm:static max-sm:mt-auto max-sm:self-start"><LanguageSelector up /></div>
        </main>
    );
}
