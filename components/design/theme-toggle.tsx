"use client";

import { useTheme } from "next-themes";
import { RcIcon } from "./rc-icon";

/**
 * Design-system theme toggle: an icon-only rc-button that shows the moon in
 * light and the sun in dark (CSS keys off `data-theme` on <html>).
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      className="rc-button"
      data-size="xl"
      data-icon-only
      aria-label="Toggle dark mode"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span data-theme-icon="moon">
        <RcIcon name="moon" />
      </span>
      <span data-theme-icon="sun">
        <RcIcon name="sun" />
      </span>
    </button>
  );
}
