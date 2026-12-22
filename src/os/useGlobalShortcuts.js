import { useEffect, useEffectEvent } from "react";

export default function useGlobalShortcuts({ onToggleSpotlight, onCycleFocus }) {
    const toggleSpotlight = useEffectEvent(() => onToggleSpotlight());
    const cycleFocus = useEffectEvent(() => onCycleFocus?.());

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                toggleSpotlight();
                return;
            }
            if ((e.metaKey || e.ctrlKey) && e.key === "`") {
                e.preventDefault();
                cycleFocus();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);
}
