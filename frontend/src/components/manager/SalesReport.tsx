import {useEffect, useState} from "react";

import {getSalesReport, type SaleRow} from "../../services/managerRequests";
import {
    INPUT,
    LABEL,
    OUTLINE_BUTTON,
    RED_BUTTON,
    ReportCard,
    RequestStatus,
    TABLE_BOX,
    TABLE_HEAD,
    daysAgo,
    errorMessage,
    formatMoney,
} from "./managerUi";

const TOP_COUNT = 10;


/**
 * Sales Report: revenue for each menu item between two dates and times.
 *
 * @returns the sales report card
 */
export default function SalesReport() {
    const [startDate, setStartDate] = useState(daysAgo(7));
    const [startTime, setStartTime] = useState("00:00");
    const [endDate, setEndDate] = useState(daysAgo(0));
    const [endTime, setEndTime] = useState("23:59:59");
    const [rows, setRows] = useState<SaleRow[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showAll, setShowAll] = useState(false);
    const [rangeText, setRangeText] = useState("");

    /**
     * Loads the report for the dates and times currently in the form.
     */
    async function loadReport(): Promise<void> {
        const start = `${startDate}T${startTime}`;
        const end = `${endDate}T${endTime}`;

        if (start > end) {
            setError("The start must be before the end.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            setRows(await getSalesReport(start, end));
            setShowAll(false);
            setRangeText(`${startDate} ${startTime} to ${endDate} ${endTime}`);
        } catch (requestError) {
            setError(errorMessage(requestError));
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        void loadReport();
        // Load once with the default range; later loads come from the Generate button.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const shownRows = showAll ? rows : rows.slice(0, TOP_COUNT);

    return (
        <ReportCard
            id="sales-heading"
            title="Sales Report"
            description="Revenue from each menu item between two dates and times."
        >
            <form
                className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] items-end gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    void loadReport();
                }}
            >
                <div>
                    <label
                        htmlFor="sales-start-date"
                        className={LABEL}
                    >Start Date</label>
                    <input
                        id="sales-start-date"
                        className={INPUT}
                        type="date"
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                        required
                    />
                </div>
                <div>
                    <label
                        htmlFor="sales-start-time"
                        className={LABEL}
                    >Start Time</label>
                    <input
                        id="sales-start-time"
                        className={INPUT}
                        type="time"
                        value={startTime}
                        onChange={(event) => setStartTime(event.target.value)}
                        required
                    />
                </div>
                <div>
                    <label
                        htmlFor="sales-end-date"
                        className={LABEL}
                    >End Date</label>
                    <input
                        id="sales-end-date"
                        className={INPUT}
                        type="date"
                        value={endDate}
                        onChange={(event) => setEndDate(event.target.value)}
                        required
                    />
                </div>
                <div>
                    <label
                        htmlFor="sales-end-time"
                        className={LABEL}
                    >End Time</label>
                    <input
                        id="sales-end-time"
                        className={INPUT}
                        type="time"
                        value={endTime}
                        onChange={(event) => setEndTime(event.target.value)}
                        required
                    />
                </div>
                <button
                    type="submit"
                    className={RED_BUTTON}
                    disabled={isLoading}
                >
                    Generate
                </button>
            </form>

            <RequestStatus
                isLoading={isLoading}
                error={error}
            />

            {!error && rangeText && (
                <p className="font-bold">
                    {rows.length === 0
                        ? `No sales from ${rangeText}.`
                        : `${rangeText}: ${showAll ? "all" : `top ${shownRows.length} of`} ${rows.length} items by revenue`}
                </p>
            )}

            {rows.length > 0 && (
                <div className={TABLE_BOX}>
                    <table className="w-full border-collapse">
                        <caption className="sr-only">Revenue per menu item, highest first</caption>
                        <thead className={TABLE_HEAD}>
                            <tr>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left"
                                >Menu Item</th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >Revenue</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shownRows.map((row, index) => (
                                <tr
                                    key={row.name}
                                    className={`border-t border-gray-200 ${index % 2 ? "bg-gray-50" : "bg-white"}`}
                                >
                                    <th
                                        scope="row"
                                        className="px-4 py-2.5 text-left font-semibold"
                                    >{row.name}</th>
                                    <td className="px-4 py-2.5 text-right">{formatMoney(row.revenue)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {rows.length > TOP_COUNT && (
                <button
                    type="button"
                    className={`${OUTLINE_BUTTON} self-start`}
                    onClick={() => setShowAll(!showAll)}
                >
                    {showAll ? `Show Top ${TOP_COUNT}` : `Show All ${rows.length} Items`}
                </button>
            )}
        </ReportCard>
    );
}
