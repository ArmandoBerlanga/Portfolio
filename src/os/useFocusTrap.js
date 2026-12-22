import { useEffect, useState } from "react";

const FOCUSABLE =
    'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';

export default function useFocusTrap(containerRef, active) {
    // Read on the first render: by the time effects run, autoFocus has moved it.
    const [previouslyFocused] = useState(() => document.activeElement);

    useEffect(() => {
        if (!active || !containerRef.current) {return undefined;}
        const container = containerRef.current;
        // Stands in when the first capture was itself unmounted (Spotlight -> app).
        const focusedAtMount = document.activeElement;

        const onKeyDown = (e) => {
            if (e.key !== "Tab") {return;}
            const focusable = Array.from(
                container.querySelectorAll(FOCUSABLE),
            ).filter((el) => el.tabIndex >= 0 && el.offsetParent !== null);
            if (focusable.length === 0) {return;}
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };

        container.addEventListener("keydown", onKeyDown);
        return () => {
            container.removeEventListener("keydown", onKeyDown);
            // Leave focus alone if something else already took it.
            if (document.activeElement === document.body) {
                const target = previouslyFocused?.isConnected
                    ? previouslyFocused
                    : focusedAtMount;
                target?.focus?.();
            }
        };
    }, [containerRef, active, previouslyFocused]);
}
