import type { LoaderFunctionArgs } from "react-router";
import { escapeXml } from "~/libs/seo";
import { db } from "~/server/db";

export const action = () => null;

const getOrigin = (request: Request) => {
  const url = new URL(request.url);
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    url.protocol.replace(":", "") ||
    "https";
  const host = request.headers.get("x-forwarded-host") || url.host;
  return `${proto}://${host}`;
};

export async function loader({ request }: LoaderFunctionArgs) {
  const origin = getOrigin(request);
  const posts = await db.query.post.findMany({
    where: { published: true },
    columns: { id: true, updatedAt: true },
    with: {
      categories: {
        columns: { id: true },
      },
    },
  });

  const urls: { loc: string; lastmod?: string }[] = [];

  const lastTime =
    posts.length > 0
      ? Math.max(...posts.map((v) => v.updatedAt.getTime() || 0))
      : undefined;

  urls.push({
    loc: `${origin}/`,
    lastmod: lastTime ? new Date(lastTime).toISOString() : undefined,
  });

  if (posts.length > 0) {
    urls.push({
      loc: `${origin}/category/news`,
      lastmod: lastTime ? new Date(lastTime).toISOString() : undefined,
    });
  }

  const categoryLastMod = new Map<string, number>();
  for (const post of posts) {
    const time = post.updatedAt.getTime() || 0;
    for (const cat of post.categories) {
      const prev = categoryLastMod.get(cat.id) ?? 0;
      if (time > prev) {
        categoryLastMod.set(cat.id, time);
      }
    }
  }

  for (const [catId, time] of categoryLastMod.entries()) {
    urls.push({
      loc: `${origin}/category/${catId}`,
      lastmod: time ? new Date(time).toISOString() : undefined,
    });
  }

  for (const post of posts) {
    urls.push({
      loc: `${origin}/contents/${post.id}`,
      lastmod: post.updatedAt.toISOString(),
    });
  }

  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls.map(
      ({ loc, lastmod }) =>
        `<url><loc>${escapeXml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`,
    ),
    `</urlset>`,
  ].join("");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control":
        "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "CDN-Cache-Control":
        "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
