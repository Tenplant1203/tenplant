const SVG_NS = "http://www.w3.org/2000/svg";

const createIcon = (paths: string[]): SVGSVGElement => {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "size-3.5 fill-none stroke-current stroke-2");

  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
  }

  return svg;
};

const createCopyIcon = () =>
  createIcon([
    "M8 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z",
    "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
  ]);

const createCheckIcon = () => createIcon(["M20 6 9 17l-5-5"]);

const codeBlocks = document.querySelectorAll<HTMLPreElement>(
  "article pre.astro-code",
);

codeBlocks.forEach((pre) => {
  const parent = pre.parentElement;
  if (!parent || parent.hasAttribute("data-code-block-wrapper")) {
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.dataset.codeBlockWrapper = "";
  wrapper.className = "group relative my-6";
  pre.classList.add("my-0!");
  parent.insertBefore(wrapper, pre);
  wrapper.appendChild(pre);

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "コードをコピー");
  button.className =
    "absolute top-2.5 right-2.5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 bg-white/90 px-2 py-1 text-xs font-medium text-zinc-600 opacity-100 backdrop-blur-xs transition-all hover:bg-zinc-100 hover:text-zinc-900 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:outline-none sm:opacity-0 sm:group-hover:opacity-100 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100";

  const label = document.createElement("span");
  label.textContent = "コピー";
  button.append(createCopyIcon(), label);

  let resetTimer: number | undefined;

  const setButtonState = (copied: boolean) => {
    button.replaceChildren(
      copied ? createCheckIcon() : createCopyIcon(),
      label,
    );
    label.textContent = copied ? "コピー済み" : "コピー";
    button.setAttribute(
      "aria-label",
      copied ? "コードをコピーしました" : "コードをコピー",
    );
    button.classList.toggle("sm:opacity-100", copied);
  };

  button.addEventListener("click", async () => {
    const code =
      pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
    if (!navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      window.clearTimeout(resetTimer);
      setButtonState(true);
      resetTimer = window.setTimeout(() => {
        setButtonState(false);
      }, 2000);
    } catch {
      // Clipboard access can fail in restricted contexts.
    }
  });

  wrapper.appendChild(button);
});
