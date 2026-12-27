type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const THEME_COLORS: Record<Theme, string> = {
  light: "#EDEAE2",
  dark: "#232A38",
};

const toggleButton = document.querySelector<HTMLButtonElement>(
  "[data-theme-toggle]",
);

if (toggleButton) {
  const lightMediaQuery = window.matchMedia("(prefers-color-scheme: light)");

  const getStoredTheme = (): Theme | null => {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  };

  const getActiveTheme = (): Theme => {
    const attr = document.documentElement.dataset.theme;
    if (attr === "light" || attr === "dark") {
      return attr;
    }

    return lightMediaQuery.matches ? "light" : "dark";
  };

  const syncThemeMeta = (theme: Theme, isExplicit: boolean) => {
    const metas = document.querySelectorAll<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );

    if (isExplicit) {
      metas.forEach((meta) => {
        meta.content = THEME_COLORS[theme];
      });
    } else {
      metas.forEach((meta) => {
        if (meta.media.includes("light")) {
          meta.content = THEME_COLORS.light;
        } else if (meta.media.includes("dark")) {
          meta.content = THEME_COLORS.dark;
        }
      });
    }
  };

  const syncButtonLabel = (theme: Theme) => {
    const nextLabel =
      theme === "dark" ? "ライトモードに切り替え" : "ダークモードに切り替え";
    toggleButton.setAttribute("aria-label", nextLabel);
    toggleButton.title = nextLabel;
  };

  const applyTheme = (theme: Theme, persist: boolean) => {
    document.documentElement.dataset.theme = theme;
    syncButtonLabel(theme);
    syncThemeMeta(theme, true);

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        // Ignore storage access errors in restricted environments.
      }
    }
  };

  toggleButton.addEventListener("click", () => {
    const nextTheme: Theme = getActiveTheme() === "dark" ? "light" : "dark";
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (typeof document.startViewTransition === "function" && !reduceMotion) {
      document.startViewTransition(() => {
        applyTheme(nextTheme, true);
      });
    } else {
      applyTheme(nextTheme, true);
    }
  });

  lightMediaQuery.addEventListener("change", () => {
    if (!getStoredTheme()) {
      delete document.documentElement.dataset.theme;
      const theme = getActiveTheme();
      syncButtonLabel(theme);
      syncThemeMeta(theme, false);
    }
  });

  const initialTheme = getActiveTheme();
  const hasStored = getStoredTheme() !== null;
  syncButtonLabel(initialTheme);
  if (hasStored) {
    syncThemeMeta(initialTheme, true);
  }
}
