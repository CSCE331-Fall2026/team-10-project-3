import {useNavigate} from "react-router-dom";

import {clearCart} from "../services/localCart";
import ButtonLink from "./ButtonLink";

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
        <div className="flex flex-row min-h-1/10 mt-auto bg-gray-800 py-4 sticky bottom-0">
            <ButtonLink
                text="Go Back"
                to={backTo}
                className="w-20 bg-red-700 text-white ml-4"
            />
            <ButtonLink
                text="Cancel Order"
                onClick={cancelOrder}
                className="bg-white text-black ml-auto"
            />
            <ButtonLink
                text="To Checkout"
                to="/checkout"
                className="bg-red-700 text-white ml-4 mr-4"
            />
        </div>
    );
}
