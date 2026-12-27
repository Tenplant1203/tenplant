import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import satori from "satori";
import sharp from "sharp";

interface OgImageOptions {
  title: string;
  description?: string;
  eyebrow?: string;
}

const FONT_DIR = path.resolve(
  process.cwd(),
  "node_modules/@fontsource/noto-sans-jp/files",
);
const PROFILE_IMAGE_PATH = path.resolve(
  process.cwd(),
  "src/assets/profile.webp",
);

let cachedFonts:
  | Array<{
      name: string;
      data: Buffer;
      weight: 400 | 700;
      style: "normal";
    }>
  | undefined;

let cachedAvatarDataUri: string | undefined;

function getFonts() {
  if (!cachedFonts) {
    cachedFonts = [
      {
        name: "Noto Sans JP",
        data: readFileSync(
          path.join(FONT_DIR, "noto-sans-jp-japanese-400-normal.woff"),
        ),
        weight: 400,
        style: "normal",
      },
      {
        name: "Noto Sans JP",
        data: readFileSync(
          path.join(FONT_DIR, "noto-sans-jp-japanese-700-normal.woff"),
        ),
        weight: 700,
        style: "normal",
      },
      {
        name: "Noto Sans Latin",
        data: readFileSync(
          path.join(FONT_DIR, "noto-sans-jp-latin-400-normal.woff"),
        ),
        weight: 400,
        style: "normal",
      },
      {
        name: "Noto Sans Latin",
        data: readFileSync(
          path.join(FONT_DIR, "noto-sans-jp-latin-700-normal.woff"),
        ),
        weight: 700,
        style: "normal",
      },
    ];
  }

  return cachedFonts;
}

async function getAvatarDataUri(): Promise<string> {
  if (!cachedAvatarDataUri) {
    const pngBuffer = await sharp(PROFILE_IMAGE_PATH)
      .resize(112, 112, { fit: "cover" })
      .png()
      .toBuffer();
    cachedAvatarDataUri = `data:image/png;base64,${pngBuffer.toString("base64")}`;
  }

  return cachedAvatarDataUri;
}

export async function renderOgImage({
  title,
  description,
  eyebrow,
}: OgImageOptions): Promise<Uint8Array> {
  const avatarDataUri = await getAvatarDataUri();
  const titleFontSize = title.length > 26 ? 46 : title.length > 14 ? 54 : 64;

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "1200px",
          height: "630px",
          backgroundColor: "#1C2330",
          fontFamily: '"Noto Sans JP", "Noto Sans Latin"',
        },
        children: {
          type: "div",
          props: {
            style: {
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "1128px",
              height: "558px",
              backgroundColor: "#232A38",
              border: "1px solid #455569",
              borderRadius: "24px",
              padding: "52px 60px",
              boxSizing: "border-box",
            },
            children: [
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    gap: "20px",
                  },
                  children: [
                    eyebrow
                      ? {
                          type: "div",
                          props: {
                            style: {
                              display: "flex",
                              fontSize: "24px",
                              fontWeight: 400,
                              color: "#94B2C8",
                            },
                            children: eyebrow,
                          },
                        }
                      : null,
                    {
                      type: "div",
                      props: {
                        style: {
                          display: "flex",
                          fontSize: `${titleFontSize}px`,
                          fontWeight: 700,
                          lineHeight: 1.35,
                          color: "#E4E1D9",
                        },
                        children: title,
                      },
                    },
                    description
                      ? {
                          type: "div",
                          props: {
                            style: {
                              display: "flex",
                              fontSize: "28px",
                              fontWeight: 400,
                              lineHeight: 1.5,
                              color: "#A9B2BF",
                            },
                            children: description,
                          },
                        }
                      : null,
                  ].filter(Boolean),
                },
              },
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderTop: "1px solid #455569",
                    paddingTop: "28px",
                  },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: {
                          display: "flex",
                          alignItems: "center",
                          gap: "16px",
                        },
                        children: [
                          {
                            type: "img",
                            props: {
                              src: avatarDataUri,
                              width: 56,
                              height: 56,
                              style: {
                                borderRadius: "9999px",
                              },
                            },
                          },
                          {
                            type: "div",
                            props: {
                              style: {
                                display: "flex",
                                flexDirection: "column",
                              },
                              children: [
                                {
                                  type: "div",
                                  props: {
                                    style: {
                                      display: "flex",
                                      fontSize: "28px",
                                      fontWeight: 700,
                                      color: "#E4E1D9",
                                    },
                                    children: "Tenplant",
                                  },
                                },
                                {
                                  type: "div",
                                  props: {
                                    style: {
                                      display: "flex",
                                      fontSize: "20px",
                                      fontWeight: 400,
                                      color: "#A9B2BF",
                                    },
                                    children: "CS/Frontend/Rust",
                                  },
                                },
                              ],
                            },
                          },
                        ],
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      },
    } as Parameters<typeof satori>[0],
    {
      width: 1200,
      height: 630,
      fonts: getFonts(),
    },
  );

  const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Uint8Array(pngBuffer);
}
