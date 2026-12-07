import {Link, useNavigate} from "react-router-dom";

type LargeCardProps = {
    title: string;
    price: string;
    description: string;
    to: string;
    img: string;
    alt: string;
    className?: string;
    onSelect?: () => Promise<number>;
};

/**
 * Shows a bundle card that links to its meal page.
 *
 * @param title - Title for the card.
 * @param price - Price for the item displayed.
 * @param description - Description of the item displayed.
 * @param to - String describing the destination after clicking card.
 * @param img - String describing the image path.
 * @param alt - String describing the image.
 * @param className - Optional string describing custom tailwind changes.
 * @param onSelect - Optional function to call upon click.
 * @returns Link object styled to a card, featuring provided attributes.
 */
export default function LargeCard({
    title,
    price,
    description,
    to,
    img,
    alt,
    className = "",
    onSelect,
}: LargeCardProps) {
    const navigate = useNavigate();
    return (
        <Link
            to={to}
            className="block w-fit max-md:w-full"
            onClick={async (event) => {
                if (onSelect) {
                    event.preventDefault();
                    try {
                        const bundleId = await onSelect();
                        navigate(`${to}?bundleId=${bundleId}`);
                    } catch (e) {
                        console.error("Failed to create bundle ", e);
                    }
                }
            }}
        >
            <div
                className={`rounded-lg text-left bg-white block max-w-sm p-6 border shadow-xl max-md:h-full max-md:max-w-none max-sm:p-4 ${className}`}
            >
                <img
                    className="border-3 border-gray-500 border-default rounded-lg shadow-lg w-full aspect-4/3 object-cover"
                    src={img}
                    alt={alt}
                />
                <div className="flex flex-col gap-2">
                    <p className="mt-4">{title}</p>
                    <p className="font-bold">${price}+</p>
                    <p className="italic">{description}</p>
                </div>
            </div>
        </Link>
    );
}
