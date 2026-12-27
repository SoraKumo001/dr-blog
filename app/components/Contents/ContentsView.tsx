import { Button } from "react-daisyui";
import { MdEditNote as EditIcon } from "react-icons/md";
import { Link, useLocation } from "react-router";
import { Head } from "../Commons/Head";
import { JsonLd } from "../Commons/JsonLd";
import { ContentTable } from "../ContentTable";
import { MarkdownContent } from "../MarkdownContent";
import { Title } from "../System/Title";
import { PostNavigation, type PostSummaryItem } from "./PostNavigation";
import { ShareButtons } from "./ShareButtons";
import type { Root } from "mdast";
import type { FC, ReactNode } from "react";
import { Image } from "~/components/Commons/Image";
import { useSystem } from "~/hooks/useSystem";
import { useSelector } from "~/libs/context";
import { DateString } from "~/libs/dateString";
import { toIsoString } from "~/libs/seo";

interface ContentsViewProps {
  title: string;
  description?: string;
  authorName?: string;
  updatedAt: string | Date;
  publishedAt: string | Date;
  image?: string;
  canEdit: boolean;
  categories: { id: string; name: string }[];
  markdownChildren: ReactNode;
  contentTree: Root;
  prevPost?: PostSummaryItem;
  nextPost?: PostSummaryItem;
  relatedPosts?: PostSummaryItem[];
  onEditClick: () => void;
}

/**
 * ContentsView (Presentational Component)
 */
export const ContentsView: FC<ContentsViewProps> = ({
  title,
  description,
  authorName,
  updatedAt,
  publishedAt,
  image,
  canEdit,
  categories,
  markdownChildren,
  contentTree,
  prevPost,
  nextPost,
  relatedPosts = [],
  onEditClick,
}) => {
  const [{ data: systemData }] = useSystem();
  const host = useSelector((state: { host?: string }) => state.host);
  const location = useLocation();

  const publishedIso = toIsoString(publishedAt);
  const updatedIso = toIsoString(updatedAt);
  const systemTitle = systemData?.findFirstSystem?.title;
  const pageUrl = host
    ? new URL(location.pathname, host).toString()
    : undefined;
  const homeUrl = host ? new URL("/", host).toString() : undefined;
  const primaryCategory = categories[0];

  const breadcrumbItems =
    homeUrl && pageUrl
      ? [
          {
            "@type": "ListItem",
            position: 1,
            name: "ホーム",
            item: homeUrl,
          },
          ...(primaryCategory
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: primaryCategory.name,
                  item: new URL(`/category/${primaryCategory.id}`, host).toString(),
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: title,
                  item: pageUrl,
                },
              ]
            : [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: title,
                  item: pageUrl,
                },
              ]),
        ]
      : undefined;

  return (
    <>
      <Head>
        <meta name="date" content={updatedIso} />
      </Head>
      <Title
        image={image}
        description={description}
        type="article"
        publishedAt={publishedAt}
        updatedAt={updatedAt}
        tags={categories.map((c) => c.name)}
      >
        {title}
      </Title>
      {pageUrl && breadcrumbItems && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BlogPosting",
                headline: title,
                description:
                  description || systemData?.findFirstSystem?.description,
                ...(image ? { image: [image] } : {}),
                datePublished: publishedIso,
                dateModified: updatedIso,
                mainEntityOfPage: {
                  "@type": "WebPage",
                  "@id": pageUrl,
                },
                ...(authorName
                  ? {
                      author: {
                        "@type": "Person",
                        name: authorName,
                      },
                    }
                  : {}),
                ...(systemTitle
                  ? {
                      publisher: {
                        "@type": "Organization",
                        name: systemTitle,
                      },
                    }
                  : {}),
                ...(categories.length > 0
                  ? { keywords: categories.map((c) => c.name).join(", ") }
                  : {}),
                inLanguage: "ja",
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: breadcrumbItems,
              },
            ],
          }}
        />
      )}
      <article className="relative w-full">
        {canEdit && (
          <Button
            variant="outline"
            size="sm"
            className="fixed top-24 right-8 z-10"
            onClick={onEditClick}
            aria-label="edit post"
          >
            <EditIcon size={24} />
          </Button>
        )}
        <nav
          aria-label="Breadcrumb"
          className="mx-4 mt-4 text-sm text-gray-600"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/" className="hover:underline" viewTransition>
                ホーム
              </Link>
            </li>
            {primaryCategory && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    to={`/category/${primaryCategory.id}`}
                    className="hover:underline"
                    viewTransition
                  >
                    {primaryCategory.name}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-gray-900">
              {title}
            </li>
          </ol>
        </nav>
        <h1
          className="m-4 inline-flex flex-nowrap items-center justify-center gap-4 border-b-2 border-gray-300 p-2 px-8 text-center text-3xl/10"
          id="header-top"
        >
          {image ? (
            <Image
              className="flex size-20 items-center justify-center overflow-hidden rounded-full text-base"
              src={image}
              alt={title}
              width={80}
              height={80}
              isOptimize
              priority
            />
          ) : (
            <div
              className="flex size-20 items-center justify-center overflow-hidden rounded-full text-6xl"
              aria-hidden="true"
            >
              📖
            </div>
          )}
          <div className="flex-1">{title}</div>
        </h1>
        <div className="m-auto flex max-w-360 flex-row-reverse flex-wrap items-start justify-center gap-2 px-2">
          <ContentTable
            className="sticky top-16 mx-auto max-w-xs px-4"
            title={title}
            tree={contentTree}
          />
          <div className="w-full max-w-5xl overflow-hidden">
            <div className="px-8 text-end font-mono text-gray-500">
              <span className="inline-block w-32">publication: </span>
              <time
                dateTime={publishedIso}
                className="inline-block w-24"
              >
                {DateString(publishedAt)}
              </time>
            </div>
            <div className="px-8 text-end font-mono text-gray-500">
              <span className="inline-block w-32">update:</span>
              <time
                dateTime={updatedIso}
                className="inline-block w-24"
              >
                {DateString(updatedAt)}
              </time>
            </div>
            {categories.length > 0 && (
              <div className="m-4 flex flex-wrap gap-2">
                {categories.map(({ id, name }) => (
                  <Link
                    className="rounded-sm bg-blue-500 px-4 py-2 text-white shadow-sm hover:bg-blue-300"
                    key={id}
                    to={`/category/${id}`}
                  >
                    {name}
                  </Link>
                ))}
              </div>
            )}
            <MarkdownContent className="relative z-10 flex-1 overflow-x-hidden rounded-sm border bg-slate-100 p-4 shadow-sm">
              {markdownChildren}
            </MarkdownContent>
            <ShareButtons title={title} url={pageUrl} />
            <PostNavigation
              prevPost={prevPost}
              nextPost={nextPost}
              relatedPosts={relatedPosts}
            />
          </div>
        </div>
      </article>
    </>
  );
};
