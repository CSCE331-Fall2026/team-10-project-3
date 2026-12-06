import {useEffect, useRef} from "react";

import translateIcon from "../assets/translate.png";

/**
 * Hosts the Google Translate widget in a language menu.
 *
 * @param up - Whether the menu opens upward.
 * @param isCheckout - Whether to use the checkout icon style.
 */
export default function LanguageSelector({up = false, isCheckout = false}) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const widget = document.getElementById("google_translate_element");
        //could be null
        const parent = widget?.parentElement;

        if (widget && ref.current) {
            ref.current.appendChild(widget);
        }

        return () => {
            if (widget) parent?.appendChild(widget);
        };
    }, []);

    return (
        <details className="relative notranslate">
            <summary className="list-none cursor-pointer">
                <img
                    src={translateIcon}
                    alt="Translate"
                    className={up ? "w-12 h-12" : (isCheckout ? "invert w-8 h-8" : "w-8 h-8")}
                />
            </summary>

            <div
                ref={ref}
                className={`absolute z-50 bg-white rounded-lg p-2
                    ${up ? "bottom-full left-0" : "top-full right-0"}`}
            />
        </details>
    );
}
