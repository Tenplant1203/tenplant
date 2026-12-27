import { bindClipboardFeedback } from "./clipboard";

const copyUrlButtons =
  document.querySelectorAll<HTMLButtonElement>("[data-copy-url]");

copyUrlButtons.forEach((button) => {
  const label = button.querySelector<HTMLElement>("[data-copy-url-label]");
  const copyIcon = button.querySelector<SVGElement>(
    '[data-copy-url-icon="copy"]',
  );
  const checkIcon = button.querySelector<SVGElement>(
    '[data-copy-url-icon="check"]',
  );

  bindClipboardFeedback(
    button,
    () => button.dataset.url ?? window.location.href,
    (copied) => {
      if (label) {
        label.textContent = copied ? "コピー済み" : "リンクをコピー";
      }
      copyIcon?.classList.toggle("hidden", copied);
      checkIcon?.classList.toggle("hidden", !copied);
      button.classList.toggle("text-success", copied);
      button.classList.toggle("text-text-muted", !copied);
      button.setAttribute(
        "aria-label",
        copied ? "記事のリンクをコピーしました" : "記事のリンクをコピー",
      );
    },
    "記事のリンクをコピーしました",
  );
});
