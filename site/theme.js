(() => {
  const storageKey = "intercoach.color-theme";
  const darkStylesheet = document.querySelector("#dark-colors");
  const mediaByTheme = {
    system: "(prefers-color-scheme: dark)",
    light: "not all",
    dark: "all",
  };
  const systemAppearance = window.matchMedia(mediaByTheme.system);
  let theme = "system";

  try {
    const savedTheme = localStorage.getItem(storageKey);
    if (savedTheme === "light" || savedTheme === "dark") theme = savedTheme;
  } catch {
  }

  darkStylesheet.media = mediaByTheme[theme];

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector("#theme-switch");
    const isDark = () => theme === "system" ? systemAppearance.matches : theme === "dark";

    function updateSwitch() {
      toggle.setAttribute("aria-checked", String(isDark()));
    }

    toggle.addEventListener("click", () => {
      const nextTheme = isDark() ? "light" : "dark";
      const systemTheme = systemAppearance.matches ? "dark" : "light";
      theme = nextTheme === systemTheme ? "system" : nextTheme;
      darkStylesheet.media = mediaByTheme[theme];
      try {
        if (theme === "system") localStorage.removeItem(storageKey);
        else localStorage.setItem(storageKey, theme);
      } catch {
      }
      updateSwitch();
    });

    systemAppearance.addEventListener("change", updateSwitch);
    updateSwitch();
    toggle.hidden = false;
  });
})();
