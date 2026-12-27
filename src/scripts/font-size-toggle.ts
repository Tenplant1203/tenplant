type FontSize = "sm" | "md" | "lg";

const FONT_SIZE_STORAGE_KEY = "font-size";
const NEXT_SIZE: Record<FontSize, FontSize> = {
  md: "lg",
  lg: "sm",
  sm: "md",
};

const LABELS: Record<FontSize, string> = {
  md: "文字サイズ: 標準（クリックで大きくする）",
  lg: "文字サイズ: 大（クリックで小さくする）",
  sm: "文字サイズ: 小（クリックで標準に戻す）",
};

const fontSizeButton = document.querySelector<HTMLButtonElement>(
  "[data-font-size-toggle]",
);

if (fontSizeButton) {
  const getActiveFontSize = (): FontSize => {
    const value = document.documentElement.dataset.fontSize;
    return value === "sm" || value === "lg" ? value : "md";
  };

  const syncButtonLabel = (size: FontSize) => {
    const label = LABELS[size];
    fontSizeButton.setAttribute("aria-label", label);
    fontSizeButton.title = label;
  };

  const applyFontSize = (size: FontSize) => {
    if (size === "md") {
      delete document.documentElement.dataset.fontSize;
    } else {
      document.documentElement.dataset.fontSize = size;
    }

    syncButtonLabel(size);

    try {
      if (size === "md") {
        localStorage.removeItem(FONT_SIZE_STORAGE_KEY);
      } else {
        localStorage.setItem(FONT_SIZE_STORAGE_KEY, size);
      }
    } catch {
      // Ignore storage access errors in restricted environments.
    }

    window.dispatchEvent(new Event("resize"));
  };

  fontSizeButton.addEventListener("click", () => {
    const nextSize = NEXT_SIZE[getActiveFontSize()];
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (typeof document.startViewTransition === "function" && !reduceMotion) {
      document.documentElement.dataset.transition = "font-size";
      const transition = document.startViewTransition(() => {
        applyFontSize(nextSize);
      });
      transition.finished.finally(() => {
        if (document.documentElement.dataset.transition === "font-size") {
          delete document.documentElement.dataset.transition;
        }
      });
    } else {
      applyFontSize(nextSize);
    }
  });

  syncButtonLabel(getActiveFontSize());
}

export {};
