import { useState } from "react";
//import ButtonLink from "../components/ButtonLink";
//import Button from "../components/Button";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import SimpleCard from "../components/SimpleCard";

import { getCurrentBundleId, addEntree, removeEntree, addSide, removeSide } from "../services/requests";
//let selectedItems = [];

type BundleType = { maxEntrees: number };
export default function Meal({ maxEntrees }: BundleType) {
    let bt = "";
    let trackedPrice = 8.50;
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
    async function selectSide(name: string) {
        const bundleId = await getCurrentBundleId();
        if (side !== "") {
            await removeSide(bundleId, side);
        }
            await addSide(bundleId, name);
            setSide(name);
    } 
    const [entrees, setEntrees] = useState<string[]>([]);                 
    async function toggleEntree(name: string) {
        const bundleId = await getCurrentBundleId();
        if (entrees.includes(name)) {
            await removeEntree(bundleId, name);
            setEntrees(entrees.filter(e => e !== name));
        } else if (entrees.length < maxEntrees) {
            await addEntree(bundleId, name);
            setEntrees([...entrees, name]);
        }
    }                 


    return(
        <main className="bg-orange-100 min-h-screen flex flex-col">
            <NavBar currentPrice={trackedPrice} bundleType={bt}></NavBar>
            <h2 className="text-4xl font-bold text-black mt-8">
                Pick a Side
            </h2>

            <SimpleCard
                title="Fried Rice"
                upcharge="0.00"
                selected={side === "Fried Rice"}
                onSelect={() => selectSide("Fried Rice")}
            />
            <SimpleCard
                title="White Steamed Rice"
                upcharge="0.00"
                selected={side === "White Steamed Rice"}
                onSelect={() => selectSide("White Steamed Rice")}
            />
            <SimpleCard
                title="Chow Mein"
                upcharge="0.00"
                selected={side === "Chow Mein"}
                onSelect={() => selectSide("Chow Mein")}
            />
            <SimpleCard
                title="Brown Steamed Rice"
                upcharge="0.00"
                selected={side === "Brown Steamed Rice"}
                onSelect={() => selectSide("Brown Steamed Rice")}
            />
            <SimpleCard
                title="Mixed Vegetables"
                upcharge="0.00"
                selected={side === "Mixed Vegetables"}
                onSelect={() => selectSide("Mixed Vegetables")}
            />


            <h2 className="text-4xl font-bold text-black mt-8">
                Pick {maxEntrees} Entree(s) ({entrees.length} chosen)
            </h2>
            <SimpleCard
                title="Orange Chicken"
                upcharge="0.00"
                selected={entrees.includes("Orange Chicken")}
                onSelect={() => toggleEntree("Orange Chicken")}
            />
            <Footer></Footer>
        </main>
    );
}