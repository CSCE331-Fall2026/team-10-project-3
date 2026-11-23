import Button from "./ButtonLink";
import {clearCart} from "../services/localCart";
import { useNavigate, useLocation } from "react-router-dom";

export default function Footer(){
    const navigate = useNavigate();
    const location = useLocation();

    function goBack(){
        if(location.pathname === "/order"){
            navigate("/");
        }
        else{
            navigate("/order");
        }
    }

    function cancelOrder(){
        clearCart();
        navigate("/");
    }

    return(
        <div className="flex flex-row min-h-1/10 mt-auto bg-gray-800 py-4 sticky bottom-0">
            <Button text="Go Back" onClick={goBack} className="w-20 bg-red-700 text-white ml-4"></Button>
            <Button text="Cancel Order" onClick={cancelOrder} className="bg-white text-black ml-auto"></Button>
            <Button text="To Checkout" to="/checkout" className="bg-red-700 text-white ml-4 mr-4"></Button>
        </div>
    );
}