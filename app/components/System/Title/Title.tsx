import React, { useMemo } from "react";
import { useLocation } from "react-router";
import type { FC, ReactNode } from "react";
import { Head } from "~/components/Commons/Head";
import { useEnv } from "~/components/Provider/EnvProvider";
import { useSystem } from "~/hooks/useSystem";
import { useSelector } from "~/libs/context";
import { toIsoString } from "~/libs/seo";

interface Props {
  image?: string | null;
  description?: string;
  type?: "website" | "article";
  publishedAt?: string | Date;
  updatedAt?: string | Date;
  tags?: string[];
  noIndex?: boolean;
  canonicalPath?: string;
  children?: ReactNode;
}

/**
 * Title
 *
 * @param {Props} { }
 */
export const Title: FC<Props> = ({
  image,
  description,
  type = "website",
  publishedAt,
  updatedAt,
  tags,
  noIndex = false,
  canonicalPath,
  children,
}) => {
  const [{ data }] = useSystem();
  const host = useSelector((state: { host?: string }) => state.host);
  const location = useLocation();
  const env = useEnv();
  const OGP_URL = env["NEXT_PUBLIC_OGP_URL"];
  const subTitle = useMemo(() => {
    return React.Children.map(children, (c) =>
      typeof c === "object" ? "" : c,
    )?.join("");
  }, [children]);

  if (!data?.findFirstSystem) return null;

  const systemTitle = data.findFirstSystem.title;
  const systemDescription = data.findFirstSystem.description;
  const metaDescription = description?.trim() || systemDescription;
  const title = subTitle ? `${subTitle} | ${systemTitle}` : systemTitle;
  const canonicalUrl = host
    ? new URL(canonicalPath ?? location.pathname, host).toString()
    : undefined;
  const ogpUrl = OGP_URL ?? `${host}/api/og`;
  const imageUrl = [
    `${ogpUrl}?title=${encodeURIComponent(subTitle || systemTitle)}`,
    `name=${encodeURIComponent(systemTitle)}`,
    image ? `image=${encodeURIComponent(image)}` : [],
  ]
    .flat()
    .join("&");

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={metaDescription} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      {!noIndex && canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      <meta property="og:site_name" content={systemTitle} />
      <meta property="og:locale" content="ja_JP" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={type} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      {type === "article" && publishedAt && (
        <meta
          property="article:published_time"
          content={toIsoString(publishedAt)}
        />
      )}
      {type === "article" && updatedAt && (
        <meta
          property="article:modified_time"
          content={toIsoString(updatedAt)}
        />
      )}
      {type === "article" &&
        tags?.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={imageUrl} />
    </Head>
  );
};
