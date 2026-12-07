type StepperProps = {
    counter: number;
    onIncrement: () => void;
    onDecrement: () => void;
    disableIncrement?: boolean;
};

/**
 * Shows the selected quantity and the controls for changing it.
 *
 * @param counter - The current quantity.
 * @param onIncrement - The function to run when the plus button is clicked.
 * @param onDecrement - The function to run when the minus button is clicked.
 * @param disableIncrement - Whether to disable the plus button.
 */
export default function NumericStepper({counter, onIncrement, onDecrement, disableIncrement}: StepperProps) {
    return (
        <div className="rounded-xl bg-white flex flex-row gap-2 py-2 w-fit text-black max-sm:items-center max-sm:gap-1 max-sm:py-0">
            <button
                type="button"
                className="rounded-xl bg-gray-300 ml-2 px-2 cursor-pointer max-sm:ml-0 max-sm:min-h-11 max-sm:min-w-11"
                onClick={onDecrement}
                disabled={counter === 0}
            >
                -
            </button>
            <p>{counter}</p>
            {disableIncrement ? (
                <button
                    type="button"
                    className="rounded-xl bg-gray-100 px-2 mr-2 cursor-pointer max-sm:mr-0 max-sm:min-h-11 max-sm:min-w-11"
                    onClick={onIncrement}
                    disabled={disableIncrement}
                >
                    +
                </button>
            ) : (
                <button
                    className="rounded-xl bg-gray-300 px-2 mr-2 cursor-pointer max-sm:mr-0 max-sm:min-h-11 max-sm:min-w-11"
                    onClick={onIncrement}
                >
                    +
                </button>
            )}
        </div>
    );
}
