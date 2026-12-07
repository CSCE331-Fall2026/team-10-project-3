import type {ReactNode} from "react";

type SimpleCardProps = {
    title: string;
    upcharge: string;
    selected: boolean;
    onSelect: () => void;
    subitem?: ReactNode;
};

/**
 * Shows one menu item and its upcharge.
 *
 * @param title - Title for the card.
 * @param upcharge - Price for the item displayed.
 * @param selected - Whether the item is selected.
 * @param onSelect - Function to run when clicked.
 * @param subitem - Optional content to show when the item is selected.
 * @returns A card showing one item and its upcharge.
 */
export default function SimpleCard({
    title,
    upcharge,
    selected,
    onSelect,
    subitem,
}: SimpleCardProps) {
    return (
        <div
            className={`w-full h-full rounded-lg max-w-sm border shadow-xl flex flex-row items-center justify-center gap-x-2 max-[70rem]:h-auto max-sm:flex-col ${selected ? "bg-red-700 text-white" : "bg-white"
                }`}
        >
            <button
                type="button"
                onClick={onSelect}
                aria-pressed={selected}
                className="flex-1 self-stretch p-6 text-center max-[70rem]:min-w-0 max-[70rem]:wrap-anywhere max-[70rem]:p-3"
            >
                <p>{title}</p>
                <p className="font-bold">{upcharge}</p>
            </button>

            {selected && subitem && <div className="pr-6 max-[70rem]:pr-3 max-sm:px-0 max-sm:pb-2">{subitem}</div>}
        </div>
    );
}
