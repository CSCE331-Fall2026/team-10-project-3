import { useState } from "react";

import ManagerLayout from "../../components/manager/ManagerLayout";
import RestockReport from "../../components/manager/RestockReport";
import SalesReport from "../../components/manager/SalesReport";
import UsageReport from "../../components/manager/UsageReport";
import XReport from "../../components/manager/XReport";
import { ToggleButton } from "../../components/manager/managerUi";

type ReportName = "All" | "Sales Report" | "Ingredient Usage" | "Restock Report" | "X-Report";

const REPORTS: ReportName[] = ["All", "Sales Report", "Ingredient Usage", "Restock Report", "X-Report"];


/**
 * Manager Analysis page: Sales Report, Ingredient Usage, Restock Report, and X-Report, one at a time or all together.
 *
 * @returns the analysis page
 */
export default function ManagerAnalysis() {
    const [report, setReport] = useState<ReportName>("All");

    /**
     * Checks whether a report should be on screen for the current choice.
     *
     * @param name the report to check
     * @returns true if it should show
     */
    function isShown(name: ReportName): boolean {
        return report === "All" || report === name;
    }

    return (
        <ManagerLayout
            title="Analysis"
            description="Run reports on sales, ingredient use, restocking, and today's revenue."
        >
            <div
                role="group"
                aria-label="Choose a report"
                className="flex flex-wrap gap-2"
            >
                {REPORTS.map((name) => (
                    <ToggleButton
                        key={name}
                        label={name}
                        isPressed={report === name}
                        onPress={() => setReport(name)}
                    />
                ))}
            </div>

            {isShown("Sales Report") && <SalesReport />}
            {isShown("Ingredient Usage") && <UsageReport />}
            {isShown("Restock Report") && <RestockReport />}
            {isShown("X-Report") && <XReport />}
        </ManagerLayout>
    );
}