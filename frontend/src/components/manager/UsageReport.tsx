import {useEffect, useState} from "react";

import {getUsage, type StorageFilter, type UsageByDay} from "../../services/managerRequests";
import {
    INPUT,
    LABEL,
    RED_BUTTON,
    ReportCard,
    RequestStatus,
    StorageFilters,
    daysAgo,
    errorMessage,
} from "./managerUi";

// Six hues checked for color-blind separation; lines also get end labels, so color is never the only cue.
const LINE_COLORS = ["#2563eb", "#c2410c", "#0d9488", "#7e22ce", "#be185d", "#4d7c0f"];
const WIDTH = 900;
const HEIGHT = 340;
const PAD = {left: 56, right: 190, top: 20, bottom: 44};

type Series = {
    name: string;
    color: string;
    values: number[];
};


/**
 * Rounds a maximum up to a tidy axis limit (e.g. 262 becomes 300).
 *
 * @param max the largest value on the chart
 * @returns the axis limit
 */
function niceMax(max: number): number {
    if (max <= 0) {
        return 10;
    }

    const step = 10 ** Math.floor(Math.log10(max));

    return Math.ceil(max / step) * step;
}


/**
 * Turns the backend's usage map into one line per ingredient, keeping the most-used ones.
 *
 * @param usage usage per day per ingredient
 * @returns the dates on the x-axis and the lines to draw
 */
function buildSeries(usage: UsageByDay): {days: string[]; series: Series[]; total: number} {
    const days = Object.keys(usage).sort();
    const totals = new Map<string, number>();

    for (const day of days) {
        for (const [name, amount] of Object.entries(usage[day])) {
            totals.set(name, (totals.get(name) ?? 0) + amount);
        }
    }

    const topNames = [...totals.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, LINE_COLORS.length)
        .map(([name]) => name);

    const series = topNames.map((name, index) => ({
        name,
        color: LINE_COLORS[index],
        values: days.map((day) => usage[day][name] ?? 0),
    }));

    return {days, series, total: totals.size};
}


/**
 * Formats "2026-12-06" as "Dec 6".
 *
 * @param day the date string
 * @returns the short label
 */
function shortDay(day: string): string {
    const [year, month, date] = day.split("-").map(Number);

    return new Date(year, month - 1, date).toLocaleDateString("en-US", {month: "short", day: "numeric"});
}


type UsageChartProps = {
    days: string[];
    series: Series[];
};


/**
 * Line chart of daily usage, one line per ingredient, each labeled at its end.
 *
 * @param days dates on the x-axis
 * @param series the lines to draw
 * @returns the chart
 */
function UsageChart({days, series}: UsageChartProps) {
    const plotWidth = WIDTH - PAD.left - PAD.right;
    const plotHeight = HEIGHT - PAD.top - PAD.bottom;
    const yMax = niceMax(Math.max(...series.flatMap((line) => line.values)));
    /** Maps a day index to its horizontal position on the chart. */
    const x = (index: number) => PAD.left + (days.length === 1 ? plotWidth / 2 : (index * plotWidth) / (days.length - 1));
    /** Maps an ingredient quantity to its vertical position on the chart. */
    const y = (value: number) => PAD.top + plotHeight * (1 - value / yMax);
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((share) => Math.round(yMax * share));

    // Spread end labels at least 16px apart so they never overlap.
    const endLabels = series
        .map((line) => ({line, y: y(line.values[line.values.length - 1])}))
        .sort((a, b) => a.y - b.y);

    for (let index = 1; index < endLabels.length; index++) {
        endLabels[index].y = Math.max(endLabels[index].y, endLabels[index - 1].y + 16);
    }

    const summary = series
        .map((line) => `${line.name} ${Math.min(...line.values)} to ${Math.max(...line.values)} units a day`)
        .join("; ");

    return (
        <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            width="100%"
            role="img"
            aria-label={`Line chart of ingredient usage per day from ${shortDay(days[0])} to ${shortDay(days[days.length - 1])}. ${summary}.`}
            className="block max-w-[900px] max-sm:min-w-[640px]"
        >
            {ticks.map((tick) => (
                <g key={tick}>
                    <line
                        x1={PAD.left}
                        x2={PAD.left + plotWidth}
                        y1={y(tick)}
                        y2={y(tick)}
                        stroke="#e5e7eb"
                    />
                    <text
                        x={PAD.left - 8}
                        y={y(tick) + 4}
                        textAnchor="end"
                        fontSize="13"
                        fill="#4b5563"
                    >{tick}</text>
                </g>
            ))}
            <text
                x={14}
                y={PAD.top + plotHeight / 2}
                transform={`rotate(-90 14 ${PAD.top + plotHeight / 2})`}
                textAnchor="middle"
                fontSize="13"
                fill="#4b5563"
            >
                Units used
            </text>
            {days.map((day, index) => (
                (days.length <= 10 || index % Math.ceil(days.length / 10) === 0) && (
                    <text
                        key={day}
                        x={x(index)}
                        y={HEIGHT - 16}
                        textAnchor="middle"
                        fontSize="13"
                        fill="#4b5563"
                    >{shortDay(day)}</text>
                )
            ))}
            {series.map((line) => (
                <g key={line.name}>
                    <polyline
                        points={line.values.map((value, index) => `${x(index)},${y(value)}`).join(" ")}
                        fill="none"
                        stroke={line.color}
                        strokeWidth="2"
                        strokeLinejoin="round"
                    />
                    {line.values.map((value, index) => (
                        <circle
                            key={days[index]}
                            cx={x(index)}
                            cy={y(value)}
                            r="4"
                            fill={line.color}
                            stroke="#ffffff"
                            strokeWidth="2"
                        />
                    ))}
                </g>
            ))}
            {endLabels.map((label) => (
                <text
                    key={label.line.name}
                    x={x(days.length - 1) + 10}
                    y={label.y + 4}
                    fontSize="13"
                    fill="#111827"
                >
                    {label.line.name} {Math.round(label.line.values[label.line.values.length - 1])}
                </text>
            ))}
        </svg>
    );
}


