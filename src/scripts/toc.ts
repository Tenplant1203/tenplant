const tocToggle =
  document.querySelector<HTMLButtonElement>("[data-toc-toggle]");
const mobileTocPanel = document.querySelector<HTMLElement>("#mobile-toc-panel");

if (tocToggle && mobileTocPanel) {
  tocToggle.addEventListener("click", () => {
    const isOpen = tocToggle.getAttribute("aria-expanded") === "true";
    const nextOpen = !isOpen;
    mobileTocPanel.dataset.open = String(nextOpen);
    mobileTocPanel.inert = !nextOpen;
    tocToggle.setAttribute("aria-expanded", String(nextOpen));
  });
}

const tocNav = document.querySelector<HTMLElement>("[data-toc-sidebar]");

if (tocNav) {
  const links = Array.from(
    tocNav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
  );

  const decodeHash = (rawHash: string): string => {
    try {
      return decodeURIComponent(rawHash);
    } catch {
      return rawHash;
    }
  };

  const items = links
    .map((link) => {
      const rawHash = link.getAttribute("href")?.slice(1);
      if (!rawHash) {
        return null;
      }

      const id = decodeHash(rawHash);
      const heading = document.getElementById(id);
      return heading ? { id, link, heading } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (items.length > 0) {
    const ACTIVE_OFFSET_PX = 160;
    let activeId: string | null = null;
    let preferredHashId: string | null = null;
    let rafId: number | null = null;

    const scrollActiveLinkIntoSidebar = (link: HTMLAnchorElement) => {
      if (tocNav.scrollHeight <= tocNav.clientHeight) {
        return;
      }

      const navRect = tocNav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const margin = 24;

      if (
        linkRect.top >= navRect.top + margin &&
        linkRect.bottom <= navRect.bottom - margin
      ) {
        return;
      }

      const targetTop =
        tocNav.scrollTop +
        (linkRect.top - navRect.top) -
        (navRect.height - linkRect.height) / 2;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      tocNav.scrollTo({
        top: Math.max(0, targetTop),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    const setActive = (nextId: string | null) => {
      if (activeId === nextId) {
        return;
      }

      activeId = nextId;
      let activeLink: HTMLAnchorElement | null = null;
      for (const { id, link } of items) {
        if (id === nextId) {
          link.setAttribute("aria-current", "location");
          activeLink = link;
        } else {
          link.removeAttribute("aria-current");
        }
      }

      if (activeLink) {
        scrollActiveLinkIntoSidebar(activeLink);
      }
    };

    const resolveActiveId = (): string | null => {
      if (preferredHashId) {
        return preferredHashId;
      }

      const isAtBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4;

      if (isAtBottom) {
        const firstTop = items[0].heading.getBoundingClientRect().top;
        if (firstTop <= window.innerHeight) {
          return items[items.length - 1].id;
        }
      }

      let currentId: string | null = null;
      for (const { id, heading } of items) {
        if (heading.getBoundingClientRect().top <= ACTIVE_OFFSET_PX) {
          currentId = id;
        } else {
          break;
        }
      }

      return currentId;
    };

    const scheduleUpdate = () => {
      if (rafId !== null) {
        return;
      }

      rafId = requestAnimationFrame(() => {
        rafId = null;
        setActive(resolveActiveId());
      });
    };

    const clearPreferredHash = () => {
      if (preferredHashId !== null) {
        preferredHashId = null;
        scheduleUpdate();
      }
    };

    const syncPreferredHash = () => {
      const rawHash = window.location.hash.slice(1);
      if (!rawHash) {
        preferredHashId = null;
        return;
      }

      const decoded = decodeHash(rawHash);
      preferredHashId = items.some(({ id }) => id === decoded) ? decoded : null;
    };

    links.forEach((link) => {
      link.addEventListener("click", () => {
        const rawHash = link.getAttribute("href")?.slice(1);
        if (!rawHash) {
          return;
        }

        const decoded = decodeHash(rawHash);
        if (items.some(({ id }) => id === decoded)) {
          preferredHashId = decoded;
          setActive(preferredHashId);
        }
      });
    });

    window.addEventListener("wheel", clearPreferredHash, { passive: true });
    window.addEventListener("touchstart", clearPreferredHash, {
      passive: true,
    });
    window.addEventListener("keydown", (event) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      ) {
        clearPreferredHash();
      }
    });
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("hashchange", () => {
      syncPreferredHash();
      scheduleUpdate();
    });

    syncPreferredHash();
    scheduleUpdate();
  }
}
