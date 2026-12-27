import { useMemo, type FC } from "react";
import { MdRssFeed } from "react-icons/md";
import { Link } from "react-router";
import { useFindPostsQuery } from "~/generated/graphql";
import { useSystem } from "~/hooks/useSystem";

export const Footer: FC = () => {
  const [{ data: systemData }] = useSystem();
  const [{ data: postsData }] = useFindPostsQuery();

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const post of postsData?.findManyPost ?? []) {
      if (!post.published) continue;
      for (const category of post.categories) {
        if (!map.has(category.id)) {
          map.set(category.id, category.name);
        }
      }
    }
    return [...map.entries()].sort(([, a], [, b]) => (a < b ? -1 : 1));
  }, [postsData]);

  const system = systemData?.findFirstSystem;
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-blue-200 bg-blue-50 px-6 py-8 text-sm text-gray-700">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row">
          <div className="max-w-md">
            <Link
              to="/"
              viewTransition
              className="text-lg font-bold text-blue-900 hover:text-blue-700"
            >
              {system?.title ?? "Blog"}
            </Link>
            {system?.description && (
              <p className="mt-1 text-xs text-gray-600">{system.description}</p>
            )}
          </div>

          <nav
            aria-label="フッターナビゲーション"
            className="flex flex-wrap gap-8"
          >
            <div>
              <div className="mb-2 font-semibold text-blue-900">メニュー</div>
              <ul className="flex flex-col gap-1.5">
                <li>
                  <Link to="/" viewTransition className="hover:underline">
                    ホーム
                  </Link>
                </li>
                <li>
                  <Link
                    to="/category/news"
                    viewTransition
                    className="hover:underline"
                  >
                    新着記事一覧
                  </Link>
                </li>
                <li>
                  <a
                    href="/rss.xml"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <MdRssFeed size={16} aria-hidden="true" />
                    RSS フィード
                  </a>
                </li>
              </ul>
            </div>

            {categories.length > 0 && (
              <div>
                <div className="mb-2 font-semibold text-blue-900">カテゴリ</div>
                <ul className="flex max-w-md flex-wrap gap-x-4 gap-y-1.5">
                  {categories.map(([id, name]) => (
                    <li key={id}>
                      <Link
                        to={`/category/${id}`}
                        viewTransition
                        className="hover:underline"
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>
        </div>

        <div className="border-t border-blue-200 pt-4 text-center text-xs text-gray-500">
          © {year} {system?.title ?? "Blog"}
        </div>
      </div>
    </footer>
  );
};
