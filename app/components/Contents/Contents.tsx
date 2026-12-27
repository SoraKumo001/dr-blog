import { type FC, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { ContentsView } from "./ContentsView";
import type { PostSummaryItem } from "./PostNavigation";
import { useFindPostQuery, useFindPostsQuery } from "~/generated/graphql";
import { useUser } from "~/hooks/useAuth";
import { useFirebaseUrl } from "~/hooks/useFirebaseUrl";
import { useLoading } from "~/hooks/useLoading";
import { useMarkdown } from "~/libs/markdownConverter";
import { extractDescription } from "~/libs/seo";

const context = { additionalTypenames: ["Category"] };

interface Props {
  id: string;
}

/**
 * Contents (Container Component)
 *
 * @param {Props} { id }
 */
export const Contents: FC<Props> = ({ id }) => {
  const navigate = useNavigate();
  const [{ data, fetching, error }] = useFindPostQuery({
    variables: { postId: id },
    context,
  });
  const [{ data: postsData }] = useFindPostsQuery();

  useEffect(() => {
    if (error) console.error(error);
  }, [error]);

  const [children, tree] = useMarkdown({
    markdown: data?.findFirstPost?.content,
  });

  const session = useUser();

  const categories = useMemo(() => {
    return [...(data?.findFirstPost?.categories ?? [])].sort((a, b) =>
      a.name < b.name ? -1 : 1,
    );
  }, [data]);

  const { prevPost, nextPost, relatedPosts } = useMemo<{
    prevPost?: PostSummaryItem;
    nextPost?: PostSummaryItem;
    relatedPosts: PostSummaryItem[];
  }>(() => {
    const publishedPosts = (postsData?.findManyPost ?? []).filter(
      (p) => p.published,
    );
    const currentIndex = publishedPosts.findIndex((p) => p.id === id);
    const prevPost =
      currentIndex >= 0 ? publishedPosts[currentIndex + 1] : undefined;
    const nextPost =
      currentIndex > 0 ? publishedPosts[currentIndex - 1] : undefined;

    const categoryIds = new Set(categories.map((c) => c.id));
    const relatedPosts =
      categoryIds.size === 0
        ? []
        : publishedPosts
            .filter((p) => p.id !== id)
            .map((p) => ({
              post: p,
              matches: p.categories.filter((c) => categoryIds.has(c.id)).length,
            }))
            .filter(({ matches }) => matches > 0)
            .sort((a, b) => b.matches - a.matches)
            .slice(0, 4)
            .map(({ post }) => post);

    return { prevPost, nextPost, relatedPosts };
  }, [postsData, id, categories]);

  const getFirebaseUrl = useFirebaseUrl();
  useLoading(fetching);

  if (!data?.findFirstPost) return null;

  const post = data.findFirstPost;
  const image = post.cardId
    ? getFirebaseUrl(post.cardId) || undefined
    : undefined;
  const description = extractDescription(post.content);

  return (
    <ContentsView
      title={post.title}
      description={description}
      authorName={post.author?.name}
      updatedAt={post.updatedAt}
      publishedAt={post.publishedAt}
      image={image}
      canEdit={!!session}
      categories={categories}
      markdownChildren={children}
      contentTree={tree}
      prevPost={prevPost}
      nextPost={nextPost}
      relatedPosts={relatedPosts}
      onEditClick={() => navigate(`/edit/${id}`)}
    />
  );
};
