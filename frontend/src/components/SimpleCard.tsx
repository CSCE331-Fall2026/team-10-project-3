type CardProps = {
  title: string;
  upcharge: string;
  selected: boolean;
  onSelect: () => void;
  subitem?: React.ReactNode;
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
  onSelect,
  subitem,
}: CardProps) {
  return (
    <div
      className={`w-full h-full rounded-lg max-w-sm border shadow-xl flex flex-row items-center justify-center gap-x-2 ${
        selected ? "bg-red-700 text-white" : "bg-white"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="flex-1 self-stretch p-6 text-center"
      >
        <p>{title}</p>
        <p className="font-bold">{upcharge}</p>
      </button>

      {selected && subitem && <div className="pr-6">{subitem}</div>}
    </div>
  );
}
