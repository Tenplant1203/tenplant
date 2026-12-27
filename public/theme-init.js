(() => {
  try {
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme === "light" || storedTheme === "dark") {
      document.documentElement.dataset.theme = storedTheme;
    }

    const storedFontSize = localStorage.getItem("font-size");
    if (storedFontSize === "sm" || storedFontSize === "lg") {
      document.documentElement.dataset.fontSize = storedFontSize;
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
})();
