import { useEffect, useState } from "react";
import { ThemeProvider } from "../useTheme";
import useMediaQuery from "../useMediaQuery";
import { preloadApps } from "../apps";
import Desktop from "./Desktop";
import MobileHome from "./MobileHome";
import BootScreen from "./BootScreen";

// Storage can throw when the browser blocks it; boot as on a first visit then.
function shouldBoot() {
    try {
        if (localStorage.getItem("booted")) {
            return false;
        }
    } catch {
        // Fall through to the motion check.
    }
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function OSShell() {
    // Phones in landscape stay on the mobile home; short desktop windows don't.
    const isDesktop = useMediaQuery(
        "(min-width: 768px) and ((min-height: 480px) or (pointer: fine))",
    );
    const [booting, setBooting] = useState(shouldBoot);

    useEffect(() => {
        preloadApps();
    }, []);

    return (
        <ThemeProvider>
            {isDesktop ? <Desktop /> : <MobileHome />}
            {booting && (
                <BootScreen
                    onDone={() => {
                        try {
                            localStorage.setItem("booted", "1");
                        } catch {
                            // Not remembered: the next visit boots again.
                        }
                        setBooting(false);
                    }}
                />
            )}
        </ThemeProvider>
    );
}
