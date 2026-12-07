import {useEffect, useState} from "react";
import {useSearchParams} from "react-router-dom";

import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import SimpleCard from "../components/SimpleCard";
import {getBundle, type CartBundle} from "../services/localCart";
import NumericStepper from "../components/NumericStepper";
import {
    addEntree,
    removeEntree,
    addSide,
    removeSide,
    addDrink,
    removeDrink,
    getMenuItems,
    type MenuItem,
} from "../services/requests";
import SpinNotice from "../components/SpinNotice";

type MealProps = {
    maxEntrees: number;
};

const MEAL_GRID = "grid grid-cols-4 mx-auto w-fit justify-center gap-4 my-4 max-[70rem]:w-full max-[70rem]:max-w-4xl max-[70rem]:grid-cols-3 max-[70rem]:px-4 max-lg:max-w-2xl max-lg:grid-cols-2 max-sm:gap-3";
const MEAL_CARD = "w-64 h-40 shadow-lg max-[70rem]:flex max-[70rem]:h-auto max-[70rem]:min-h-36 max-[70rem]:min-w-0 max-[70rem]:w-full";

/**
 * Shows the menu and handles selections for the current bundle.
 *
 * @param maxEntrees - The maximum number of entrees in the bundle.
 */
export default function Meal({maxEntrees}: MealProps) {
    const [searchParams] = useSearchParams();
    const bundleIdParam = searchParams.get("bundleId");
    const bundleId = bundleIdParam ? Number(bundleIdParam) : null;

    let bundleType = "";
    let basePrice = 0;

    if (maxEntrees === 1) {
        bundleType = "Bowl";
        basePrice = 8.5;
    } else if (maxEntrees === 2) {
        bundleType = "Plate";
        basePrice = 10.5;
    } else if (maxEntrees === 3) {
        bundleType = "Bigger Plate";
        basePrice = 12.5;
    }

    const [bundle, setBundle] = useState<CartBundle | undefined>(() =>
        bundleId !== null ? getBundle(bundleId) : undefined,
    );

    const [previousBundleId, setPreviousBundleId] = useState(bundleId);

    if (!Object.is(previousBundleId, bundleId)) {
        setPreviousBundleId(bundleId);
        setBundle(bundleId !== null ? getBundle(bundleId) : undefined);
    }

    const [entreeItems, setEntreeItems] = useState<MenuItem[]>([]);

    useEffect(() => {
        /**
         * Loads the entrée options for the meal page.
         */
        async function loadEntrees() {
            const items = await getMenuItems("ENTREE");
            setEntreeItems(items);
        }

        loadEntrees();
    }, []);

    const [sideItems, setSideItems] = useState<MenuItem[]>([]);
    useEffect(() => {
        /**
         * Loads the side options for the meal page.
         */
        async function loadSides() {
            const items = await getMenuItems("SIDE");
            setSideItems(items);
        }

        loadSides();
    }, []);

    const [drinkItems, setDrinkItems] = useState<MenuItem[]>([]);
    useEffect(() => {
        /**
         * Loads the drink options for the meal page.
         */
        async function loadDrinks() {
            const items = await getMenuItems("DRINK");
            setDrinkItems(items);
        }

        loadDrinks();
    }, []);

    const [isUpdatingSide, setIsUpdatingSide] = useState(false);
    const sides = bundle?.sides ?? [];
    const entrees = bundle?.entrees ?? [];
    const drinks = bundle?.drinks ?? [];

    let trackedPrice = basePrice;

    for (const entree of entrees) {
        for (const item of entreeItems) {
            if (item.name === entree) {
                trackedPrice += item.upcharge;
                break;
            }
        }
    }

    for (const drink of drinks) {
        for (const item of drinkItems) {
            if (item.name === drink) {
                trackedPrice += item.price ?? 0;
                break;
            }
        }
    }

    /**
     * Refreshes the displayed meal from the local cart after a change.
     */
    function refreshBundle() {
        if (bundleId !== null) {
            setBundle(getBundle(bundleId));
        }
    }

    /**
     * Adds or removes a side while keeping the selection within the two-side limit.
     *
     * @param name - The name of the side to toggle.
     */
    async function selectSide(name: string) {
        if (bundleId === null || isUpdatingSide) {
            return;
        }
        setIsUpdatingSide(true);
        try {
            if (sides.includes(name)) {
                await removeSide(bundleId, name);
            } else if (sides.length < 2) {
                await addSide(bundleId, name);
            }
            refreshBundle();
        } catch (e) {
            console.error("Failed to update sides:", e);
        } finally {
            setIsUpdatingSide(false);
        }
    }

    /**
     * Adds an entrée if the bundle has room for another selection.
     *
     * @param name - The name of the entrée to add.
     */
    async function selectEntree(name: string) {
        if (bundleId === null) {
            return;
        }

        if (entrees.length < maxEntrees) {
            await addEntree(bundleId, name);
            refreshBundle();
        }
    }

    /**
     * Removes one serving of an entrée from the current bundle.
     *
     * @param name - The name of the entrée to remove.
     */
    async function deselectEntree(name: string) {
        if (bundleId === null) {
            return;
        }

        await removeEntree(bundleId, name);
        refreshBundle();
    }

    /**
     * Adds a drink and refreshes the current bundle.
     *
     * @param name - The name of the drink to add.
     */
    async function selectDrink(name: string) {
        if (bundleId === null) {
            return;
        }
        addDrink(bundleId, name);
        refreshBundle();
    }

    /**
     * Removes one drink and refreshes the current bundle.
     *
     * @param name - The name of the drink to remove.
     */
    async function deselectDrink(name: string) {
        if (bundleId === null) {
            return;
        }
        removeDrink(bundleId, name);
        refreshBundle();
    }

    if (bundleId === null || !bundle || bundle.type !== bundleType) {
        return <p>Meal is not valid. Go back.</p>;
    }

    return (
        <main className="bg-orange-100 min-h-screen flex flex-col">
            <NavBar
                currentPrice={trackedPrice}
                bundleType={bundleType}
            />
            <SpinNotice />

            <div className="font-bold mx-auto text-black text-center max-sm:px-4">
                <h2 className="text-4xl mt-8 max-sm:mt-6 max-sm:text-3xl">Pick a Side</h2>
                <p className="text-lg my-4">
                    {sides.length === 0 && "Choose your side"}
                    {sides.length === 1 && `${sides[0]}`}
                    {sides.length === 2 && `1/2 ${sides[0]} + 1/2 ${sides[1]}`}
                </p>
            </div>
            <div className={MEAL_GRID}>
                {sideItems.map((item) => (
                    <div
                        key={item.id}
                        className={MEAL_CARD}
                    >
                        <SimpleCard
                            title={item.name}
                            upcharge={
                                item.upcharge !== 0 ? `+$${item.upcharge.toFixed(2)}` : ""
                            }
                            selected={sides.includes(item.name)}
                            onSelect={() => selectSide(item.name)}
                        />
                    </div>
                ))}
            </div>

            <h2 className="text-4xl font-bold text-black mt-8 text-center mx-auto max-sm:mt-6 max-sm:px-4 max-sm:text-3xl">
                Pick {maxEntrees} Entree(s) ({entrees.length} chosen)
            </h2>
            <div className={MEAL_GRID}>
                {entreeItems.map((item) => (
                    <div
                        key={item.id}
                        className={MEAL_CARD}
                    >
                        <SimpleCard
                            title={item.name}
                            upcharge={
                                item.upcharge !== 0 ? `+$${item.upcharge.toFixed(2)}` : ""
                            }
                            selected={entrees.includes(item.name)}
                            onSelect={() => selectEntree(item.name)}
                            subitem={
                                <NumericStepper
                                    counter={entrees.filter((e) => e === item.name).length}
                                    onIncrement={() => selectEntree(item.name)}
                                    onDecrement={() => deselectEntree(item.name)}
                                    disableIncrement={entrees.length >= maxEntrees}
                                />
                            }
                        />
                    </div>
                ))}
            </div>

            <h2 className="text-4xl font-bold text-black mt-8 mx-auto text-center max-sm:mt-6 max-sm:px-4 max-sm:text-3xl">
                Pick a Drink
            </h2>
            <div className={MEAL_GRID}>
                {drinkItems.map((item) => (
                    <div
                        key={item.id}
                        className={MEAL_CARD}
                    >
                        <SimpleCard
                            title={item.name}
                            upcharge={
                                item.price === null || item.price === undefined
                                    ? ""
                                    : `$${item.price.toFixed(2)}`
                            }
                            selected={drinks.includes(item.name)}
                            onSelect={() => selectDrink(item.name)}
                            subitem={
                                <NumericStepper
                                    counter={drinks.filter((e) => e === item.name).length}
                                    onIncrement={() => selectDrink(item.name)}
                                    onDecrement={() => deselectDrink(item.name)}
                                />
                            }
                        />
                    </div>
                ))}
            </div>
            <Footer backTo="/order" />
        </main>
    );
}
