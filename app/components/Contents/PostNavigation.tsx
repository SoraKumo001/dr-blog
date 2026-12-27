import { MdArrowBack, MdArrowForward } from "react-icons/md";
import { Link } from "react-router";
import type { FC } from "react";
import { Image } from "~/components/Commons/Image";
import { useFirebaseUrl } from "~/hooks/useFirebaseUrl";
import { DateString } from "~/libs/dateString";
import { toIsoString } from "~/libs/seo";

export interface PostSummaryItem {
  id: string;
  title: string;
  cardId?: string | null;
  publishedAt: string | Date;
}

interface Props {
  prevPost?: PostSummaryItem;
  nextPost?: PostSummaryItem;
  relatedPosts: PostSummaryItem[];
}

export const PostNavigation: FC<Props> = ({
  prevPost,
  nextPost,
  relatedPosts,
}) => {
  const getFirebaseUrl = useFirebaseUrl();

  if (!prevPost && !nextPost && relatedPosts.length === 0) {
    return null;
  }

  return (
    <div className="mt-10 flex flex-col gap-8">
      {(prevPost || nextPost) && (
        <nav
          aria-label="前後の記事"
          className="grid grid-cols-1 gap-4 border-t border-gray-200 pt-6 sm:grid-cols-2"
        >
          <div>
            {prevPost && (
              <Link
                to={`/contents/${prevPost.id}`}
                viewTransition
                className="flex h-full flex-col justify-center rounded-lg border border-gray-300 bg-white p-4 shadow-xs transition-colors hover:bg-gray-50"
              >
                <span className="mb-1 inline-flex items-center gap-1 text-xs text-gray-500">
                  <MdArrowBack size={14} aria-hidden="true" />
                  前の記事
                </span>
                <span className="line-clamp-2 font-medium text-blue-800">
                  {prevPost.title}
                </span>
              </Link>
            )}
          </div>
          <div>
            {nextPost && (
              <Link
                to={`/contents/${nextPost.id}`}
                viewTransition
                className="flex h-full flex-col justify-center rounded-lg border border-gray-300 bg-white p-4 text-right shadow-xs transition-colors hover:bg-gray-50"
              >
                <span className="mb-1 inline-flex items-center justify-end gap-1 text-xs text-gray-500">
                  次の記事
                  <MdArrowForward size={14} aria-hidden="true" />
                </span>
                <span className="line-clamp-2 font-medium text-blue-800">
                  {nextPost.title}
                </span>
              </Link>
            )}
          </div>
        </nav>
      )}

      {relatedPosts.length > 0 && (
        <section
          aria-label="関連記事"
          className="border-t border-gray-200 pt-6"
        >
          <h2 className="mb-4 text-xl font-bold text-blue-900">関連記事</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedPosts.map((post) => (
              <Link
                key={post.id}
                to={`/contents/${post.id}`}
                viewTransition
                className="flex items-center gap-3 rounded-lg border border-blue-200 bg-white p-3 shadow-xs transition-colors hover:bg-gray-50"
              >
                <div className="flex size-14 shrink-0 items-center justify-center">
                  {post.cardId ? (
                    <Image
                      className="size-14 rounded-full object-cover"
                      src={getFirebaseUrl(post.cardId)}
                      alt={post.title}
                      width={56}
                      height={56}
                      isOptimize
                    />
                  ) : (
                    <span className="text-4xl" aria-hidden="true">
                      📖
                    </span>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="line-clamp-2 text-base font-medium text-gray-900">
                    {post.title}
                  </h3>
                  <time
                    dateTime={toIsoString(post.publishedAt)}
                    className="text-xs text-gray-500"
                  >
                    {DateString(post.publishedAt)}
                  </time>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
