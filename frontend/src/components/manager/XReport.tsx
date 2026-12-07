import {useEffect, useState} from "react";

import {getXReport, type HourlyRevenue} from "../../services/managerRequests";
import {
    ReportCard,
    RequestStatus,
    STORE_TIME_ZONE,
    errorMessage,
    formatMoney,
    storeHour,
} from "./managerUi";

const COMPLETED_COLOR = "#2563eb";
const CURRENT_COLOR = "#60a5fa";
const UPCOMING_COLOR = "#e5e7eb";
const PAD = {left: 64, right: 36, top: 26, bottom: 44};
const HEIGHT = 330;


/**
 * Names an hour of the day, e.g. 0 is "12 AM" and 13 is "1 PM".
 *
 * @param hour 0 to 24 (24 is midnight at the end of the day)
 * @returns the hour's label
 */
function hourName(hour: number): string {
    const suffix = hour % 24 < 12 ? "AM" : "PM";
    const twelveHour = hour % 12 === 0 ? 12 : hour % 12;

    return `${twelveHour} ${suffix}`;
}


/**
 * Short whole-dollar label for a bar, e.g. 596.15 becomes "$596".
 *
 * @param amount revenue for the hour
 * @returns the label
 */
function barLabel(amount: number): string {
    return `$${Math.round(amount).toLocaleString("en-US")}`;
}


/**
 * Rounds a maximum up to a tidy axis limit (e.g. 596 becomes 600).
 *
 * @param max the largest bar
 * @returns the axis limit
 */
function niceMax(max: number): number {
    if (max <= 0) {
        return 100;
    }

    const step = 10 ** Math.floor(Math.log10(max));

    return Math.ceil(max / step) * step;
}


type XChartProps = {
    hours: HourlyRevenue[];
    currentHour: number;
};


/**
 * Bar chart of revenue for all 24 hours, with the amount above every bar and the rest of the day grayed out.
 *
 * @param hours 24 entries of hourly revenue
 * @param currentHour the hour happening now (0-23)
 * @returns the chart
 */
