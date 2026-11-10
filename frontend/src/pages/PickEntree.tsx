import ButtonLink from "../components/ButtonLink";
import Button from "../components/Button";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";

let selectedItems = [];
let trackedPrice = 8.50;

export default function PickEntree(){
    return(
        <div className="bg-orange-100 min-h-screen flex flex-col">
            <NavBar currentPrice={trackedPrice} bundleType="Bowl"></NavBar>
            <Footer></Footer>
        </div>
    );
}