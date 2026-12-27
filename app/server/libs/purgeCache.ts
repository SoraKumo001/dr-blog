import { db } from "../db";

const POST_MUTATIONS = new Set([
  "createOnePost",
  "updatePost",
  "deletePost",
  "uploadPostIcon",
  "uploadPostImage",
]);

const CATEGORY_MUTATIONS = new Set([
  "createOneCategory",
  "updateCategory",
  "deleteCategory",
]);

const SYSTEM_MUTATIONS = new Set([
  "createOneSystem",
  "updateSystem",
  "uploadSystemIcon",
  "restore",
]);

export const purgeCacheForMutations = ({
  origin,
  mutationNames,
  variables,
  waitUntil,
}: {
  origin: string;
  mutationNames: string[];
  variables?: Record<string, unknown> | null;
  waitUntil?: (promise: Promise<unknown>) => void;
}) => {
  if (typeof caches === "undefined" || mutationNames.length === 0) return;

  const hasPostMutation = mutationNames.some((n) => POST_MUTATIONS.has(n));
  const hasCategoryMutation = mutationNames.some((n) =>
    CATEGORY_MUTATIONS.has(n),
  );
  const hasSystemMutation = mutationNames.some((n) => SYSTEM_MUTATIONS.has(n));

  if (!hasPostMutation && !hasCategoryMutation && !hasSystemMutation) return;

  const paths = new Set<string>(["/"]);

  if (hasPostMutation || hasCategoryMutation || hasSystemMutation) {
    paths.add("/sitemap.xml");
  }

  if (hasPostMutation || hasSystemMutation) {
    paths.add("/rss.xml");
  }

  const postId =
    typeof variables?.postId === "string"
      ? variables.postId
      : hasPostMutation && typeof variables?.id === "string"
        ? variables.id
        : undefined;
  if (postId) {
    paths.add(`/contents/${postId}`);
  }

  if (hasCategoryMutation && typeof variables?.id === "string") {
    paths.add(`/category/${variables.id}`);
  }

  const shouldPurgeAllCategories = hasPostMutation || hasSystemMutation;
  const shouldPurgeAllPosts = mutationNames.includes("restore");
  const categoriesPromise = shouldPurgeAllCategories
    ? db.query.category.findMany({ columns: { id: true } })
    : undefined;
  const postsPromise = shouldPurgeAllPosts
    ? db.query.post.findMany({ columns: { id: true } })
    : undefined;

  const run = async () => {
    try {
      if (categoriesPromise) {
        const categories = await categoriesPromise;
        for (const category of categories) {
          paths.add(`/category/${category.id}`);
        }
      }
      if (postsPromise) {
        const posts = await postsPromise;
        for (const post of posts) {
          paths.add(`/contents/${post.id}`);
        }
      }
      const cache = await caches.open("app");
      await Promise.all(
        [...paths].map((path) =>
          cache.delete(
            new Request(new URL(path, origin).toString(), { method: "GET" }),
          ),
        ),
      );
    } catch (error) {
      console.error("Failed to purge cache:", error);
    }
  };

  if (waitUntil) {
    waitUntil(run());
  } else {
    void run();
  }
};
