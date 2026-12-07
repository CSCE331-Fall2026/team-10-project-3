import {useNavigate} from "react-router-dom";

import {clearCart} from "../services/localCart";
import ButtonLink from "./ButtonLink";

const MOBILE_ACTION = "max-sm:m-0 max-sm:min-h-11 max-sm:w-auto max-sm:min-w-0 max-sm:content-center max-sm:px-2 max-sm:py-2 max-sm:text-sm";

/**
 * Shows the actions for leaving the order or going to checkout.
 *
 * @param backTo - The route opened by the Go Back button.
 */
export default function Footer({backTo = "/"}: {backTo?: string}) {
    const navigate = useNavigate();

    /**
     * Clears the customer’s cart and returns to the home page.
     */
    function cancelOrder() {
        clearCart();
        navigate("/");
    }

    return (
        <div className="flex flex-row min-h-1/10 mt-auto bg-gray-800 py-4 sticky bottom-0 max-sm:z-10 max-sm:grid max-sm:grid-cols-3 max-sm:gap-2 max-sm:p-3">
            <ButtonLink
                text="Go Back"
                to={backTo}
                className={`w-20 bg-red-700 text-white ml-4 ${MOBILE_ACTION}`}
            />
            <ButtonLink
                text="Cancel Order"
                onClick={cancelOrder}
                className={`bg-white text-black ml-auto ${MOBILE_ACTION}`}
            />
            <ButtonLink
                text="To Checkout"
                to="/checkout"
                className={`bg-red-700 text-white ml-4 mr-4 ${MOBILE_ACTION}`}
            />
        </div>
    );
}
