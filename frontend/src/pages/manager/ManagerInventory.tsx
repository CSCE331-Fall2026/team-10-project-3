import {useEffect, useRef, useState} from "react";

import ManagerLayout from "../../components/manager/ManagerLayout";
import {
    CARD,
    INPUT,
    LABEL,
    RED_BUTTON,
    RequestStatus,
    ToggleButton,
    FOCUS,
    errorMessage,
} from "../../components/manager/managerUi";
import {
    getInventory,
    updateInventoryItem,
    type InventoryEdit,
    type InventoryItem,
    type StorageFilter,
    type StorageType,
} from "../../services/managerRequests";

type FilterName = "All" | "Low Stock" | "Pantry" | "Fridge" | "Freezer";

const FILTERS: {name: FilterName; storage: StorageFilter; lowStock: boolean}[] = [
    {name: "All", storage: "all", lowStock: false},
    {name: "Low Stock", storage: "all", lowStock: true},
    {name: "Pantry", storage: "pantry", lowStock: false},
    {name: "Fridge", storage: "fridge", lowStock: false},
    {name: "Freezer", storage: "freezer", lowStock: false},
];

const STORAGE_NAMES: Record<StorageType, string> = {
    Dry: "Pantry",
    Refrigerated: "Fridge",
    Frozen: "Freezer",
};

type EditForm = {
    currentQuantity: string;
    minimumRestock: string;
    storageType: StorageType;
    shelfLifeDays: string;
};


/**
 * Checks the edit form and builds a request with only the fields that changed.
 *
 * @param item the item before editing
 * @param form the values in the form
 * @returns the changes to send, or an error sentence
 */
function buildEdit(item: InventoryItem, form: EditForm): {edit?: InventoryEdit; error?: string} {
    const quantity = Number(form.currentQuantity);
    const restock = Number(form.minimumRestock);
    const shelfLife = Number(form.shelfLifeDays);

    if (form.currentQuantity.trim() === "" || !Number.isFinite(quantity) || quantity < 0) {
        return {error: "Current Quantity must be a number 0 or greater."};
    }

    if (form.minimumRestock.trim() === "" || !Number.isFinite(restock) || restock < 0) {
        return {error: "Restock Level must be a number 0 or greater."};
    }

    if (!Number.isInteger(shelfLife) || shelfLife < 1) {
        return {error: "Shelf Life must be a whole number of days, 1 or more."};
    }

    const edit: InventoryEdit = {};

    if (quantity !== item.currentQuantity) {
        edit.currentQuantity = quantity;
    }

    if (restock !== item.minimumRestock) {
        edit.minimumRestock = restock;
    }

    if (form.storageType !== item.storageType) {
        edit.storageType = form.storageType;
    }

    if (shelfLife !== item.shelfLifeDays) {
        edit.shelfLifetime = shelfLife;
    }

    return {edit};
}


/**
 * Manager Inventory page: filterable item cards and an edit panel for one item at a time.
 *
 * @returns the inventory page
 */
