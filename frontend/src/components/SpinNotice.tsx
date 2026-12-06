import {useEffect, useState} from "react";

import ButtonLink from "./ButtonLink";
import {getRewardScore} from "../services/requests";

/**
 * Links eligible signed-in customers to the Rewards page.
 */
export default function SpinNotice() {
    const [canSpin, setCanSpin] = useState(false);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user") || "null");
        if (!user?.email) return;

        getRewardScore(user.email)
            .then((points) => setCanSpin(points >= 2000))
            .catch(console.error);
    }, []);

    return (
        <div aria-live="polite">
            {canSpin && (
                <div className="mx-4 mt-4 flex flex-wrap items-center justify-center gap-3 rounded-xl bg-white p-4">
                    <p className="font-bold text-red-700">You can spin the wheel!</p>
                    <ButtonLink
                        text="Go to Rewards"
                        to="/rewards"
                        className="bg-red-700 text-white hover:bg-red-800"
                    />
                </div>
            )}
        </div>
    );
}
