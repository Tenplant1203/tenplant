import type { AstroUserConfig } from "astro";

type ShikiTheme = Exclude<
  NonNullable<NonNullable<AstroUserConfig["markdown"]>["shikiConfig"]>["theme"],
  string | undefined
>;

export const yukihiDarkShikiTheme: ShikiTheme = {
  name: "yukihi-dark",
  type: "dark",
  colors: {
    "editor.background": "#1C2330",
    "editor.foreground": "#DCD8CE",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: {
        foreground: "#818C9C",
        fontStyle: "italic",
      },
    },
    {
      scope: [
        "keyword",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "keyword.operator.new",
        "keyword.operator.expression",
      ],
      settings: {
        foreground: "#A09CC5",
      },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: {
        foreground: "#94B2C8",
      },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.name.struct",
        "entity.name.enum",
        "entity.name.interface",
        "entity.name.trait",
        "support.type",
        "support.class",
      ],
      settings: {
        foreground: "#94B8AF",
      },
    },
    {
      scope: [
        "string",
        "string.quoted",
        "punctuation.definition.string",
        "meta.embedded.assembly",
      ],
      settings: {
        foreground: "#B0BE95",
      },
    },
    {
      scope: [
        "constant.numeric",
        "constant.language",
        "constant.character",
        "constant.other",
      ],
      settings: {
        foreground: "#D99866",
      },
    },
    {
      scope: [
        "entity.name.tag",
        "meta.attribute",
        "entity.other.attribute-name",
        "meta.macro",
        "support.macro",
      ],
      settings: {
        foreground: "#C5A1B0",
      },
    },
    {
      scope: [
        "variable.other.property",
        "variable.other.member",
        "variable.parameter",
        "meta.object-literal.key",
        "support.type.property-name",
      ],
      settings: {
        foreground: "#D3AD83",
      },
    },
    {
      scope: ["keyword.operator", "punctuation", "meta.brace"],
      settings: {
        foreground: "#A9B2BF",
      },
    },
    {
      scope: ["invalid", "markup.deleted"],
      settings: {
        foreground: "#C88088",
      },
    },
    {
      scope: ["markup.inserted"],
      settings: {
        foreground: "#B0BE95",
      },
    },
    {
      scope: ["markup.changed"],
      settings: {
        foreground: "#D3AD83",
      },
    },
  ],
};
