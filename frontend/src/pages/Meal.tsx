import { useState } from "react";
//import ButtonLink from "../components/ButtonLink";
//import Button from "../components/Button";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import SimpleCard from "../components/SimpleCard.tsx";

//let selectedItems = [];
let trackedPrice = 8.50;

type BundleType = { maxEntrees: number };
export default function Meal({ maxEntrees }: BundleType) {
    let bt = "";
    if (maxEntrees === 1) {
        bt = "Bowl";
        trackedPrice = 8.50;
    } else if (maxEntrees === 2) {
        bt = "Plate";
        trackedPrice = 10.50;
    } else if (maxEntrees === 3) {
        bt = "Bigger Plate";
        trackedPrice = 12.50;
    }

    const [side, setSide] = useState("");
    const [entrees, setEntrees] = useState<string[]>([]);                 
    function toggleEntree(name: string) {
        if (entrees.includes(name)) {
            setEntrees(entrees.filter(e => e !== name));
        } else if (entrees.length < maxEntrees) {
            setEntrees([...entrees, name]);
        }
    }                 


    return(
        <div className="bg-orange-100 min-h-screen flex flex-col">
            <NavBar currentPrice={trackedPrice} bundleType={bt}></NavBar>
            <h2 className="text-4xl font-bold text-black mt-8">
                Pick a Side
            </h2>

            <SimpleCard
                title="Fried Rice"
                upcharge="0.00"
                selected={side === "Fried Rice"}
                onSelect={() => setSide("Fried Rice")}
            />

            <h2 className="text-4xl font-bold text-black mt-8">
                Pick {maxEntrees} Entree(s) ({entrees.length} chosen)
            </h2>
            <SimpleCard
                title="Orange Chicken "
                upcharge="0.00"
                selected={entrees.includes("Orange Chicken")}
                onSelect={() => toggleEntree("Orange Chicken")}
            />
            <Footer></Footer>
        </div>
    );
}