import { parseCookie } from "cookie";
import { renderToReadableStream } from "react-dom/server";
import { isRouteErrorResponse, ServerRouter } from "react-router";
import { getUserFromToken } from "./libs/getUserFromToken";
import { getHost } from "./server/libs/getHost";
import { RootProvider } from "./server/libs/RootContext";
import type {
  ActionFunctionArgs,
  EntryContext,
  LoaderFunctionArgs,
  RouterContextProvider,
} from "react-router";

const BOT_USER_AGENT_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|facebot|twitterbot|discordbot|slackbot|line-poker|hatena|embedly|quora link preview|pinterest|linkedinbot|whatsapp|telegrambot|applebot|google-inspectiontool|googleother|duckduckbot|yandex|baiduspider|oai-searchbot|gptbot|claudebot|perplexitybot/i;

const isBotRequest = (request: Request): boolean => {
  const userAgent = request.headers.get("user-agent") ?? "";
  return BOT_USER_AGENT_PATTERN.test(userAgent);
};

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
  loadContext: RouterContextProvider,
) {
  let status = responseStatusCode;
  const rootValue = await getInitialProps(request, loadContext);
  const body = await renderToReadableStream(
    <RootProvider value={rootValue}>
      <ServerRouter context={routerContext} url={request.url} />
    </RootProvider>,
    {
      signal: request.signal,
      onError(error: unknown) {
        console.error(error);
        status = 500;
      },
    },
  );
  if (isBotRequest(request)) {
    await body.allReady;
  }

  responseHeaders.set("Content-Type", "text/html");
  if (rootValue.session) {
    responseHeaders.set("Cache-Control", "private, no-store");
  } else if (status === 200) {
    responseHeaders.set(
      "Cache-Control",
      "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    );
    responseHeaders.set(
      "CDN-Cache-Control",
      "public, max-age=3600, stale-while-revalidate=86400",
    );
  } else {
    responseHeaders.set("Cache-Control", "no-store");
  }

  const response = new Response(body, {
    headers: responseHeaders,
    status,
  });

  return response;
}

export function handleError(
  error: unknown,
  { request }: LoaderFunctionArgs | ActionFunctionArgs,
) {
  if (
    (isRouteErrorResponse(error) && error.status === 404) ||
    request.signal.aborted
  ) {
    return;
  }
  console.error(error);
}

const getInitialProps = async (
  request: Request,
  loadContext: RouterContextProvider,
) => {
  const { env, next } = (
    loadContext as unknown as {
      cloudflare: {
        env: Record<string, string>;
        next: (
          input: Request | string,
          init?: RequestInit,
        ) => Promise<Response>;
      };
    }
  ).cloudflare;
  const cookie = request.headers.get("cookie");
  const cookies = parseCookie(cookie || "");
  const token = cookies["auth-token"];
  const session = await getUserFromToken({ token, secret: env.SECRET_KEY });
  const host = getHost(request);
  return {
    cookie: String(cookie),
    host,
    session: session && { name: session.name, email: session.email },
    env: Object.fromEntries(
      Object.entries(env).filter(([v]) => v.startsWith("NEXT_PUBLIC_")),
    ),
    next,
  };
};
