type CardProps = {
  title: string;
  upcharge: string;
  selected: boolean;
  onSelect: () => void;
};


/**
 * 
 * @param title title for the card
 * @param upcharge price for the item displayed
 * @param selected a bool for if the item is chosen
 * @param onSelect funtion to run when clicked 
 * @returns a card showing one item and its upcharge
 */
export default function SimpleCard({
  title,
  upcharge,
  selected,
  onSelect
}: CardProps) {
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected} className={`rounded-lg text-left max-w-sm p-6 border shadow-xl ${
        selected ? "bg-red-700 text-white" : "bg-white"
      }`}
    >
    <p className="mt-4">{title}</p>
    <p className="font-bold">+${upcharge}</p>
    </button>
  );
}