interface MdastNode {
  type: string;
  value?: string;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, string | boolean | string[]>;
    hChildren?: HastNode[];
  };
}

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, string | number | string[]>;
  children?: HastNode[];
  value?: string;
}

const CALLOUT_HEADER_RE =
  /^\[!([a-zA-Z0-9_-]+)\]([+-])?(?:[ \t]+([^\r\n]*))?(?:\r?\n|$)/;

const TYPE_ALIASES: Record<string, string> = {
  note: "note",
  abstract: "abstract",
  summary: "abstract",
  tldr: "abstract",
  info: "info",
  todo: "todo",
  tip: "tip",
  hint: "tip",
  important: "tip",
  success: "success",
  check: "success",
  done: "success",
  question: "question",
  help: "question",
  faq: "question",
  warning: "warning",
  caution: "warning",
  attention: "warning",
  failure: "failure",
  fail: "failure",
  missing: "failure",
  danger: "danger",
  error: "danger",
  bug: "bug",
  example: "example",
  quote: "quote",
  cite: "quote",
};

const ICON_PATHS: Record<string, string[]> = {
  note: ["M12 20h9", "M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"],
  abstract: [
    "M8 6h13",
    "M8 12h13",
    "M8 18h13",
    "M3 6h.01",
    "M3 12h.01",
    "M3 18h.01",
  ],
  info: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "M12 16v-4", "M12 8h.01"],
  todo: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "m9 12 2 2 4-4"],
  tip: [
    "M9 18h6",
    "M10 22h4",
    "M12 2a7 7 0 0 0-4 12.74c.58.42 1 1.07 1 1.76V17h6v-.5c0-.69.42-1.34 1-1.76A7 7 0 0 0 12 2Z",
  ],
  success: ["M20 6 9 17l-5-5"],
  question: [
    "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
    "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3",
    "M12 17h.01",
  ],
  warning: [
    "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z",
    "M12 9v4",
    "M12 17h.01",
  ],
  failure: ["M18 6 6 18", "m6 6 12 12"],
  danger: ["M13 2 3 14h9l-1 8 10-12h-9l1-8Z"],
  bug: [
    "m8 2 1.88 1.88",
    "M14.12 3.88 16 2",
    "M9 7.13v-1a3 3 0 1 1 6 0v1",
    "M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6Z",
    "M12 20v-9",
    "M6.53 9C4.6 8.8 3 7.1 3 5",
    "M6 13H2",
    "M3 21c0-2.1 1.7-3.9 3.8-4",
    "M20.97 5c0 2.1-1.6 3.8-3.5 4",
    "M22 13h-4",
    "M17.2 17c2.1.1 3.8 1.9 3.8 4",
  ],
  example: [
    "M8 6h13",
    "M8 12h13",
    "M8 18h13",
    "M3 6h.01",
    "M3 12h.01",
    "M3 18h.01",
  ],
  quote: [
    "M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1Z",
    "M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1Z",
  ],
};

