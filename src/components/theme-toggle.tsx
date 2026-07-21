"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    const saved = window.localStorage.getItem("learnlab:theme") as "light" | "dark" | null;
    // Keep the judging demo readable by default. Dark mode remains an explicit choice.
    return saved ?? "light";
  });
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  function toggle() { const next = theme === "dark" ? "light" : "dark"; setTheme(next); document.documentElement.dataset.theme = next; window.localStorage.setItem("learnlab:theme", next); }
  return <button type="button" onClick={toggle} className="focus-ring rounded-lg border border-[#dfe4df] bg-white px-3 py-2 text-xs font-semibold text-[#17324d]" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? "Light mode" : "Dark mode"}</button>;
}