function XChart({hours, currentHour}: XChartProps) {
    // Each hour is at least wide enough for its longest label, so labels like "$1,250" never overlap.
    const longest = Math.max(...hours.map((entry) => barLabel(entry.revenue).length));
    const slot = Math.max(34, longest * 7 + 8);
    const plotWidth = slot * 24;
    const width = PAD.left + plotWidth + PAD.right;
    const plotHeight = HEIGHT - PAD.top - PAD.bottom;
    const peak = Math.max(...hours.map((entry) => entry.revenue));
    const yMax = niceMax(peak);
    /** Maps a revenue amount to its vertical position on the chart. */
    const y = (value: number) => PAD.top + plotHeight * (1 - value / yMax);
    const base = y(0);
    const barWidth = slot - 4;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((share) => Math.round(yMax * share));
    const summary = hours
        .filter((entry) => entry.hour <= currentHour && entry.revenue > 0)
        .map((entry) => `${hourName(entry.hour)} ${formatMoney(entry.revenue)}`)
        .join(", ");

    return (
        <svg
            viewBox={`0 0 ${width} ${HEIGHT}`}
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`Bar chart of revenue by hour today. ${summary || "No sales yet"}. The ${hourName(currentHour)} hour is still in progress; later hours are upcoming.`}
            className="block"
        >
            <rect
                x={PAD.left + (currentHour + 1) * slot}
                y={PAD.top}
                width={(23 - currentHour) * slot}
                height={plotHeight}
                fill={UPCOMING_COLOR}
            />
            {ticks.map((tick) => (
                <g key={tick}>
                    <line
                        x1={PAD.left}
                        x2={PAD.left + plotWidth}
                        y1={y(tick)}
                        y2={y(tick)}
                        stroke="#d1d5db"
                    />
                    <text
                        x={PAD.left - 8}
                        y={y(tick) + 4}
                        textAnchor="end"
                        fontSize="13"
                        fill="#4b5563"
                    >${tick.toLocaleString("en-US")}</text>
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
                Revenue
            </text>
            {Array.from({length: 25}, (_, boundary) => (
                <g key={boundary}>
                    <line
                        x1={PAD.left + boundary * slot}
                        x2={PAD.left + boundary * slot}
                        y1={base}
                        y2={base + (boundary % 3 === 0 ? 8 : 4)}
                        stroke="#6b7280"
                    />
                    {boundary > 0 && boundary % 3 === 0 && (
                        <text
                            x={PAD.left + boundary * slot}
                            y={HEIGHT - 16}
                            textAnchor="middle"
                            fontSize="13"
                            fill="#4b5563"
                        >{hourName(boundary)}</text>
                    )}
                </g>
            ))}
            {hours.filter((entry) => entry.hour <= currentHour && entry.revenue > 0).map((entry) => {
                const center = PAD.left + entry.hour * slot + slot / 2;
                const top = y(entry.revenue);

                return (
                    <g key={entry.hour}>
                        <rect
                            x={center - barWidth / 2}
                            y={top}
                            width={barWidth}
                            height={base - top}
                            rx="4"
                            fill={entry.hour === currentHour ? CURRENT_COLOR : COMPLETED_COLOR}
                        />
                        <text
                            x={center}
                            y={top - 6}
                            textAnchor="middle"
                            fontSize="12"
                            fontWeight={entry.revenue === peak ? 700 : 400}
                            fill="#111827"
                        >
                            {barLabel(entry.revenue)}
                        </text>
                    </g>
                );
            })}
            <line
                x1={PAD.left}
                x2={PAD.left + plotWidth}
                y1={base}
                y2={base}
                stroke="#6b7280"
            />
        </svg>
    );
}


/**
 * X-Report: today's revenue by hour, all items, with the day's total so far.
 *
 * @returns the X-Report card
 */
export default function XReport() {
    const [hours, setHours] = useState<HourlyRevenue[]>([]);
    const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        getXReport()
            .then((loaded) => {
                setHours(loaded);
                setUpdatedAt(new Date());
            })
            .catch((requestError: unknown) => setError(errorMessage(requestError)))
            .finally(() => setIsLoading(false));
    }, []);

    const currentHour = storeHour(updatedAt ?? new Date());
    const revenue = hours.reduce((sum, entry) => sum + entry.revenue, 0);
    const orders = hours.reduce((sum, entry) => sum + entry.orders, 0);
    const updatedText = updatedAt?.toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit", timeZone: STORE_TIME_ZONE, timeZoneName: "short"});

    return (
        <ReportCard
            id="xreport-heading"
            title="X-Report"
            description={updatedText ? `Revenue by hour today. Updated ${updatedText}.` : "Revenue by hour today."}
        >
            <RequestStatus
                isLoading={isLoading}
                error={error}
            />

            {hours.length === 24 && (
                <>
                    <p className="text-3xl font-bold">
                        {formatMoney(revenue)}
                        <span className="ml-2 text-base font-normal text-gray-700">
                            revenue so far today from {orders} {orders === 1 ? "order" : "orders"}
                        </span>
                    </p>
                    <ul
                        aria-label="Legend"
                        className="flex flex-wrap gap-4 text-[15px]"
                    >
                        <li className="flex items-center gap-1.5">
                            <span
                                aria-hidden="true"
                                className="inline-block size-3.5 rounded"
                                style={{background: COMPLETED_COLOR}}
                            />
                            Completed Hour
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span
                                aria-hidden="true"
                                className="inline-block size-3.5 rounded"
                                style={{background: CURRENT_COLOR}}
                            />
                            Current Hour
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span
                                aria-hidden="true"
                                className="inline-block size-3.5 rounded border border-gray-400"
                                style={{background: UPCOMING_COLOR}}
                            />
                            Upcoming
                        </li>
                    </ul>
                    <div className="overflow-x-auto">
                        <XChart
                            hours={hours}
                            currentHour={currentHour}
                        />
                    </div>
                </>
            )}
        </ReportCard>
    );
}
