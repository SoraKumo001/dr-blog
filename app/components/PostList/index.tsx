import { type FC, useMemo } from "react";
import { Link } from "react-router";
import type { FindPostsQuery } from "~/generated/graphql";
import { Image } from "~/components/Commons/Image";
import { useFirebaseUrl } from "~/hooks/useFirebaseUrl";
import { classNames } from "~/libs/classNames";
import { DateString } from "~/libs/dateString";
import { toIsoString } from "~/libs/seo";

type PostItem = Pick<
  FindPostsQuery["findManyPost"][0],
  "id" | "title" | "published" | "cardId" | "publishedAt" | "updatedAt"
>;

interface Props {
  id?: string;
  title: string;
  posts: PostItem[];
  limit?: number;
  headingLevel?: "h1" | "h2";
}

/**
 * PostList
 *
 * @param {Props} { }
 */
export const PostList: FC<Props> = ({
  id,
  title,
  posts,
  limit,
  headingLevel = "h2",
}) => {
  const list = useMemo(
    () => posts.slice(0, limit ?? Number.MAX_VALUE),
    [limit, posts],
  );
  const getFirebaseUrl = useFirebaseUrl();
  const SectionHeading = headingLevel;
  const ItemHeading = headingLevel === "h1" ? "h2" : "h3";

  return (
    <section>
      <SectionHeading className="m-auto mb-4 border-b text-center text-3xl text-blue-900">
        {id ? (
          <Link to={`/category/${id}`} viewTransition>
            📚 {title}
          </Link>
        ) : (
          <span>📚 {title}</span>
        )}
      </SectionHeading>
      <div className="mx-auto grid w-[90%] max-w-[1216px] grid-cols-1 place-items-center gap-4 xl:grid-cols-2">
        {list.map((post) => (
          <Link
            key={post.id}
            className={classNames(
              "flex h-32 w-full max-w-[600px] items-center gap-3 overflow-hidden rounded-lg border px-4 py-8 shadow hover:bg-gray-100 bg-gray-200",
              post.published ? "border-blue-400 bg-gray-200" : "border-red-300",
            )}
            to={`/contents/${post.id}`}
            viewTransition
          >
            <div className="flex w-20 items-center justify-center rounded-sm">
              {post.cardId ? (
                <Image
                  className="w-20 rounded-full"
                  src={getFirebaseUrl(post.cardId)}
                  alt={post.title}
                  width={80}
                  height={80}
                  isOptimize
                />
              ) : (
                <span className="text-6xl" aria-hidden="true">
                  📖
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-hidden">
              <ItemHeading className="line-clamp-2 flex-1 border-b text-[22px]">
                {post.title}
              </ItemHeading>
              <div className="flex gap-2 text-sm whitespace-nowrap">
                <div>
                  公開:{" "}
                  <time dateTime={toIsoString(post.publishedAt)}>
                    {DateString(post.publishedAt)}
                  </time>
                </div>
                <div>
                  更新:{" "}
                  <time dateTime={toIsoString(post.updatedAt)}>
                    {DateString(post.updatedAt)}
                  </time>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {limit && posts.length > limit && (
        <div className="mt-3 text-center">
          <Link
            to={`/category/${id ?? ""}`}
            className={`
              text-center text-2xl text-blue-600 underline
              hover:font-bold hover:text-blue-800
            `}
            viewTransition
          >
            more…
          </Link>
        </div>
      )}
    </section>
  );
};
