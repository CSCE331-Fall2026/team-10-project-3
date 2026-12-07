import {useEffect, useState} from "react";

import {getRestockReport, type InventoryItem, type StorageFilter} from "../../services/managerRequests";
import {
    ReportCard,
    RequestStatus,
    StorageFilters,
    TABLE_BOX,
    TABLE_HEAD,
    errorMessage,
} from "./managerUi";

const STORAGE_NAMES: Record<string, string> = {
    Dry: "Pantry",
    Refrigerated: "Fridge",
    Frozen: "Freezer",
};


/**
 * How far below its restock level an item is, as a percent (0 when it is exactly at the level).
 *
 * @param item the inventory item
 * @returns the shortfall percent, 0 to 100
 */
function shortfallPercent(item: InventoryItem): number {
    if (item.minimumRestock <= 0) {
        return 0;
    }

    return Math.max(0, ((item.minimumRestock - item.currentQuantity) / item.minimumRestock) * 100);
}


/**
 * Restock Report: items at or below their restock level, furthest below first.
 *
 * @returns the restock report card
 */
export default function RestockReport() {
    const [storage, setStorage] = useState<StorageFilter>("all");
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isCurrent = true;

        setIsLoading(true);
        setError(null);

        getRestockReport(storage)
            .then((loaded) => {
                if (isCurrent) {
                    setItems([...loaded].sort((a, b) => shortfallPercent(b) - shortfallPercent(a)));
                }
            })
            .catch((requestError: unknown) => {
                if (isCurrent) {
                    setError(errorMessage(requestError));
                }
            })
            .finally(() => {
                if (isCurrent) {
                    setIsLoading(false);
                }
            });

        // Ignore a slow response if the filter changed before it arrived.
        return () => {
            isCurrent = false;
        };
    }, [storage]);

    return (
        <ReportCard
            id="restock-heading"
            title="Restock Report"
            description="Items at or below their restock level, sorted by how far below they are. Short shelf life means order smaller amounts more often."
        >
            <StorageFilters
                groupLabel="Filter restock report by storage"
                value={storage}
                onChange={setStorage}
            />

            <RequestStatus
                isLoading={isLoading}
                error={error}
            />

            {!isLoading && !error && items.length === 0 && (
                <p className="font-bold">Nothing needs restocking here.</p>
            )}

            {items.length > 0 && (
                <div className={TABLE_BOX}>
                    <table className="w-full border-collapse">
                        <caption className="sr-only">Items at or below restock level, furthest below first</caption>
                        <thead className={TABLE_HEAD}>
                            <tr>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left"
                                >Item</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left"
                                >Storage</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >In Stock</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >Restock At</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >Amount Needed</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left"
                                >Below Restock By</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >Shelf Life (Days)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, index) => {
                                const percent = shortfallPercent(item);

                                return (
                                    <tr
                                        key={item.id}
                                        className={`border-t border-gray-200 ${index % 2 ? "bg-gray-50" : "bg-white"}`}
                                    >
                                        <th
                                            scope="row"
                                            className="px-4 py-2.5 text-left font-semibold"
                                        >{item.name}</th>
                                        <td className="px-4 py-2.5">{STORAGE_NAMES[item.storageType] ?? item.storageType}</td>
                                        <td className="px-4 py-2.5 text-right">{item.currentQuantity}</td>
                                        <td className="px-4 py-2.5 text-right">{item.minimumRestock}</td>
                                        <td className="px-4 py-2.5 text-right font-bold">{Math.max(0, item.minimumRestock - item.currentQuantity)}</td>
                                        <td className="px-4 py-2.5">
                                            <div className="flex items-center gap-2">
                                                <span className="min-w-12 text-right">{Math.round(percent)}%</span>
                                                <span
                                                    aria-hidden="true"
                                                    className="inline-block h-2.5 w-30 rounded bg-gray-200"
                                                >
                                                    <span
                                                        className="block h-2.5 rounded bg-red-700"
                                                        style={{width: `${percent}%`}}
                                                    />
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 text-right">{item.shelfLifeDays}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </ReportCard>
    );
}
