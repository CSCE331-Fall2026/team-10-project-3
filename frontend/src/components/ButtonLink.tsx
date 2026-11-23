//Button properties

import { Link } from "react-router-dom";
type ButtonProps = {
  text: string;
  to?: string;
  onClick?: () => void;
  className?: string;
};

/**
 * Button component
 * 
 * @param text: string for text to display
 * @param to: string for path/route to follow
 * @param onClick optional function to run when clicked
 * @param className: string for custom tailwind properties
 * @returns Simple style button using described attributes
 */
export default function ButtonLink({ text, to, onClick, className = "" }: ButtonProps) {
  const styling = `px-6 py-3 rounded-xl font-bold ${className} min-w-30 text-center`;

  if(to){
    return <Link to={to} className={styling}>{text}</Link>
  }
  return (
    <button type="button" onClick={onClick} className={styling}>{text}</button>
  );
}
