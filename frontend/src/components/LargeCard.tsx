import { Link, useNavigate } from "react-router-dom";

type CardProps = {
  title: string;
  price: string;
  description: string;
  to: string;
  img: string;
  alt: string;
  className?: string;
  onSelect?: () => void;
};

/**
 *
 * @param title title for the card
 * @param price price for the item displayed
 * @param description description of the item displayed
 * @param to string describing the destination after clicking card
 * @param img string describing the image path
 * @param alt string describing the image
 * @param className optional string describing custom tailwind changes
 * @param onSelect optional function to call upon click
 * @returns Link object styled to a card, featuring provided attributes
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
}: CardProps) {
  const navigate = useNavigate();
  return (
    <Link
      to={to}
      className="block w-fit"
      onClick={async (event) => {
        //if onSelect is defined
        if (onSelect) {
          //dont navigate immediately
          event.preventDefault();
          //call function provided
          await onSelect();
          navigate(to);
        }
      }}
    >
      <div
        className={`rounded-lg text-left bg-white block max-w-sm p-6 border shadow-xl ${className}`}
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