/**
 * Ingredient Usage report: daily usage chart with storage filters and a date range.
 *
 * @returns the usage report card
 */
export default function UsageReport() {
    const [storage, setStorage] = useState<StorageFilter>("all");
    const [startDate, setStartDate] = useState(daysAgo(6));
    const [endDate, setEndDate] = useState(daysAgo(0));
    const [usage, setUsage] = useState<UsageByDay>({});
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Loads usage for a storage filter and the dates in the form.
     *
     * @param filter the storage filter to load
     */
    async function loadUsage(filter: StorageFilter): Promise<void> {
        if (startDate > endDate) {
            setError("The start date must be on or before the end date.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            setUsage(await getUsage(filter, startDate, endDate));
        } catch (requestError) {
            setError(errorMessage(requestError));
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        void loadUsage(storage);
        // Reload when the storage filter changes; date changes reload through the Generate button.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storage]);

    const {days, series, total} = buildSeries(usage);

    return (
        <ReportCard
            id="usage-heading"
            title="Ingredient Usage"
            description="Units of each ingredient used per day. Filter by where it is stored."
        >
            <StorageFilters
                groupLabel="Filter usage by storage"
                value={storage}
                onChange={setStorage}
            />

            <form
                className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] items-end gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    void loadUsage(storage);
                }}
            >
                <div>
                    <label
                        htmlFor="usage-start-date"
                        className={LABEL}
                    >Start Date</label>
                    <input
                        id="usage-start-date"
                        className={INPUT}
                        type="date"
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                        required
                    />
                </div>
                <div>
                    <label
                        htmlFor="usage-end-date"
                        className={LABEL}
                    >End Date</label>
                    <input
                        id="usage-end-date"
                        className={INPUT}
                        type="date"
                        value={endDate}
                        onChange={(event) => setEndDate(event.target.value)}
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

            {!isLoading && !error && days.length === 0 && (
                <p className="font-bold">No ingredients were used in this date range.</p>
            )}

            {days.length > 0 && series.length > 0 && (
                <>
                    {total > series.length && (
                        <p className="text-gray-700">
                            Showing the {series.length} most-used of {total} ingredients. Pick Pantry, Fridge, or Freezer to see others.
                        </p>
                    )}
                    <ul
                        aria-label="Legend"
                        className="flex flex-wrap gap-4 text-[15px]"
                    >
                        {series.map((line) => (
                            <li
                                key={line.name}
                                className="flex items-center gap-1.5"
                            >
                                <span
                                    aria-hidden="true"
                                    className="inline-block size-3.5 rounded"
                                    style={{background: line.color}}
                                />
                                {line.name}
                            </li>
                        ))}
                    </ul>
                    <div className="max-sm:overflow-x-auto">
                        <UsageChart
                            days={days}
                            series={series}
                        />
                    </div>
                </>
            )}
        </ReportCard>
    );
}
