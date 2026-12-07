import { Link } from "react-router-dom";

import ManagerLayout from "../../components/manager/ManagerLayout";

const TODAY = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
});

const LINKS = [
    { to: "/manager/inventory", label: "Open Inventory", text: "Check stock levels and update any item." },
    { to: "/manager/menu", label: "Open Menu Configuration", text: "Turn items on or off and edit prices." },
    { to: "/manager/orders", label: "View Order History", text: "Find past orders and see what was in them." },
    { to: "/manager/analysis", label: "Run X-Report", text: "See today's revenue by hour and other reports." },
];


/**
 * Manager home page. Starter version: links to each section until the summary cards are built.
 *
 * @returns the manager home page
 */
export default function ManagerHome() {
    return (
        <ManagerLayout
            title="Welcome Back, Manager"
            description={`${TODAY}. Here is how the store is doing today.`}
        >
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5 max-sm:grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))]">
                {LINKS.map((link) => (
                    <li
                        key={link.to}
                        className="flex flex-col gap-4 rounded-lg border border-gray-300 bg-white p-6 shadow-xl"
                    >
                        <p className="text-gray-700">
                            {link.text}
                        </p>
                        <Link
                            to={link.to}
                            className="mt-auto self-start rounded-xl bg-red-700 px-6 py-3 font-bold text-white hover:bg-red-800 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                        >
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </ManagerLayout>
    );
}
