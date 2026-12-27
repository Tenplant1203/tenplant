import path from "node:path";
import process from "node:process";
import type { APIRoute } from "astro";
import sharp from "sharp";

const PROFILE_IMAGE_PATH = path.resolve(
  process.cwd(),
  "src/assets/profile.webp",
);

export const GET: APIRoute = async () => {
  const pngBuffer = await sharp(PROFILE_IMAGE_PATH)
    .resize(180, 180, { fit: "cover" })
    .png()
    .toBuffer();

  return new Response(new Uint8Array(pngBuffer) as BodyInit, {
    headers: {
      "Content-Type": "image/png",
    },
  });
};
