import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getBlogPosts } from "../lib/blog";

export const GET: APIRoute = async (context) => {
  const posts = await getBlogPosts();

  return rss({
    title: "Tenplant",
    description: "Tenplantのブログ記事フィードです。",
    site: context.site ?? "https://tenplant.dev",
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      link: `/blogs/${post.id}/`,
    })),
    customData: "<language>ja-jp</language>",
  });
};
