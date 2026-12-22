import type { APIRoute } from "astro";
import { renderOgImage } from "../../lib/og-image";

export const GET: APIRoute = async () => {
  const png = await renderOgImage({
    title: "Tenplant",
    description: "Web Front / Portfolio & Blog",
  });

  return new Response(png as BodyInit, {
    headers: {
      "Content-Type": "image/png",
    },
  });
};
