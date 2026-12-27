let liveRegion: HTMLDivElement | null = null;
let announceTimer: number | undefined;

function getLiveRegion(): HTMLDivElement {
  if (!liveRegion) {
    liveRegion = document.createElement("div");
    liveRegion.setAttribute("role", "status");
    liveRegion.setAttribute("aria-live", "polite");
    liveRegion.className = "sr-only";
    document.body.appendChild(liveRegion);
  }
  return liveRegion;
}

function announce(message: string): void {
  const region = getLiveRegion();
  window.clearTimeout(announceTimer);
  region.textContent = "";
  requestAnimationFrame(() => {
    region.textContent = message;
  });
  announceTimer = window.setTimeout(() => {
    region.textContent = "";
  }, 2000);
}

export function bindClipboardFeedback(
  button: HTMLButtonElement,
  getText: () => string,
  onStateChange: (copied: boolean) => void,
  announceMessage?: string,
): void {
  let resetTimer: number | undefined;

  button.addEventListener("click", async () => {
    if (!navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(getText());
      window.clearTimeout(resetTimer);
      onStateChange(true);
      if (announceMessage) {
        announce(announceMessage);
      }
      resetTimer = window.setTimeout(() => {
        onStateChange(false);
      }, 2000);
    } catch {
      // Clipboard access can fail in restricted contexts.
    }
  });
}
