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
        <main className="min-h-screen bg-red-700 text-center flex flex-col relative">
            <img
                className="w-[50vw] max-w-80 h-auto mx-auto pt-5"
                src={logo}
                alt="Panda Express's logo"
            />

            {customerName !== null && (
              <div>
                <h1 className="text-4xl font-bold text-white mt-8">
                Hello, {customerName}!
                </h1>
                <h1 className="text-4xl font-bold text-white mt-8">
                You're logged in!
                </h1>
              </div>
            )}

            {customerName === null && (
              <h1 className="text-4xl font-bold text-white mt-8">
                Welcome to Panda Express!
              </h1>
            )}

            <h1 className="text-4xl font-bold text-white mb-8">Start an order below.</h1>
            <div className="flex flex-col items-center gap-4 mb-4">
              <LogInOutButton className="bg-black text-white hover:bg-white hover:text-black text-4xl mt-1"/>
              <ButtonLink
                text="Start Order"
                to="/order"
                className="bg-white text-red-700 hover:bg-gray-200 text-4xl mt-1"
              />
              {customerRole == "cashier" && (
                <ButtonLink text="Cashier View" to="/cashier" className="bg-black text-white hover:bg-gray-700 text-4xl mt-1" />
              )}
              {customerRole == "manager" && (
                <ButtonLink text="Manager View" to="/manager" className="bg-black text-white hover:bg-gray-700 text-4xl mt-1" />
              )}  
            </div>
            <div className="absolute bottom-4 left-4"><LanguageSelector up /></div>
        </main>
    );
}
