import type { LoaderFunctionArgs } from "react-router";
import { db } from "~/server/db";

export const action = () => null;

export async function loader({ request }: LoaderFunctionArgs) {
  const host = new URL(request.url).host;
  let xml = `<?xml version="1.0" encoding="UTF-8"?>`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;
  const posts = await db.query.post.findMany({
    where: { published: true },
    columns: { id: true, updatedAt: true },
  });
  posts?.forEach((v) => {
    xml += `
      <url>
        <loc>https://${host}/contents/${v.id}</loc>
        <lastmod>${v.updatedAt.toISOString()}</lastmod>
        <changefreq>weekly</changefreq>
      </url>
    `;
  });
  const lastTime =
    posts?.length && Math.max(...posts.map((v) => v.updatedAt.getTime() || 0));
  if (lastTime) {
    xml += `
      <url>
        <loc>https://${host}/</loc>
        <lastmod>${new Date(lastTime).toISOString()}</lastmod>
        <changefreq>daily</changefreq>
      </url>
    `;
  }
  xml += `</urlset>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control":
        "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "CDN-Cache-Control":
        "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
