import {useEffect, useState} from "react";

import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import {
    getMenuItems,
    createOrderBundle,
    removeOrderBundle,
    toggleOrderSplitSide,
    addOrderItem,
    type BundleType,
    type MenuItem,
} from "../services/cashierRequests";

/** Every bundle the cashier can sell. Base prices match bundlePrices in ServerModel.java. */
const BUNDLES: {type: BundleType; maxEntrees: number; basePrice: number;}[] = [
    {type: "Bowl", maxEntrees: 1, basePrice: 8.5},
    {type: "Plate", maxEntrees: 2, basePrice: 10.5},
    {type: "Bigger Plate", maxEntrees: 3, basePrice: 12.5},
];
const MAX_ENTREES = 3;

/** Shared Tailwind classes so every control on this page looks the same. */
const labelClass = "block text-sm font-semibold text-gray-700 mb-1";
const selectClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-lg " +
    "focus:outline-none focus:ring-2 focus:ring-red-600 disabled:bg-gray-100";
const legendClass = "text-lg font-bold mb-3";

/**
 * Formats a dollar amount.
 *
 * @param amount - Number of dollars.
 * @returns The formatted amount, such as "$10.50".
 */
function money(amount: number): string {
    return `$${amount.toFixed(2)}`;
}


/**
 * Builds the text shown for a menu item in a drop-down.
 *
 * @param item - Menu item from the database.
 * @param showPrice - True to show the item's own price (drinks) instead of its upcharge.
 * @returns The item name with its price or upcharge when applicable.
 */
function optionLabel(item: MenuItem, showPrice = false): string {
    if (showPrice && item.price !== null) {
        return `${item.name} (${money(item.price)})`;
    }
    if (item.upcharge > 0) {
        return `${item.name} (+${money(item.upcharge)})`;
    }
    return item.name;
}


/**
 * Returns a copy of a list with one position replaced. The original list is not changed.
 *
 * @param list - The current list.
 * @param index - Position to replace.
 * @param value - New value for that position.
 * @returns A new list.
 */
function replaceAt(list: string[], index: number, value: string): string[] {
    return list.map((item, i) => (i === index ? value : item));
}


/**
 * Finds a loaded menu item by name.
 *
 * @param options - Menu items loaded from the database.
 * @param name - The item's name.
 * @returns The matching menu item.
 * @throws Error if no item has that name
 */
function findItem(options: MenuItem[], name: string): MenuItem {
    const item = options.find((option) => option.name === name);
    if (!item) {
        throw new Error(`"${name}" is not on the menu`);
    }
    return item;
}

type MenuSelectProps = {
    id: string;
    label: string;
    placeholder: string;
    value: string;
    options: MenuItem[];
    disabled: boolean;
    showPrice?: boolean;
    onChange: (value: string) => void;
};

/**
 * A labeled drop-down filled with menu items from the database.
 *
 * @param id - The ID that links the drop-down to its label.
 * @param label - The text shown above the drop-down.
 * @param placeholder - The text shown for the empty option.
 * @param value - The currently selected value.
 * @param options - The menu items to display.
 * @param disabled - Whether the drop-down is disabled.
 * @param showPrice - Whether to show the item's price in place of its upcharge.
 * @param onChange - The function to call with the selected value.
 */
function MenuSelect({id, label, placeholder, value, options, disabled, showPrice, onChange}: MenuSelectProps) {
    return (
        <div>
            <label
                htmlFor={id}
                className={labelClass}
            >
                {label}
            </label>
            <select
                id={id}
                className={selectClass}
                value={value}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
            >
                <option value="">{placeholder}</option>
                {options.map((item) => (
                    <option
                        key={item.id}
                        value={item.name}
                    >
                        {optionLabel(item, showPrice)}
                    </option>
                ))}
            </select>
        </div>
    );
}


/**
 * Builds and adds bundles to a cashier order.
 */