function createSvgIcon(paths: string[], className: string): HastNode {
  return {
    type: "element",
    tagName: "svg",
    properties: {
      viewBox: "0 0 24 24",
      "aria-hidden": "true",
      className: [className],
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    children: paths.map((d) => ({
      type: "element",
      tagName: "path",
      properties: { d },
      children: [],
    })),
  };
}

function formatDefaultTitle(rawType: string): string {
  return rawType.charAt(0).toUpperCase() + rawType.slice(1);
}

function transformBlockquote(node: MdastNode): void {
  const children = node.children;
  if (!children || children.length === 0) {
    return;
  }

  const firstChild = children[0];
  if (firstChild.type !== "paragraph" || !firstChild.children?.length) {
    return;
  }

  const firstInline = firstChild.children[0];
  if (firstInline.type !== "text" || typeof firstInline.value !== "string") {
    return;
  }

  const match = CALLOUT_HEADER_RE.exec(firstInline.value);
  if (!match) {
    return;
  }

  const rawType = match[1].toLowerCase();
  const canonicalType = TYPE_ALIASES[rawType] ?? "note";
  const foldMarker = match[2];
  const isFoldable = foldMarker === "+" || foldMarker === "-";
  const isDefaultOpen = foldMarker === "+";
  const endedWithNewline = /\r?\n$/.test(match[0]);
  const rawCustomTitle = match[3] ?? "";

  const remainingText = firstInline.value.slice(match[0].length);
  const restInlines = firstChild.children.slice(1);

  const titleInlines: MdastNode[] = [];
  if (rawCustomTitle.length > 0) {
    titleInlines.push({
      type: "text",
      value: endedWithNewline ? rawCustomTitle.trim() : rawCustomTitle,
    });
  }

  let bodyInlines: MdastNode[] = [];
  if (endedWithNewline) {
    if (remainingText.length > 0) {
      bodyInlines.push({ ...firstInline, value: remainingText });
    }
    bodyInlines.push(...restInlines);
  } else {
    const breakIndex = restInlines.findIndex((child) => child.type === "break");
    if (breakIndex === -1) {
      titleInlines.push(...restInlines);
    } else {
      titleInlines.push(...restInlines.slice(0, breakIndex));
      bodyInlines = restInlines.slice(breakIndex + 1);
    }
  }

  // Trim trailing whitespace on the last text node of the title.
  const lastTitleNode = titleInlines[titleInlines.length - 1];
  if (
    lastTitleNode?.type === "text" &&
    typeof lastTitleNode.value === "string"
  ) {
    lastTitleNode.value = lastTitleNode.value.trimEnd();
  }

  const hasTitleContent = titleInlines.some(
    (child) => child.type !== "text" || Boolean(child.value?.trim()),
  );
  if (!hasTitleContent) {
    titleInlines.length = 0;
    titleInlines.push({ type: "text", value: formatDefaultTitle(rawType) });
  }

  if (bodyInlines.length > 0) {
    firstChild.children = bodyInlines;
  } else {
    children.shift();
  }

  const iconNode: MdastNode = {
    type: "calloutIcon",
    data: {
      hName: "svg",
      hProperties: createSvgIcon(
        ICON_PATHS[canonicalType] ?? ICON_PATHS.note,
        "callout-icon",
      ).properties as Record<string, string | boolean | string[]>,
      hChildren: createSvgIcon(
        ICON_PATHS[canonicalType] ?? ICON_PATHS.note,
        "callout-icon",
      ).children,
    },
  };

  const titleInnerNode: MdastNode = {
    type: "calloutTitleInner",
    children: titleInlines,
    data: {
      hName: "span",
      hProperties: { className: ["callout-title-inner"] },
    },
  };

  const titleChildrenNodes: MdastNode[] = [iconNode, titleInnerNode];

  if (isFoldable) {
    const foldSvg = createSvgIcon(["m9 18 6-6-6-6"], "callout-fold");
    titleChildrenNodes.push({
      type: "calloutFold",
      data: {
        hName: "svg",
        hProperties: foldSvg.properties as Record<
          string,
          string | boolean | string[]
        >,
        hChildren: foldSvg.children,
      },
    });
  }

  const titleNode: MdastNode = {
    type: "calloutTitle",
    children: titleChildrenNodes,
    data: {
      hName: isFoldable ? "summary" : "div",
      hProperties: { className: ["callout-title"] },
    },
  };

  const contentChildren: MdastNode[] = children.slice();
  const newChildren: MdastNode[] = [titleNode];

  if (contentChildren.length > 0) {
    newChildren.push({
      type: "calloutContent",
      children: contentChildren,
      data: {
        hName: "div",
        hProperties: { className: ["callout-content"] },
      },
    });
  }

  node.children = newChildren;
  node.data = {
    hName: isFoldable ? "details" : "div",
    hProperties: {
      className: ["callout"],
      "data-callout": canonicalType,
      ...(isFoldable && isDefaultOpen ? { open: true } : {}),
    },
  };
}

function walk(node: MdastNode): void {
  if (!node.children) {
    return;
  }

  for (const child of node.children) {
    if (child.type === "blockquote") {
      transformBlockquote(child);
    }
    walk(child);
  }
}

export function remarkObsidianCallout() {
  return (tree: MdastNode) => {
    walk(tree);
  };
}
