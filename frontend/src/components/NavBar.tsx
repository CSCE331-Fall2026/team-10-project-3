import {Link} from "react-router-dom";

import logo from "../assets/panda-express-logo.png";
import Button from "./ButtonLink";
import { LogInOutButton } from "./SiteLoginComponents";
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
        <div className={`bg-red-700 h-1/10 flex flex-row min-h-1/10 py-2 sticky top-0 max-sm:z-20 max-sm:h-auto max-sm:flex-wrap max-sm:items-center max-sm:gap-x-2 max-sm:px-3 ${className}`}>
            <Link to="/">
                <img
                    className="w-15 mr-5 max-sm:mr-0 max-sm:w-11"
                    src={logo}
                    alt="Panda Express Logo"
                />
            </Link>
            <Bundle
                currentPrice={currentPrice}
                bundleType={bundleType}
            />

            <div className={`ml-auto mr-5 flex flex-row gap-2 py-2 items-center max-sm:mr-0 max-sm:gap-1.5 max-sm:py-0 ${bundleType ? "max-sm:mt-1 max-sm:w-full max-sm:justify-end" : ""}`}>
                <LanguageSelector />
                <Button
                    text="Rewards"
                    to="/rewards"
                    className="bg-white text-red-700 hover:bg-gray-200 max-sm:min-w-0 max-sm:px-3 max-sm:text-sm"
                ></Button>
                <LogInOutButton className="bg-black text-white hover:bg-gray-800 max-sm:min-w-0 max-sm:px-3 max-sm:text-sm"/>
            </div>
        </div>
    );
}
