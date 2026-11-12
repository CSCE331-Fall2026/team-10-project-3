import Button from "./ButtonLink";

export default function Footer(){
    return(
        <div className="flex flex-row min-h-1/10 mt-auto bg-gray-800 py-4">
            <Button text="Go Back" to="/" className="w-20 bg-red-700 text-white ml-4"></Button>
            <Button text="Cancel Order" to="/" className="bg-white text-black ml-auto mr-4"></Button>
            <Button text="To Checkout" to="/checkout" className="bg-red-700 text-white ml-4"></Button>
        </div>
    );
}