interface MdastNode {
  type: string;
  value?: string;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, string | boolean | string[]>;
  };
}

const SKIP_PARENT_TYPES = new Set(["code", "inlineCode", "html"]);
const HIGHLIGHT_RE = /==([^=\r\n]+)==/g;

function splitHighlightText(value: string): MdastNode[] | null {
  HIGHLIGHT_RE.lastIndex = 0;
  let match = HIGHLIGHT_RE.exec(value);
  if (!match) {
    return null;
  }

  const result: MdastNode[] = [];
  let lastIndex = 0;

  while (match) {
    if (match.index > lastIndex) {
      result.push({
        type: "text",
        value: value.slice(lastIndex, match.index),
      });
    }

    result.push({
      type: "highlight",
      children: [{ type: "text", value: match[1] }],
      data: {
        hName: "mark",
        hProperties: { className: ["obsidian-highlight"] },
      },
    });

    lastIndex = match.index + match[0].length;
    match = HIGHLIGHT_RE.exec(value);
  }

  if (lastIndex < value.length) {
    result.push({
      type: "text",
      value: value.slice(lastIndex),
    });
  }

  return result;
}

function walk(node: MdastNode): void {
  if (!node.children || SKIP_PARENT_TYPES.has(node.type)) {
    return;
  }

  const nextChildren: MdastNode[] = [];
  for (const child of node.children) {
    if (child.type === "text" && typeof child.value === "string") {
      const replaced = splitHighlightText(child.value);
      if (replaced) {
        nextChildren.push(...replaced);
        continue;
      }
    } else {
      walk(child);
    }
    nextChildren.push(child);
  }

  node.children = nextChildren;
}

export function remarkObsidianHighlight() {
  return (tree: MdastNode) => {
    walk(tree);
  };
}
