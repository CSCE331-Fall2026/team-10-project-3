import {useState} from "react";

type RewardWheelProps = {
    onClose: () => void;
    onFinish: () => void;
    onSpinComplete: (discountId: number) => void;
};

/**
 * Shows the reward wheel and reports the discount selected by a completed spin.
 *
 * @param onClose - Handler for closing the wheel.
 * @param onFinish - Handler for the end of the spin animation.
 * @param onSpinComplete - Handler that receives the winning discount ID.
 */
export default function RewardsWheel({onClose, onFinish, onSpinComplete}: RewardWheelProps) {
    const [rotation, setRotation] = useState(0);
    const [reward, setReward] = useState("");

    const [spinning, setSpinning] = useState(false);

    /**
     * Maps the wheel’s final angle to a discount and notifies the page.
     */
    function getReward() {
        if (!spinning) return;

        const angle = (360 - rotation % 360) % 360;
        let discountId: number;
        if (angle < 120) {
            setReward("$2 OFF");
            discountId = 1;
        }
        else if (angle < 240) {
            setReward("5% OFF");
            discountId = 2;
        }
        else {
            setReward("10% OFF");
            discountId = 3;
        }
        setSpinning(false);
        onFinish();
        onSpinComplete(discountId);
    }

    /**
     * Starts the wheel animation with a random final angle.
     */
    function spin() {
        setSpinning(true);
        setReward("");
        setRotation(rotation + 1800 + Math.random() * 360);
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center max-lg:items-center-safe max-lg:overflow-y-auto max-lg:p-3">
            <div className="bg-white rounded-xl p-8 text-center max-sm:w-full max-sm:max-w-sm max-sm:p-4">
                <h1 className="text-3xl font-bold mb-6 max-sm:text-2xl">Spin the Wheel!</h1>
                <div className="relative w-72 mx-auto max-sm:w-full max-sm:max-w-72">
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-x-12 border-t-24 border-x-transparent border-t-black" />
                    <div
                        className="w-72 h-72 rounded-full border-4 border-amber-400 mx-auto mb-6 relative transition-transform duration-3000 ease-out max-sm:aspect-square max-sm:h-auto max-sm:w-full"
                        style={{
                            background:
                                "conic-gradient(#C8102E 0deg 120deg, #ffeac7 120deg 240deg, #4a4949 240deg 360deg)",
                            transform: `rotate(${rotation}deg)`,
                        }}
                        onTransitionEnd={getReward}
                    >
                        <span className="absolute top-1/3 left-3/4 -translate-x-1/2 text-white font-bold">
                            $2 OFF
                        </span>

                        <span className="absolute top-3/4 left-1/2 -translate-x-1/2 font-bold">
                            5% OFF
                        </span>

                        <span className="absolute top-1/3 left-1/4 -translate-x-1/2 text-white font-bold">
                            10% OFF
                        </span>
                    </div>
                </div>
                {reward && (<p className="text-xl font-bold mb-4">You won {reward}!</p>)}

                <button
                    onClick={spin}
                    disabled={spinning || reward !== ""}
                    className="bg-red-700 text-white rounded-xl px-6 py-3 font-bold mr-2 disabled:opacity-50"
                >
                    Spin
                </button>
                <button
                    onClick={onClose}
                    className="bg-black text-white rounded-xl px-6 py-3 font-bold disabled:opacity-50"
                    disabled={spinning}
                >
                    Close
                </button>
            </div>
        </div>
    );
}
