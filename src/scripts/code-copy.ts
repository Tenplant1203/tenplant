import { bindClipboardFeedback } from "./clipboard";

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

const IGNORED_LANGUAGES = new Set(["", "plaintext", "text", "txt"]);

const codeBlocks = document.querySelectorAll<HTMLPreElement>(
  "article pre.astro-code",
);

codeBlocks.forEach((pre) => {
  const parent = pre.parentElement;
  if (!parent || parent.hasAttribute("data-code-block-wrapper")) {
    return;
  }

  const rawLanguage = (pre.dataset.language ?? "").trim().toLowerCase();
  const languageLabel = IGNORED_LANGUAGES.has(rawLanguage) ? "" : rawLanguage;

  const wrapper = document.createElement("div");
  wrapper.dataset.codeBlockWrapper = "";
  wrapper.className =
    "my-6 overflow-hidden rounded-lg border border-[#455569] bg-[#1C2330]";

  const header = document.createElement("div");
  header.className =
    "flex items-center justify-between border-b border-[#455569]/60 bg-[#232A38]/80 px-3.5 py-1.5 select-none";

  const langEl = document.createElement("span");
  langEl.className = "font-mono text-xs text-[#A9B2BF]";
  langEl.textContent = languageLabel;

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "コードをコピー");
  button.className =
    "inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-[#A9B2BF] transition-colors hover:bg-[#2D3B4B] hover:text-[#E4E1D9] focus-visible:ring-2 focus-visible:ring-[#94B2C8] focus-visible:outline-none";

  const label = document.createElement("span");
  label.textContent = "コピー";
  button.append(createCopyIcon(), label);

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
    button.classList.toggle("text-[#94B8AF]", copied);
    button.classList.toggle("text-[#A9B2BF]", !copied);
  };

  bindClipboardFeedback(
    button,
    () => pre.querySelector("code")?.textContent ?? pre.textContent ?? "",
    setButtonState,
    "コードをコピーしました",
  );

  header.append(langEl, button);
  pre.classList.add("my-0!", "rounded-none!", "border-0!");
  parent.insertBefore(wrapper, pre);
  wrapper.append(header, pre);
});
