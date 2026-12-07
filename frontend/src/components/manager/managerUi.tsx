import type { ReactNode } from "react";

import type { StorageFilter } from "../../services/managerRequests";

export const CARD = "flex flex-col gap-4 rounded-lg border border-gray-300 bg-white p-6 shadow-xl max-sm:p-4";
export const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
export const RED_BUTTON = `inline-flex min-h-11 items-center justify-center rounded-xl bg-red-700 px-6 py-3 font-bold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-gray-400 ${FOCUS}`;
export const OUTLINE_BUTTON = `inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-red-700 bg-white px-5 py-2.5 font-bold text-red-700 hover:bg-red-50 ${FOCUS}`;
export const INPUT = `min-h-11 w-full rounded-lg border border-gray-500 bg-white px-3 py-2 text-base text-gray-900 ${FOCUS} max-sm:min-w-0`;
export const LABEL = "mb-1.5 block font-bold";
export const TABLE_BOX = "overflow-x-auto rounded-lg border border-gray-300 bg-white";
export const TABLE_HEAD = "bg-gray-800 text-white";

/** The backend saves and reports order times in this zone (ServerModel.java, ManagerViewController.kt). */
export const STORE_TIME_ZONE = "America/Chicago";

const STORAGE_LABELS: { value: StorageFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "pantry", label: "Pantry" },
    { value: "fridge", label: "Fridge" },
    { value: "freezer", label: "Freezer" },
];


/**
 * Formats a number as dollars and cents, e.g. 1234.5 becomes "$1,234.50".
 *
 * @param amount the amount in dollars
 * @returns the formatted amount
 */
export function formatMoney(amount: number): string {
    return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}


/**
 * Gets the date a number of days before today in the store's time zone, as "YYYY-MM-DD".
 *
 * @param days how many days back
 * @returns that date in the store's time zone
 */
export function daysAgo(days: number): string {
    const date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // "en-CA" formats dates as YYYY-MM-DD, the format date inputs and the backend expect.
    return new Intl.DateTimeFormat("en-CA", { timeZone: STORE_TIME_ZONE }).format(date);
}


/**
 * Gets the hour (0-23) of a moment in the store's time zone, matching how the backend groups the X-Report.
 *
 * @param date the moment to check
 * @returns the hour in the store's time zone
 */
export function storeHour(date: Date): number {
    const hour = new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: STORE_TIME_ZONE }).format(date);

    return Number(hour) % 24;
}


/**
 * Gets a readable message from anything a request threw.
 *
 * @param error the thrown value
 * @returns a message safe to show on screen
 */
export function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}


type ToggleButtonProps = {
    label: string;
    isPressed: boolean;
    onPress: () => void;
};


/**
 * Red filter button that shows whether it is selected (aria-pressed).
 *
 * @param label the button text
 * @param isPressed true when this option is selected
 * @param onPress runs when the button is clicked
 * @returns the button
 */
export function ToggleButton({ label, isPressed, onPress }: ToggleButtonProps) {
    return (
        <button
            type="button"
            aria-pressed={isPressed}
            onClick={onPress}
            className={`min-h-11 rounded-xl border-2 border-red-700 px-5 py-2.5 font-bold ${FOCUS} ${
                isPressed ? "bg-red-700 text-white" : "bg-white text-red-700 hover:bg-red-50"
            }`}
        >
            {label}
        </button>
    );
}


type StorageFiltersProps = {
    groupLabel: string;
    value: StorageFilter;
    onChange: (value: StorageFilter) => void;
};


/**
 * All / Pantry / Fridge / Freezer filter buttons.
 *
 * @param groupLabel what the buttons filter, read by screen readers
 * @param value the selected filter
 * @param onChange runs with the newly selected filter
 * @returns the button group
 */
export function StorageFilters({ groupLabel, value, onChange }: StorageFiltersProps) {
    return (
        <div
            role="group"
            aria-label={groupLabel}
            className="flex flex-wrap gap-2"
        >
            {STORAGE_LABELS.map((option) => (
                <ToggleButton
                    key={option.value}
                    label={option.label}
                    isPressed={option.value === value}
                    onPress={() => onChange(option.value)}
                />
            ))}
        </div>
    );
}


type ReportCardProps = {
    id: string;
    title: string;
    description: string;
    children: ReactNode;
};


/**
 * White card with a heading and one-line description, used for each report.
 *
 * @param id unique id used to label the section
 * @param title the report's name
 * @param description one sentence under the title
 * @param children the report's controls and results
 * @returns the report card
 */
export function ReportCard({ id, title, description, children }: ReportCardProps) {
    return (
        <section
            aria-labelledby={id}
            className={CARD}
        >
            <div>
                <h2
                    id={id}
                    className="text-2xl font-bold"
                >
                    {title}
                </h2>
                <p className="mt-1 text-gray-700">
                    {description}
                </p>
            </div>
            {children}
        </section>
    );
}


type StatusProps = {
    isLoading: boolean;
    error: string | null;
};


/**
 * Shows "Loading…" while a request runs and a red alert if it failed.
 *
 * @param isLoading true while waiting for the backend
 * @param error the failure message, or null
 * @returns the status message, or nothing
 */
export function RequestStatus({ isLoading, error }: StatusProps) {
    if (error) {
        return (
            <p
                role="alert"
                className="rounded-lg border border-red-700 bg-red-50 px-4 py-3 font-semibold text-red-900"
            >
                {error}
            </p>
        );
    }

    return (
        <p
            role="status"
            className="text-gray-700"
        >
            {isLoading ? "Loading…" : ""}
        </p>
    );
}
