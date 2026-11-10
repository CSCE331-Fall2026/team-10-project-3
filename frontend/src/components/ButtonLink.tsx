//Button properties

import { Link } from "react-router-dom";
type ButtonProps = {
  text: string;
  to: string;
  className?: string;
};

/**
 * Button component
 * 
 * @param text: string for text to display
 * @param to: string for path/route to follow
 * @param className: string for custom tailwind properties
 * @returns Simple style button using described attributes
 */
export default function ButtonLink({ text, to, className = "" }: ButtonProps) {
  return (
    <Link
      to={to}
      className={`px-6 py-3 rounded-xl font-bold ${className} min-w-30 text-center`}
    >
      {text}
    </Link>
  );
}
