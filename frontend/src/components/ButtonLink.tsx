import {Link} from "react-router-dom";

type ButtonLinkProps = {
    text: string;
    to?: string;
    onClick?: () => void;
    className?: string;
};

/**
 * Shows a button or a link with the same styling.
 *
 * @param text - The text to display.
 * @param to - The route to follow when the button is a link.
 * @param onClick - The optional function to run when the button is clicked.
 * @param className - Optional Tailwind classes for the button or link.
 * @returns Simple style button using described attributes.
 */
export default function ButtonLink({text, to, onClick, className = ""}: ButtonLinkProps) {
    const styling = `px-6 py-3 rounded-xl font-bold ${className} min-w-30 text-center`;

    if (to) {
        return (
            <Link
                to={to}
                className={styling}
            >
                {text}
            </Link>
        );
    }

    return (
        <button
            type="button"
            onClick={onClick}
            className={styling}
        >
            {text}
        </button>
    );
}
