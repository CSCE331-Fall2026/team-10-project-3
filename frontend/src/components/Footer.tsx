import {useNavigate} from "react-router-dom";

import {clearCart} from "../services/localCart";
import ButtonLink from "./ButtonLink";

/**
 * Shows the actions for leaving the order or going to checkout.
 */
export default function Footer() {
    const navigate = useNavigate();

    function goBack() {
        navigate("/");
    }

    function cancelOrder() {
        clearCart();
        navigate("/");
    }

    return (
        <div className="flex flex-row min-h-1/10 mt-auto bg-gray-800 py-4 sticky bottom-0">
            <ButtonLink
                text="Go Back"
                onClick={goBack}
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
