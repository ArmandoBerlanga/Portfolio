import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    useSyncExternalStore,
} from "react";
import PropTypes from "prop-types";

const ThemeContext = createContext(null);

const SYSTEM_DARK = "(prefers-color-scheme: dark)";

function subscribeSystemDark(onChange) {
    const mq = window.matchMedia(SYSTEM_DARK);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
}

function getSystemDark() {
    return window.matchMedia(SYSTEM_DARK).matches;
}

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(
        () => localStorage.theme ?? "system",
    );
    const systemDark = useSyncExternalStore(subscribeSystemDark, getSystemDark);
    const isDark = theme === "system" ? systemDark : theme === "dark";

    useEffect(() => {
        document.documentElement.classList.toggle("dark", isDark);
    }, [isDark]);

    const setTheme = useCallback((next) => {
        setThemeState(next);
        if (next === "system") {
            localStorage.removeItem("theme");
        } else {
            localStorage.theme = next;
        }
    }, []);

    const toggleTheme = useCallback(() => {
        setTheme(isDark ? "light" : "dark");
    }, [isDark, setTheme]);

    return (
        <ThemeContext.Provider value={{ theme, isDark, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

ThemeProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) {throw new Error("useTheme must be used within ThemeProvider");}
    return ctx;
}
