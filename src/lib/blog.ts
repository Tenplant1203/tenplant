import { getCollection, type CollectionEntry } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

export async function getBlogPosts(): Promise<BlogPost[]> {
  const posts = await getCollection("blog", ({ data }) =>
    import.meta.env.PROD ? !data.draft : true,
  );

  return posts.sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  );
}

export function formatIsoDate(date: Date): string {
  return date.toLocaleDateString("en-CA", {
    timeZone: "Asia/Tokyo",
  });
}

export function formatJaDate(date: Date): string {
  return date.toLocaleDateString("ja-JP", {
    timeZone: "Asia/Tokyo",
  });
}

export function getReadingTimeMinutes(body: string | undefined): number {
  if (!body) {
    return 1;
  }

  let codeLength = 0;
  const prose = body
    .replace(/```[\s\S]*?```/g, (block) => {
      const code = block.replace(/^```[^\n]*\n?|\n?```$/g, "");
      codeLength += code.replace(/\s+/g, "").length;
      return " ";
    })
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`#>*_~|]/g, "")
    .replace(/\s+/g, "");

  const weightedChars = prose.length + codeLength * 0.3;
  return Math.max(1, Math.ceil(weightedChars / 500));
}
