import { Hono } from "hono";
import { contextStorage } from "hono/context-storage";
import { createRequestHandler, RouterContextProvider } from "react-router";
// @ts-ignore
import * as build from "../build/server/index.js";

const cache = await caches.open("app");

// @ts-ignore
const handler = createRequestHandler(build, import.meta.env?.MODE);

const TRACKING_PARAMS = new Set([
  "fbclid",
  "gclid",
  "yclid",
  "mc_cid",
  "mc_eid",
]);

const createCacheKey = (request: Request) => {
  const url = new URL(request.url);
  let changed = false;
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith("utm_") || TRACKING_PARAMS.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  return changed ? new Request(url.toString(), { method: "GET" }) : request;
};

const app = new Hono();
app.use(contextStorage());

app.use(async (c) => {
  const reqUrl = new URL(c.req.url);
  if (
    c.req.method === "GET" &&
    reqUrl.pathname.length > 1 &&
    reqUrl.pathname.endsWith("/") &&
    !reqUrl.pathname.startsWith("/api/")
  ) {
    reqUrl.pathname = reqUrl.pathname.replace(/\/+$/, "");
    return c.redirect(reqUrl.toString(), 301);
  }

  const isUser = c.req.header("cookie")?.includes("auth-token");
  const isCacheable =
    !isUser && c.req.method === "GET" && !c.req.path.startsWith("/api/");
  const cacheKey = isCacheable ? createCacheKey(c.req.raw) : undefined;

  if (cacheKey) {
    const cachedResponse = await cache.match(cacheKey);
    if (cachedResponse) {
      return cachedResponse;
    }
  }

  const next = (input: Request | string, init?: RequestInit) => {
    const nextContext = Object.assign(new RouterContextProvider(), {
      cloudflare: { env: c.env },
    });
    return handler(new Request(input, init), nextContext);
  };
  const context = Object.assign(new RouterContextProvider(), {
    cloudflare: {
      env: c.env,
      ctx: c.executionCtx,
      next,
    },
  });

  const response = await handler(c.req.raw, context);

  if (
    cacheKey &&
    response.status === 200 &&
    response.headers.get("Cache-Control")?.includes("public")
  ) {
    c.executionCtx.waitUntil(cache.put(cacheKey, response.clone()));
  }

  return response;
});

export default app;
