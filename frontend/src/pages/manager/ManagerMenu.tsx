import {useEffect, useState} from "react";

import ManagerLayout from "../../components/manager/ManagerLayout";
import {
    FOCUS,
    RequestStatus,
    TABLE_BOX,
    TABLE_HEAD,
    errorMessage,
    formatMoney,
} from "../../components/manager/managerUi";
import {
    getMenu,
    updateMenuItem,
    type ManagerMenuItem,
    type MenuCategory,
    type MenuEdit,
} from "../../services/managerRequests";

type SortKey = "on" | "name" | "category" | "price" | "premiumUpcharge";

const COLUMNS: {key: SortKey; label: string}[] = [
    {key: "on", label: "On Menu"},
    {key: "name", label: "Name"},
    {key: "category", label: "Category"},
    {key: "price", label: "Price"},
    {key: "premiumUpcharge", label: "Premium Upcharge"},
];

const CATEGORIES: MenuCategory[] = ["APPETIZER", "DRINK", "ENTREE", "SIDE"];
const CELL_INPUT = `min-h-11 w-32 rounded-lg border border-gray-500 bg-white px-2.5 py-2 text-[15px] text-gray-900 ${FOCUS}`;

type RowForm = {
    category: MenuCategory;
    price: string;
    premiumUpcharge: string;
};


/**
 * Gets the value a menu item is sorted by for one column.
 *
 * @param item the menu item
 * @param key the column
 * @returns a sortable value
 */
function sortValue(item: ManagerMenuItem, key: SortKey): string | number {
    if (key === "on") {
        return item.status === "ACTIVE" ? 1 : 0;
    }

    return item[key];
}


/**
 * Manager Menu Configuration page: sortable table with an On Menu switch and inline editing.
 *
 * @returns the menu configuration page
 */
