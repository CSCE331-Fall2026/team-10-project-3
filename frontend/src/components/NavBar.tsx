import {Link} from "react-router-dom";

import logo from "../assets/panda-express-logo.png";
import Button from "./ButtonLink";
import LanguageSelector from "./LanguageSelector";

type NavBarProps = {
    bundleType?: string;
    currentPrice?: number;
    className?: string;
};

/**
 * Shows the current bundle and its price.
 *
 * @param currentPrice - The current price of the bundle.
 * @param bundleType - The type of bundle to display.
 */
function Bundle({currentPrice, bundleType}: NavBarProps) {
    if (currentPrice !== null && bundleType !== "") {
        return (
            <div className="flex flex-col text-white font-bold my-1">
                <h1>{bundleType}</h1>
                <h1>${currentPrice?.toFixed(2)}</h1>
            </div>
        );
    } else {
        return <></>;
    }
}


/**
 * Shows the navigation and the current bundle when one is selected.
 *
 * @param bundleType - The type of bundle to display.
 * @param currentPrice - The current price of the bundle.
 * @param className - Optional Tailwind classes for the navigation bar.
 */
export default function NavBar({
    bundleType = "",
    currentPrice,
    className = ""
}: NavBarProps) {
    return (
        <div className={`bg-red-700 h-1/10 flex flex-row min-h-1/10 py-2 sticky top-0 ${className}`}>
            <Link to="/">
                <img
                    className="w-15 mr-5"
                    src={logo}
                    alt="Panda Express Logo"
                />
            </Link>
            <Bundle
                currentPrice={currentPrice}
                bundleType={bundleType}
            />

            <div className="ml-auto mr-5 flex flex-row gap-2 py-2 items-center">
                <LanguageSelector />
                <Button
                    text="Rewards"
                    to="/rewards"
                    className="bg-white text-red-700 hover:bg-gray-200"
                ></Button>
                <Button
                    text="Login"
                    to="/login"
                    className="bg-black text-white hover:bg-gray-700"
                ></Button>
            </div>
        </div>
    );
}
