import { NextSSRWait } from "@react-libraries/next-exchange-ssr";
import { CloudflareFonts } from "cloudflare-fonts";
import { useState } from "react";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { GoogleAnalytics } from "./components/Commons/GoogleAnalytics";
import { Head, HeadProvider, HeadRoot } from "./components/Commons/Head";
import { AppProvider } from "./components/Provider/AppProvider";
import { EnvProvider } from "./components/Provider/EnvProvider";
import { UrqlProvider } from "./components/Provider/UrqlProvider";
import { Footer } from "./components/System/Footer";
import { Header } from "./components/System/Header";
import { LoadingContainer } from "./components/System/LoadingContainer";
import { NotificationContainer } from "./components/System/Notification/NotificationContainer";
import { StoreProvider } from "./libs/context";
import { RootValue, useRootContext } from "./server/libs/RootContext";
import css from "./tailwind.css?inline";
import type { Route } from "./+types/root";

export function Layout({ children }: { children: React.ReactNode }) {
  const value = useRootContext();
  const { host, session, cookie, env, next } = value;
  const [cacheState, clearCache] = useState<{}>();
  return (
    <html lang="ja">
      <EnvProvider value={env}>
        <StoreProvider initState={() => ({ host, user: session })}>
          <AppProvider value={{ clearCache: () => clearCache({}) }}>
            <UrqlProvider
              host={host}
              cookie={cookie}
              next={next}
              cacheState={cacheState}
            >
              <HeadProvider>
                <head>
                  <meta charSet="UTF-8" />
                  <meta
                    name="viewport"
                    content="width=device-width,initial-scale=1"
                  />
                  <meta name="theme-color" content="#dbeafe" />
                  <style type="text/css">{css}</style>
                  <Meta />
                  <Links />
                  <GoogleAnalytics />
                  <RootValue value={{ session, env }} />
                  <NextSSRWait>
                    <HeadRoot />
                  </NextSSRWait>
                  <CloudflareFonts
                    href={[
                      "https://fonts.googleapis.com/css2?family=LINE+Seed+JP:wght@400;700&display=swap",
                    ]}
                  />
                </head>
                <body>
                  <div className={"flex min-h-screen flex-col"}>
                    <Header />
                    <main
                      className={"relative flex-1"}
                      style={{
                        viewTransitionName: "page-content",
                      }}
                    >
                      {children}
                    </main>
                    <Footer />
                    <LoadingContainer />
                    <NotificationContainer />
                  </div>
                  <ScrollRestoration />
                  <Scripts />
                </body>
              </HeadProvider>
            </UrqlProvider>
          </AppProvider>
        </StoreProvider>
      </EnvProvider>
    </html>
  );
}
export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <>
      <Head>
        <title>{message}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main className="container mx-auto p-4 pt-16">
        <h1 className="mb-4 text-3xl font-bold">{message}</h1>
        <p className="mb-6 text-gray-600">{details}</p>
        <Link
          to="/"
          className="text-blue-600 underline hover:text-blue-800"
          viewTransition
        >
          トップページへ戻る
        </Link>
        {stack && (
          <pre className="mt-6 w-full overflow-x-auto p-4">
            <code>{stack}</code>
          </pre>
        )}
      </main>
    </>
  );
}
