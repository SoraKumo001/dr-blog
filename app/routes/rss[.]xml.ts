import type { LoaderFunctionArgs } from "react-router";
import { escapeXml, extractDescription } from "~/libs/seo";
import { db } from "~/server/db";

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
  const [system, posts] = await Promise.all([
    db.query.system.findFirst({
      columns: { title: true, description: true },
    }),
    db.query.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      limit: 30,
      columns: {
        id: true,
        title: true,
        content: true,
        publishedAt: true,
        updatedAt: true,
      },
    }),
  ]);

  const siteTitle = system?.title ?? "Blog";
  const siteDescription = system?.description ?? "";
  const lastBuildDate =
    posts[0]?.updatedAt?.toUTCString() ?? new Date().toUTCString();

  const items = posts
    .map((post) => {
      const link = `${origin}/contents/${post.id}`;
      const description = extractDescription(post.content, 200);
      return [
        "<item>",
        `<title>${escapeXml(post.title)}</title>`,
        `<link>${escapeXml(link)}</link>`,
        `<guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `<pubDate>${post.publishedAt.toUTCString()}</pubDate>`,
        description
          ? `<description>${escapeXml(description)}</description>`
          : "",
        "</item>",
      ].join("");
    })
    .join("");

  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `<channel>`,
    `<title>${escapeXml(siteTitle)}</title>`,
    `<link>${escapeXml(`${origin}/`)}</link>`,
    `<description>${escapeXml(siteDescription)}</description>`,
    `<language>ja</language>`,
    `<lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    `<atom:link href="${escapeXml(`${origin}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    items,
    `</channel>`,
    `</rss>`,
  ].join("");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control":
        "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "CDN-Cache-Control":
        "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
