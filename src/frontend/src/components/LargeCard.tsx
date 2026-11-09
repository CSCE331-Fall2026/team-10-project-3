import { Link } from "react-router-dom";

type CardProps = {
  title: string;
  price: string;
  description: string;
  to: string;
  img: string;
  alt: string;
};


/**
 * 
 * @param title title for the card
 * @param price price for the item displayed
 * @param description description of the item displayed
 * @param to string describing the destination after clicking card
 * @param img string describing the image path
 * @param alt string describing the image
 * @returns 
 */
export default function LargeCard({
  title,
  price,
  description,
  to,
  img,
  alt,
}: CardProps) {
  return (
    <Link to={to} className="block w-fit">
      <div className="rounded-lg text-left bg-white block max-w-sm p-6 border shadow-xl">
        <img className="border-3 border-gray-500 border-default rounded-lg shadow-lg w-full aspect-4/3 object-cover" src={img} alt={alt} />
        <div className="flex flex-col gap-2">
          <p className="mt-4">{title}</p>
          <p className="font-bold">${price}+</p>
          <p className="italic">{description}</p>
        </div>
      </div>
    </Link>
  );
}
