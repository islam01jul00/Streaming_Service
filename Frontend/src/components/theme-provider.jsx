import { useEffect, useState } from "react";
import { ThemeContext } from "@/hooks/use-theme";
import { readStored, store } from "@/lib/storage";

const STORAGE_KEY = "atheer-theme";

const deviceDark = window.matchMedia("(prefers-color-scheme: dark)");
const getDeviceTheme = () => (deviceDark.matches ? "dark" : "light");

/** Follows the device until the user chooses for themselves. */
export function ThemeProvider({ children }) {
  const [chosen, setChosen] = useState(() => readStored(STORAGE_KEY));
  const [deviceTheme, setDeviceTheme] = useState(getDeviceTheme);
  const theme = chosen ?? deviceTheme;

  useEffect(() => {
    const update = () => setDeviceTheme(getDeviceTheme());
    deviceDark.addEventListener("change", update);
    return () => deviceDark.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    store(STORAGE_KEY, next);
    setChosen(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
