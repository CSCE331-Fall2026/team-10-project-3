import { useState } from "react";
//import ButtonLink from "../components/ButtonLink";
//import Button from "../components/Button";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import SimpleCard from "../components/SimpleCard";
import { useSearchParams } from "react-router-dom";

import { getCurrentBundleId, addEntree, removeEntree, addSide, removeSide, addDrink, removeDrink, toggleSplitSide } from "../services/requests";
//let selectedItems = [];

type BundleType = { maxEntrees: number };
export default function Meal({ maxEntrees }: BundleType) {
    const [searchParams] = useSearchParams();
    const bundleIdParam = searchParams.get("bundleId");
    const bundleId = bundleIdParam ? Number(bundleIdParam) : null;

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

    const [sides, setSides] = useState<string[]>([]);
    const [updatingSide, setUpdatingSides] = useState(false);

    async function selectSide(name: string) {
        if(bundleId === null || updatingSide) return;
        setUpdatingSides(true);
        try{
            //remove side if clicked twice
            if(sides.includes(name)){
                await removeSide(bundleId, name);

                if(sides.length === 2){
                    await toggleSplitSide(bundleId);
                }
                //delete name from sides
                setSides(sides.filter(s=> s !== name));
            }
            
            // if no sides, and you click one, add it
            else if(sides.length === 0){

                await addSide(bundleId, name);
                setSides([name]);
            }

            //if one side is already selected, add second half side
            else if(sides.length === 1){
                await toggleSplitSide(bundleId);

                try{
                    await addSide(bundleId, name);

                    setSides([...sides, name]);
                }
                catch(e){
                    //if there is an error, undo
                    await toggleSplitSide(bundleId);
                    throw e;
                }
            }
        }
        catch (e){
            console.error("Failed to update sides:",e);
        }
        finally{
            setUpdatingSides(false);
        }
    } 
    const [entrees, setEntrees] = useState<string[]>([]);                 
    async function toggleEntree(name: string) {
        if(bundleId === null) return;
        if (entrees.includes(name)) {
            await removeEntree(bundleId, name);
            setEntrees(entrees.filter(e => e !== name));
        } else if (entrees.length < maxEntrees) {
            await addEntree(bundleId, name);
            setEntrees([...entrees, name]);
        }
    }  
    const [drink, setDrink] = useState("");
    async function selectDrink(name: string) {
        if(bundleId === null) return;
        if (drink !== "") {
            await removeDrink(bundleId, drink);
        }
        await addDrink(bundleId, name);
        setDrink(name);
    }                
    if(bundleId === null){
        return <p>Meal is not valid. Go back.</p>;
    }

    return(
        <main className="bg-orange-100 min-h-screen flex flex-col">
            <NavBar currentPrice={trackedPrice} bundleType={bt}></NavBar>
            <h2 className="text-4xl font-bold text-black mt-8">
                Pick a Side
            </h2>

            <p className="text-lg font-bold my-4">
                {sides.length === 0 && "Choose your side"}
                {sides.length === 1 && `${sides[0]}`}
                {sides.length === 2 && `1/2 ${sides[0]} + 1/2 ${sides[1]}`}
            </p>

            <SimpleCard
                title="Fried Rice"
                upcharge="0.00"
                selected={sides.includes("Fried Rice")}
                onSelect={() => selectSide("Fried Rice")}
            />
            <SimpleCard
                title="White Steamed Rice"
                upcharge="0.00"
                selected={sides.includes("White Steamed Rice")}
                onSelect={() => selectSide("White Steamed Rice")}
            />
            <SimpleCard
                title="Chow Mein"
                upcharge="0.00"
                selected={sides.includes("Chow Mein")}
                onSelect={() => selectSide("Chow Mein")}
            />
            <SimpleCard
                title="Brown Steamed Rice"
                upcharge="0.00"
                selected={sides.includes("Brown Steamed Rice")}
                onSelect={() => selectSide("Brown Steamed Rice")}
            />
            <SimpleCard
                title="Mixed Vegetables"
                upcharge="0.00"
                selected={sides.includes("Mixed Vegetables")}
                onSelect={() => selectSide("Mixed Vegetables")}
            />
            <SimpleCard
                title="Super Greens"
                upcharge="0.00"
                selected={sides.includes("Super Greens")}
                onSelect={() => selectSide("Super Greens")}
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
            <SimpleCard
                title="Beijing Beef"
                upcharge="0.00"
                selected={entrees.includes("Beijing Beef")}
                onSelect={() => toggleEntree("Beijing Beef")}
            />
            <SimpleCard
                title="Broccoli Beef"
                upcharge="0.00"
                selected={entrees.includes("Broccoli Beef")}
                onSelect={() => toggleEntree("Broccoli Beef")}
            />
            <SimpleCard
                title="Teriyaki Chicken"
                upcharge="0.00"
                selected={entrees.includes("Teriyaki Chicken")}
                onSelect={() => toggleEntree("Teriyaki Chicken")}
            />
            <SimpleCard
                title="Eggplant Tofu"
                upcharge="0.00"
                selected={entrees.includes("Eggplant Tofu")}
                onSelect={() => toggleEntree("Eggplant Tofu")}
            />
            <SimpleCard
                title="Honey Walnut Shrimp"
                upcharge="1.50"
                selected={entrees.includes("Honey Walnut Shrimp")}
                onSelect={() => toggleEntree("Honey Walnut Shrimp")}
            />
            <SimpleCard
                title="Mushroom Chicken"
                upcharge="0.00"
                selected={entrees.includes("Mushroom Chicken")}
                onSelect={() => toggleEntree("Mushroom Chicken")}
            />
            <SimpleCard
                title="Kung Pao Chicken"
                upcharge="2.00"
                selected={entrees.includes("Kung Pao Chicken")}
                onSelect={() => toggleEntree("Kung Pao Chicken")}
            />

            <h2 className="text-4xl font-bold text-black mt-8">
                Pick a Drink
            </h2>
            <SimpleCard
                title="Pomegranate Pineapple Lemonade"
                upcharge="0.00"
                selected={drink === "Pomegranate Pineapple Lemonade"}
                onSelect={() => selectDrink("Pomegranate Pineapple Lemonade")}
            />
            <SimpleCard
                title="Watermelon Mango Refresher"
                upcharge="0.00"
                selected={drink === "Watermelon Mango Refresher"}
                onSelect={() => selectDrink("Watermelon Mango Refresher")}
            />
            <SimpleCard
                title="Mango Guava Tea"
                upcharge="0.00"
                selected={drink === "Mango Guava Tea"}
                onSelect={() => selectDrink("Mango Guava Tea")}
            />
            <SimpleCard
                title="Peach Lychee Refresher"
                upcharge="0.00"
                selected={drink === "Peach Lychee Refresher"}
                onSelect={() => selectDrink("Peach Lychee Refresher")}
            />
            <SimpleCard
                title="Dasani Bottled Water"
                upcharge="0.00"
                selected={drink === "Dasani Bottled Water"}
                onSelect={() => selectDrink("Dasani Bottled Water")}
            />
            <SimpleCard
                title="Sprite"
                upcharge="0.00"
                selected={drink === "Sprite"}
                onSelect={() => selectDrink("Sprite")}
            />
            <SimpleCard
                title="Iced Tea"
                upcharge="0.00"
                selected={drink === "Iced Tea"}
                onSelect={() => selectDrink("Iced Tea")}
            />
            <Footer></Footer>
        </main>
    );
}