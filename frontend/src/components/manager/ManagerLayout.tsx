import type { ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import logo from "../../assets/panda-express-logo.png";

type ManagerLayoutProps = {
    title: string;
    description: string;
    children: ReactNode;
};

const SECTIONS = [
    { label: "Home", to: "/manager" },
    { label: "Inventory", to: "/manager/inventory" },
    { label: "Menu Configuration", to: "/manager/menu" },
    { label: "Order History", to: "/manager/orders" },
    { label: "Analysis", to: "/manager/analysis" },
];

const BUTTON = "inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-3 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-700 max-sm:px-3 max-sm:py-2 max-sm:text-sm";


/**
 * Page frame shared by every manager page: red top bar, section sidebar, and page title.
 *
 * @param title the page's heading
 * @param description one sentence shown under the heading
 * @param children the page's content
 * @returns the manager page layout
 */
export default function ManagerLayout({ title, description, children }: ManagerLayoutProps) {
    const navigate = useNavigate();

    return (
        <div className="flex min-h-screen flex-col bg-gray-100 text-gray-900">
            <a
                href="#main"
                className="absolute -left-[9999px] z-10 rounded-lg bg-white px-3 py-2 focus:left-4 focus:top-2"
            >
                Skip to Main Content
            </a>

            <header className="sticky top-0 z-5 flex flex-wrap items-center gap-3 bg-red-700 px-5 py-2 max-sm:static max-sm:gap-2 max-sm:px-3">
                <Link
                    to="/"
                    className="rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    <img
                        className="w-15 max-sm:w-11"
                        src={logo}
                        alt="Panda Express logo, go to the Landing page"
                    />
                </Link>
                <p className="text-lg font-bold text-white">
                    Manager View
                </p>

                <div className="ml-auto flex flex-wrap gap-2 max-sm:ml-0 max-sm:w-full">
                    {/* TODO: add the team's translate button here so the manager view is translatable. */}
                    <Link
                        to="/cashier"
                        className={`${BUTTON} bg-white text-red-700 hover:bg-gray-200`}
                    >
                        Switch to Cashier
                        <span aria-hidden="true">→</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className={`${BUTTON} bg-black text-white hover:bg-gray-700`}
                    >
                        Log Out
                    </button>
                </div>
            </header>

            <div className="flex flex-1 flex-wrap max-sm:flex-col max-sm:flex-nowrap">
                <nav
                    aria-label="Manager sections"
                    className="max-w-full flex-[1_1_220px] border-r border-gray-200 bg-white px-4 py-5 max-sm:flex-none max-sm:border-r-0 max-sm:border-b max-sm:p-3"
                >
                    <ul className="flex flex-col gap-1.5 max-sm:grid max-sm:grid-cols-2">
                        {SECTIONS.map((section) => (
                            <li key={section.to}>
                                <NavLink
                                    to={section.to}
                                    end
                                    className={({ isActive }) => (
                                        `block rounded-xl px-4 py-3 font-bold focus-visible:outline-3 focus-visible:outline-blue-700 max-sm:flex max-sm:h-full max-sm:min-h-11 max-sm:items-center max-sm:px-3 max-sm:py-2 max-sm:text-sm ${
                                            isActive ? "bg-red-700 text-white" : "text-gray-900 hover:bg-gray-100"
                                        }`
                                    )}
                                >
                                    {section.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <main
                    id="main"
                    className="flex min-w-0 flex-[999_1_560px] flex-col gap-5 p-8 max-sm:flex-1 max-sm:p-4"
                >
                    <div>
                        <h1 className="text-4xl font-bold max-sm:text-3xl">
                            {title}
                        </h1>
                        <p className="mt-2 text-lg text-gray-700">
                            {description}
                        </p>
                    </div>
                    {children}
                </main>
            </div>
        </div>
    );
}
