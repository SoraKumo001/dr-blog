import { type FC, useMemo } from "react";
import { PostList } from "../../PostList";
import { Title } from "../../System/Title";
import { JsonLd } from "~/components/Commons/JsonLd";
import { useFindPostsQuery, type FindPostsQuery } from "~/generated/graphql";
import { useLoading } from "~/hooks/useLoading";
import { useSystem } from "~/hooks/useSystem";
import { useSelector } from "~/libs/context";

interface Props {}

/**
 * TopPage
 *
 * @param {Props} { }
 */
export const TopPage: FC<Props> = ({}) => {
  const [{ data: dataSystem }] = useSystem();
  const [{ fetching, data }] = useFindPostsQuery();
  const host = useSelector((state: { host?: string }) => state.host);
  const posts = data?.findManyPost;
  const categories = useMemo(() => {
    if (!data?.findManyPost) return undefined;
    const categoryPosts: {
      [key: string]: { name: string; posts: FindPostsQuery["findManyPost"] };
    } = {};
    data.findManyPost.forEach((post) => [
      post.categories.forEach((c) => {
        const value =
          categoryPosts[c.id] ??
          (categoryPosts[c.id] = { name: c.name, posts: [] });
        value.posts.push(post);
      }),
    ]);
    return Object.entries(categoryPosts).sort(([, a], [, b]) =>
      a.name < b.name ? -1 : 1,
    );
  }, [data]);
  const system = dataSystem?.findFirstSystem;
  useLoading(fetching);

  if (!posts || !categories || !system) return null;
  const siteUrl = host ? new URL("/", host).toString() : undefined;
  return (
    <>
      <Title>{system.description || "Article List"}</Title>
      {siteUrl && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Blog",
            name: system.title,
            description: system.description,
            url: siteUrl,
            inLanguage: "ja",
          }}
        />
      )}
      <div className="flex size-full flex-col gap-16 p-8">
        <h1 className="sr-only">{system.title}</h1>
        <PostList id="news" title="新着順" posts={posts} limit={10} />
        {categories.map(([id, { name, posts }]) => (
          <PostList key={id} id={id} title={name} posts={posts} limit={6} />
        ))}
      </div>
    </>
  );
};
