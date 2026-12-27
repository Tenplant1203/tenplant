const menuButton = document.querySelector<HTMLButtonElement>(
  "[data-mobile-menu-toggle]",
);
const mobileNav = document.querySelector<HTMLElement>("#mobile-nav");

if (menuButton && mobileNav) {
  const desktopMediaQuery = window.matchMedia("(min-width: 640px)");

  const setOpen = (open: boolean) => {
    mobileNav.dataset.open = String(open);
    mobileNav.inert = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute(
      "aria-label",
      open ? "メニューを閉じる" : "メニューを開く",
    );
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setOpen(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      menuButton.getAttribute("aria-expanded") === "true"
    ) {
      setOpen(false);
      menuButton.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (menuButton.getAttribute("aria-expanded") !== "true") {
      return;
    }

    const target = event.target as Node | null;
    if (target && !mobileNav.contains(target) && !menuButton.contains(target)) {
      setOpen(false);
    }
  });

  desktopMediaQuery.addEventListener("change", (event) => {
    if (event.matches) {
      setOpen(false);
    }
  });
}