export default function ManagerMenu() {
    const [items, setItems] = useState<ManagerMenuItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [sortKey, setSortKey] = useState<SortKey>("name");
    const [isAscending, setIsAscending] = useState(true);
    const [editingName, setEditingName] = useState<string | null>(null);
    const [form, setForm] = useState<RowForm | null>(null);
    const [busyName, setBusyName] = useState<string | null>(null);
    const [message, setMessage] = useState("");

    /**
     * Loads every menu item from the backend.
     */
    async function loadMenu(): Promise<void> {
        setIsLoading(true);
        setError(null);

        try {
            setItems(await getMenu());
        } catch (requestError) {
            setError(errorMessage(requestError));
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        void loadMenu();
    }, []);

    /**
     * Sorts by a column, flipping the direction if it is already the sort column.
     *
     * @param key the column to sort by
     */
    function sortBy(key: SortKey): void {
        setIsAscending(key === sortKey ? !isAscending : true);
        setSortKey(key);
    }

    /**
     * Turns one item on or off the menu.
     *
     * @param item the item to switch
     */
    async function toggleItem(item: ManagerMenuItem): Promise<void> {
        const turnOn = item.status !== "ACTIVE";

        setBusyName(item.name);
        setError(null);

        try {
            await updateMenuItem(item.name, {active: turnOn});
            setItems((current) => current.map((row) => (
                row.name === item.name ? {...row, status: turnOn ? "ACTIVE" : "INACTIVE"} : row
            )));
            setMessage(`${item.name} is now ${turnOn ? "on" : "off"} the menu.`);
        } catch (requestError) {
            setError(errorMessage(requestError));
        } finally {
            setBusyName(null);
        }
    }

    /**
     * Opens inline editing for one row.
     *
     * @param item the item to edit
     */
    function startEdit(item: ManagerMenuItem): void {
        setEditingName(item.name);
        setForm({
            category: item.category,
            price: item.price.toFixed(2),
            premiumUpcharge: item.premiumUpcharge.toFixed(2),
        });
        setError(null);
        setMessage("");
    }

    /**
     * Checks the row's values and saves only what changed.
     *
     * @param item the item before editing
     */
    async function saveEdit(item: ManagerMenuItem): Promise<void> {
        if (!form) {
            return;
        }

        const price = Number(form.price);
        const upcharge = Number(form.premiumUpcharge);

        if (form.price.trim() === "" || !Number.isFinite(price) || price < 0) {
            setError(`Price for ${item.name} must be a number 0 or greater.`);
            return;
        }

        if (form.premiumUpcharge.trim() === "" || !Number.isFinite(upcharge) || upcharge < 0) {
            setError(`Premium Upcharge for ${item.name} must be a number 0 or greater.`);
            return;
        }

        const edit: MenuEdit = {};

        if (form.category !== item.category) {
            edit.category = form.category;
        }

        if (price !== item.price) {
            edit.price = price;
        }

        if (upcharge !== item.premiumUpcharge) {
            edit.premiumUpcharge = upcharge;
        }

        setBusyName(item.name);
        setError(null);

        try {
            if (Object.keys(edit).length > 0) {
                await updateMenuItem(item.name, edit);
            }

            setItems((current) => current.map((row) => (
                row.name === item.name ? {...row, category: form.category, price, premiumUpcharge: upcharge} : row
            )));
            setMessage(`Saved changes to ${item.name}.`);
            setEditingName(null);
            setForm(null);
        } catch (requestError) {
            setError(errorMessage(requestError));
        } finally {
            setBusyName(null);
        }
    }

    const sorted = [...items].sort((a, b) => {
        const first = sortValue(a, sortKey);
        const second = sortValue(b, sortKey);
        const order = first < second ? -1 : first > second ? 1 : 0;

        return isAscending ? order : -order;
    });
    const sortLabel = COLUMNS.find((column) => column.key === sortKey)?.label ?? "Name";

    return (
        <ManagerLayout
            title="Menu Configuration"
            description="Turn items on or off and edit their category, price, and upcharge."
        >
            <p className="text-gray-700">
                Select a column heading to sort. Items that are Off are hidden from customers and cashiers.
            </p>

            <p
                role="status"
                className="font-semibold text-gray-800"
            >
                {isLoading ? "Loading…" : message}
            </p>
            <RequestStatus
                isLoading={false}
                error={error}
            />

            {items.length > 0 && (
                <div className={`${TABLE_BOX} shadow-xl`}>
                    <table className="w-full border-collapse">
                        <caption className="sr-only">
                            Menu items, sorted by {sortLabel}, {isAscending ? "ascending" : "descending"}
                        </caption>
                        <thead className={TABLE_HEAD}>
                            <tr>
                                {COLUMNS.map((column) => (
                                    <th
                                        key={column.key}
                                        scope="col"
                                        aria-sort={column.key === sortKey ? (isAscending ? "ascending" : "descending") : "none"}
                                        className="p-0 text-left"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => sortBy(column.key)}
                                            className={`flex min-h-11 w-full items-center gap-1.5 whitespace-nowrap px-4 py-3 text-left font-bold ${FOCUS}`}
                                        >
                                            {column.label}
                                            <span aria-hidden="true">
                                                {column.key === sortKey ? (isAscending ? "▲" : "▼") : ""}
                                            </span>
                                        </button>
                                    </th>
                                ))}
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left"
                                >Edit</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sorted.map((item, index) => {
                                const isOn = item.status === "ACTIVE";
                                const isEditing = editingName === item.name && form !== null;
                                const isBusy = busyName === item.name;
                                const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

                                return (
                                    <tr
                                        key={item.id}
                                        className={`border-t border-gray-200 ${isEditing ? "bg-red-50" : index % 2 ? "bg-gray-50" : "bg-white"}`}
                                    >
                                        <td className="px-4 py-2">
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={isOn}
                                                aria-label={`${item.name} on menu`}
                                                disabled={isBusy}
                                                onClick={() => void toggleItem(item)}
                                                className={`inline-flex min-h-11 items-center gap-2 font-bold disabled:opacity-60 ${FOCUS}`}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className={`relative inline-block h-6 w-11 rounded-full ${isOn ? "bg-emerald-700" : "bg-gray-500"}`}
                                                >
                                                    <span className={`absolute top-[3px] size-[18px] rounded-full bg-white ${isOn ? "left-[23px]" : "left-[3px]"}`} />
                                                </span>
                                                {isOn ? "On" : "Off"}
                                            </button>
                                        </td>
                                        <th
                                            scope="row"
                                            className={`px-4 py-2.5 text-left font-semibold ${isOn ? "text-gray-900" : "text-gray-600"}`}
                                        >
                                            {item.name}
                                        </th>
                                        {isEditing && form ? (
                                            <>
                                                <td className="px-4 py-2">
                                                    <label
                                                        htmlFor={`cat-${slug}`}
                                                        className="sr-only"
                                                    >Category for {item.name}</label>
                                                    <select
                                                        id={`cat-${slug}`}
                                                        className={`${CELL_INPUT} w-36`}
                                                        value={form.category}
                                                        onChange={(event) => setForm({...form, category: event.target.value as MenuCategory})}
                                                    >
                                                        {CATEGORIES.map((category) => (
                                                            <option
                                                                key={category}
                                                                value={category}
                                                            >{category}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="px-4 py-2">
                                                    <label
                                                        htmlFor={`price-${slug}`}
                                                        className="sr-only"
                                                    >Price in dollars for {item.name}</label>
                                                    <input
                                                        id={`price-${slug}`}
                                                        className={CELL_INPUT}
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={form.price}
                                                        onChange={(event) => setForm({...form, price: event.target.value})}
                                                    />
                                                </td>
                                                <td className="px-4 py-2">
                                                    <label
                                                        htmlFor={`up-${slug}`}
                                                        className="sr-only"
                                                    >Premium upcharge in dollars for {item.name}</label>
                                                    <input
                                                        id={`up-${slug}`}
                                                        className={CELL_INPUT}
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={form.premiumUpcharge}
                                                        onChange={(event) => setForm({...form, premiumUpcharge: event.target.value})}
                                                    />
                                                </td>
                                                <td className="px-4 py-2">
                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => void saveEdit(item)}
                                                            className={`min-h-11 rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800 disabled:bg-gray-400 ${FOCUS}`}
                                                        >
                                                            {isBusy ? "Saving…" : "Save"}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setEditingName(null);
                                                                setForm(null);
                                                            }}
                                                            className={`min-h-11 rounded-xl border border-gray-500 bg-white px-4 py-2 font-bold text-gray-900 hover:bg-gray-100 ${FOCUS}`}
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-4 py-2.5">{item.category}</td>
                                                <td className="px-4 py-2.5">{formatMoney(item.price)}</td>
                                                <td className="px-4 py-2.5">{formatMoney(item.premiumUpcharge)}</td>
                                                <td className="px-4 py-2">
                                                    <button
                                                        type="button"
                                                        aria-label={`Edit ${item.name}`}
                                                        onClick={() => startEdit(item)}
                                                        className={`min-h-11 rounded-xl border-2 border-red-700 bg-white px-5 py-2 font-bold text-red-700 hover:bg-red-50 ${FOCUS}`}
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </ManagerLayout>
    );
}
