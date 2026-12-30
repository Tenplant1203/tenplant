import type { APIRoute, GetStaticPaths } from "astro";
import { formatJaDate, getBlogPosts, type BlogPost } from "../../../lib/blog";
import { renderOgImage } from "../../../lib/og-image";

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getBlogPosts();

  return posts.map((post) => ({
    params: { slug: post.id },
    props: { post },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: BlogPost };
  const png = await renderOgImage({
    eyebrow: `Blog / ${formatJaDate(post.data.publishedAt)}`,
    title: post.data.title,
    description: post.data.description,
  });

  return new Response(png as BodyInit, {
    headers: {
      "Content-Type": "image/png",
    },
  });
};