export default function Cashier() {
    const [entreeOptions, setEntreeOptions] = useState<MenuItem[]>([]);
    const [sideOptions, setSideOptions] = useState<MenuItem[]>([]);
    const [drinkOptions, setDrinkOptions] = useState<MenuItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    // The bundle being built (a draft; nothing is in the cart until "Add to Order")
    const [bundleType, setBundleType] = useState<BundleType>("Bowl");
    const [entrees, setEntrees] = useState<string[]>(Array(MAX_ENTREES).fill(""));
    const [isSplitSide, setIsSplitSide] = useState(false);
    const [sides, setSides] = useState<string[]>(["", ""]);
    const [drink, setDrink] = useState("");

    const [isAdding, setIsAdding] = useState(false);
    const [status, setStatus] = useState<{text: string; isError: boolean;} | null>(null);

    useEffect(() => {
        Promise.all([getMenuItems("entree"), getMenuItems("side"), getMenuItems("drink")])
            .then(([loadedEntrees, loadedSides, loadedDrinks]) => {
                setEntreeOptions(loadedEntrees);
                setSideOptions(loadedSides);
                setDrinkOptions(loadedDrinks);
            })
            .catch((e) => setLoadError(String(e)))
            .finally(() => setIsLoading(false));
    }, []);

    const bundle = BUNDLES.find((b) => b.type === bundleType) ?? BUNDLES[0];
    const chosenEntrees = entrees.slice(0, bundle.maxEntrees);
    const chosenSides = sides.slice(0, isSplitSide ? 2 : 1);

    const hasSameSides = isSplitSide && sides[0] !== "" && sides[0] === sides[1];
    const isComplete =
        chosenEntrees.every((e) => e !== "") && chosenSides.every((s) => s !== "") && !hasSameSides;

    const entreeUpcharges = chosenEntrees.reduce(
        (sum, name) => sum + (entreeOptions.find((item) => item.name === name)?.upcharge ?? 0),
        0
    );
    const drinkPrice = drinkOptions.find((item) => item.name === drink)?.price ?? 0;
    const bundlePrice = bundle.basePrice + entreeUpcharges + drinkPrice;

    const areControlsDisabled = isLoading || loadError !== null || isAdding;

    /**
     * Changes the bundle type and clears any entree slots the new type doesn't have.
     *
     * @param type - The new bundle type.
     */
    function handleBundleTypeChange(type: BundleType) {
        const max = BUNDLES.find((b) => b.type === type)?.maxEntrees ?? 1;
        setBundleType(type);
        setEntrees((prev) => prev.map((name, i) => (i < max ? name : "")));
        setStatus(null);
    }

    /**
     * Turns half-and-half sides on or off. Turning it off clears the second side.
     *
     * @param split - True for half-and-half.
     */
    function handleSplitSideChange(split: boolean) {
        setIsSplitSide(split);
        if (!split) {
            setSides((prev) => replaceAt(prev, 1, ""));
        }
    }

    /** Clears the draft so the cashier can start the next bundle. */
    function resetDraft() {
        setBundleType("Bowl");
        setEntrees(Array(MAX_ENTREES).fill(""));
        setIsSplitSide(false);
        setSides(["", ""]);
        setDrink("");
    }

    /**
     * Writes the finished draft into the backend order (the one checkout reads),
     * then clears the draft. If any step fails, the half-built bundle is removed.
     */
    async function handleAddToOrder() {
        if (!isComplete || isAdding) {
            return;
        }
        setIsAdding(true);
        setStatus(null);

        let bundleId: number | null = null;
        try {
            bundleId = await createOrderBundle(bundleType);
            if (isSplitSide) {
                await toggleOrderSplitSide(bundleId);
            }

            for (const side of chosenSides) {
                await addOrderItem(bundleId, "sides", findItem(sideOptions, side));
            }
            for (const entree of chosenEntrees) {
                await addOrderItem(bundleId, "entrees", findItem(entreeOptions, entree));
            }
            if (drink !== "") {
                await addOrderItem(bundleId, "drinks", findItem(drinkOptions, drink));
            }

            resetDraft();
            setStatus({text: `${bundleType} added to the order.`, isError: false});
        } catch (e) {
            if (bundleId !== null) {
                await removeOrderBundle(bundleId).catch(() => undefined);
            }
            setStatus({text: `Could not add the bundle: ${String(e)}`, isError: true});
        } finally {
            setIsAdding(false);
        }
    }

    const missingHint = hasSameSides
        ? "Pick two different sides for half & half."
        : `Choose ${isSplitSide ? "2 sides" : "a side"} and ${bundle.maxEntrees} ${bundle.maxEntrees === 1 ? "entree" : "entrees"
        }.`;

    return (
        <main className="bg-orange-100 min-h-screen flex flex-col">
            <NavBar />

            <section className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
                <h1 className="text-center text-4xl font-bold mb-8">Cashier</h1>

                {loadError && (
                    <p
                        role="alert"
                        className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800"
                    >
                        Could not load the menu: {loadError}
                    </p>
                )}

                <div className="rounded-2xl bg-white p-6 shadow-md space-y-8 max-sm:p-4">
                    <h2 className="text-2xl font-bold">New Bundle</h2>

                    <div className="sm:w-1/2">
                        <label
                            htmlFor="bundle-type"
                            className={labelClass}
                        >
                            Bundle type
                        </label>
                        <select
                            id="bundle-type"
                            className={selectClass}
                            value={bundleType}
                            disabled={areControlsDisabled}
                            onChange={(e) => handleBundleTypeChange(e.target.value as BundleType)}
                        >
                            {BUNDLES.map((b) => (
                                <option
                                    key={b.type}
                                    value={b.type}
                                >
                                    {b.type} ({b.maxEntrees} {b.maxEntrees === 1 ? "entree" : "entrees"}, {money(b.basePrice)})
                                </option>
                            ))}
                        </select>
                    </div>

                    <fieldset className="max-sm:min-w-0">
                        <legend className={legendClass}>Side</legend>
                        <label className="mb-4 flex items-center gap-2 text-gray-800">
                            <input
                                type="checkbox"
                                className="h-5 w-5 accent-red-700"
                                checked={isSplitSide}
                                disabled={areControlsDisabled}
                                onChange={(e) => handleSplitSideChange(e.target.checked)}
                            />
                            Half &amp; half (split sides)
                        </label>
                        <div className="grid gap-6 sm:grid-cols-2">
                            {chosenSides.map((value, i) => (
                                <MenuSelect
                                    key={i}
                                    id={`side-${i}`}
                                    label={isSplitSide ? `Half ${i + 1}` : "Side"}
                                    placeholder="Choose a side"
                                    value={value}
                                    options={sideOptions}
                                    disabled={areControlsDisabled}
                                    onChange={(name) => setSides((prev) => replaceAt(prev, i, name))}
                                />
                            ))}
                        </div>
                    </fieldset>

                    {/* Entrees (the same entree may be chosen in more than one slot) */}
                    <fieldset className="max-sm:min-w-0">
                        <legend className={legendClass}>
                            {bundle.maxEntrees === 1 ? "Entree" : `Entrees (${bundle.maxEntrees})`}
                        </legend>
                        <div className="grid gap-6 sm:grid-cols-2">
                            {chosenEntrees.map((value, i) => (
                                <MenuSelect
                                    key={i}
                                    id={`entree-${i}`}
                                    label={`Entree ${i + 1}`}
                                    placeholder="Choose an entree"
                                    value={value}
                                    options={entreeOptions}
                                    disabled={areControlsDisabled}
                                    onChange={(name) => setEntrees((prev) => replaceAt(prev, i, name))}
                                />
                            ))}
                        </div>
                    </fieldset>

                    <div className="sm:w-1/2">
                        <MenuSelect
                            id="drink"
                            label="Drink (optional)"
                            placeholder="No drink"
                            value={drink}
                            options={drinkOptions}
                            disabled={areControlsDisabled}
                            showPrice
                            onChange={setDrink}
                        />
                    </div>

                    <div className="flex flex-col gap-4 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-2xl font-bold">
                            Bundle total: <span className="text-red-700">{money(bundlePrice)}</span>
                        </p>
                        <button
                            type="button"
                            className="rounded-lg bg-red-700 px-8 py-3 text-lg font-bold text-white hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
                            disabled={!isComplete || areControlsDisabled}
                            aria-describedby="add-hint"
                            onClick={handleAddToOrder}
                        >
                            {isAdding ? "Adding…" : "Add to Order"}
                        </button>
                    </div>

                    <p
                        id="add-hint"
                        className="text-sm text-gray-600"
                        hidden={isComplete}
                    >
                        {missingHint}
                    </p>
                    <p
                        aria-live="polite"
                        className={`font-semibold ${status?.isError ? "text-red-700" : "text-green-800"}`}
                    >
                        {status?.text}
                    </p>
                </div>
            </section>

            <Footer />
        </main>
    );
}