export default function ManagerInventory() {
    const [filter, setFilter] = useState<FilterName>("All");
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [editing, setEditing] = useState<InventoryItem | null>(null);
    const [form, setForm] = useState<EditForm | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [savedMessage, setSavedMessage] = useState("");
    const editHeading = useRef<HTMLHeadingElement>(null);

    /**
     * Loads the items for the selected filter.
     *
     * @param name the filter to load
     */
    async function loadItems(name: FilterName): Promise<void> {
        const choice = FILTERS.find((option) => option.name === name) ?? FILTERS[0];

        setIsLoading(true);
        setLoadError(null);

        try {
            const loaded = await getInventory(choice.storage, choice.lowStock);

            setItems([...loaded].sort((a, b) => a.name.localeCompare(b.name)));
        } catch (requestError) {
            setLoadError(errorMessage(requestError));
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        void loadItems(filter);
        // Reload only when the filter changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter]);

    useEffect(() => {
        if (editing) {
            editHeading.current?.focus();
        }
    }, [editing]);

    /**
     * Opens the edit panel for one item.
     *
     * @param item the item to edit
     */
    function startEdit(item: InventoryItem): void {
        setEditing(item);
        setForm({
            currentQuantity: String(item.currentQuantity),
            minimumRestock: String(item.minimumRestock),
            storageType: item.storageType,
            shelfLifeDays: String(item.shelfLifeDays),
        });
        setFormError(null);
        setSavedMessage("");
    }

    /**
     * Checks the form, saves only the changed fields, and reloads the list.
     */
    async function saveEdit(): Promise<void> {
        if (!editing || !form) {
            return;
        }

        const {edit, error} = buildEdit(editing, form);

        if (error || !edit) {
            setFormError(error ?? "Check the form and try again.");
            return;
        }

        setIsSaving(true);
        setFormError(null);

        try {
            if (Object.keys(edit).length > 0) {
                await updateInventoryItem(editing.name, edit);
            }

            setSavedMessage(`Saved changes to ${editing.name}.`);
            setEditing(null);
            setForm(null);
            await loadItems(filter);
        } catch (requestError) {
            setFormError(errorMessage(requestError));
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <ManagerLayout
            title="Inventory"
            description="Check stock levels and update any item."
        >
            <div
                role="group"
                aria-label="Filter inventory"
                className="flex flex-wrap gap-2"
            >
                {FILTERS.map((option) => (
                    <ToggleButton
                        key={option.name}
                        label={option.name}
                        isPressed={filter === option.name}
                        onPress={() => setFilter(option.name)}
                    />
                ))}
            </div>

            <p
                role="status"
                className="text-gray-700"
            >
                {savedMessage || (isLoading ? "Loading…" : `Showing ${items.length} items. Low Stock means the amount in stock is at or below the restock level.`)}
            </p>

            {editing && form && (
                <section
                    aria-labelledby="edit-heading"
                    className={`${CARD} border-2 border-red-700`}
                >
                    <div>
                        <h2
                            id="edit-heading"
                            ref={editHeading}
                            tabIndex={-1}
                            className="text-2xl font-bold"
                        >
                            Edit Inventory Item: {editing.name}
                        </h2>
                        <p className="mt-1 text-gray-700">
                            Change any field, then save. Fields you don't change keep their current value.
                        </p>
                    </div>

                    {formError && (
                        <p
                            role="alert"
                            className="rounded-lg border border-red-700 bg-red-50 px-4 py-3 font-semibold text-red-900"
                        >
                            {formError}
                        </p>
                    )}

                    <form
                        className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] items-start gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            void saveEdit();
                        }}
                    >
                        <div>
                            <label
                                htmlFor="inv-qty"
                                className={LABEL}
                            >Current Quantity</label>
                            <input
                                id="inv-qty"
                                className={INPUT}
                                type="number"
                                min="0"
                                step="any"
                                value={form.currentQuantity}
                                onChange={(event) => setForm({...form, currentQuantity: event.target.value})}
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="inv-restock"
                                className={LABEL}
                            >Restock Level</label>
                            <input
                                id="inv-restock"
                                className={INPUT}
                                type="number"
                                min="0"
                                step="any"
                                aria-describedby="inv-restock-hint"
                                value={form.minimumRestock}
                                onChange={(event) => setForm({...form, minimumRestock: event.target.value})}
                            />
                            <p
                                id="inv-restock-hint"
                                className="mt-1.5 text-sm text-gray-600"
                            >Low Stock when at or below this.</p>
                        </div>
                        <div>
                            <label
                                htmlFor="inv-storage"
                                className={LABEL}
                            >Storage Type</label>
                            <select
                                id="inv-storage"
                                className={INPUT}
                                value={form.storageType}
                                onChange={(event) => setForm({...form, storageType: event.target.value as StorageType})}
                            >
                                <option value="Dry">Pantry (Dry)</option>
                                <option value="Refrigerated">Fridge (Refrigerated)</option>
                                <option value="Frozen">Freezer (Frozen)</option>
                            </select>
                        </div>
                        <div>
                            <label
                                htmlFor="inv-shelf"
                                className={LABEL}
                            >Shelf Life (Days)</label>
                            <input
                                id="inv-shelf"
                                className={INPUT}
                                type="number"
                                min="1"
                                step="1"
                                aria-describedby="inv-shelf-hint"
                                value={form.shelfLifeDays}
                                onChange={(event) => setForm({...form, shelfLifeDays: event.target.value})}
                            />
                            <p
                                id="inv-shelf-hint"
                                className="mt-1.5 text-sm text-gray-600"
                            >Optional. Whole number, 1 or more.</p>
                        </div>
                        <div className="col-span-full flex flex-wrap gap-2">
                            <button
                                type="submit"
                                className={RED_BUTTON}
                                disabled={isSaving}
                            >
                                {isSaving ? "Saving…" : "Save Changes"}
                            </button>
                            <button
                                type="button"
                                className={`min-h-11 rounded-xl border border-gray-500 bg-white px-6 py-3 font-bold text-gray-900 hover:bg-gray-100 ${FOCUS}`}
                                onClick={() => {
                                    setEditing(null);
                                    setForm(null);
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <RequestStatus
                isLoading={false}
                error={loadError}
            />

            <h2 className="mt-2 text-2xl font-bold">Items</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
                {items.map((item) => {
                    const isLow = item.currentQuantity <= item.minimumRestock;

                    return (
                        <li
                            key={item.id}
                            className={`flex flex-col gap-2 rounded-lg bg-white p-4 shadow-lg ${isLow ? "border-2 border-red-700" : "border border-gray-300"}`}
                        >
                            <h3 className="text-lg font-bold">{item.name}</h3>
                            <p className="self-start rounded-full bg-gray-100 px-2.5 py-0.5 text-sm text-gray-800">
                                {STORAGE_NAMES[item.storageType] ?? item.storageType}
                            </p>
                            {isLow && (
                                <p className="flex items-center gap-1.5 text-sm font-bold text-red-800">
                                    <svg
                                        aria-hidden="true"
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M12 9v4" />
                                        <path d="M12 17h.01" />
                                        <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                                    </svg>
                                    Low Stock
                                </p>
                            )}
                            <dl className="grid grid-cols-[auto_auto] gap-x-2 gap-y-0.5 text-[15px]">
                                <dt className="text-gray-600">In Stock</dt>
                                <dd className="text-right font-bold">{item.currentQuantity}</dd>
                                <dt className="text-gray-600">Restock At</dt>
                                <dd className="text-right">{item.minimumRestock}</dd>
                                <dt className="text-gray-600">Shelf Life</dt>
                                <dd className="text-right">{item.shelfLifeDays} days</dd>
                            </dl>
                            <button
                                type="button"
                                aria-label={`Edit ${item.name}`}
                                className={`mt-auto min-h-11 rounded-xl border-2 border-red-700 bg-white px-4 py-2 font-bold text-red-700 hover:bg-red-50 ${FOCUS}`}
                                onClick={() => startEdit(item)}
                            >
                                Edit
                            </button>
                        </li>
                    );
                })}
            </ul>
        </ManagerLayout>
    );
}
