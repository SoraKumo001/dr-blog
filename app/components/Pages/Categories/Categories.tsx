import { useMemo } from "react";
import { Link } from "react-router";
import type { FC } from "react";
import { JsonLd } from "~/components/Commons/JsonLd";
import { PostList } from "~/components/PostList";
import { Title } from "~/components/System/Title";
import { useFindCategoryQuery, useFindPostsQuery } from "~/generated/graphql";
import { useLoading } from "~/hooks/useLoading";
import { useSelector } from "~/libs/context";

interface Props {
  id: string;
}

/**
 * Categories
 *
 * @param {Props} { }
 */
export const Categories: FC<Props> = ({ id }) => {
  const host = useSelector((state: { host?: string }) => state.host);
  const [{ fetching, data }] = useFindPostsQuery();
  const [{ fetching: fetchingCategory, data: category }] = useFindCategoryQuery(
    {
      variables: { id: id ?? "" },
      pause: id === "news",
    },
  );
  const posts = useMemo(() => {
    if (!data?.findManyPost) return undefined;
    return [...data.findManyPost]
      .filter(
        (post) =>
          id === "news" ||
          post.categories.some((category) => category.id === id),
      )
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      );
  }, [id, data]);
  useLoading([fetching, fetchingCategory]);
  if (!posts) return null;
  const categoryName =
    id === "news" ? "新着順" : (category?.findFirstCategory?.name ?? "");
  const pageTitle = id === "news" ? "新着記事一覧" : `${categoryName}の記事一覧`;
  const pageUrl = host
    ? new URL(`/category/${id}`, host).toString()
    : undefined;
  const homeUrl = host ? new URL("/", host).toString() : undefined;

  return (
    <>
      <Title description={`${pageTitle}（${posts.length}件）`}>
        {pageTitle}
      </Title>
      {pageUrl && homeUrl && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                name: pageTitle,
                url: pageUrl,
                inLanguage: "ja",
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "ホーム",
                    item: homeUrl,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: categoryName,
                    item: pageUrl,
                  },
                ],
              },
            ],
          }}
        />
      )}
      <div className="flex size-full flex-col gap-8 overflow-auto p-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-600">
          <ol className="flex items-center gap-2">
            <li>
              <Link to="/" className="hover:underline" viewTransition>
                ホーム
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-gray-900">
              {categoryName}
            </li>
          </ol>
        </nav>
        <PostList title={categoryName} posts={posts} headingLevel="h1" />
      </div>
    </>
  );
};
