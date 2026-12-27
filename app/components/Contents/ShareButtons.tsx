import { useState, type FC } from "react";
import { MdCheck, MdContentCopy, MdShare } from "react-icons/md";

interface Props {
  title: string;
  url?: string;
}

export const ShareButtons: FC<Props> = ({ title, url }) => {
  const [copied, setCopied] = useState(false);

  if (!url) return null;

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const xShareUrl = `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
  const hatenaShareUrl = `https://b.hatena.ne.jp/entry/panel/?url=${encodedUrl}&btitle=${encodedTitle}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  return (
    <section
      aria-label="記事をシェア"
      className="mt-8 flex flex-wrap items-center justify-end gap-2 border-t border-gray-200 pt-4"
    >
      <span className="mr-1 inline-flex items-center gap-1 text-sm text-gray-600">
        <MdShare size={18} aria-hidden="true" />
        シェア:
      </span>
      <a
        href={xShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center rounded-sm bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700"
      >
        X でシェア
      </a>
      <a
        href={hatenaShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center rounded-sm bg-sky-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-sky-500"
      >
        はてブ
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
      >
        {copied ? (
          <>
            <MdCheck size={16} aria-hidden="true" className="text-green-600" />
            コピーしました
          </>
        ) : (
          <>
            <MdContentCopy size={16} aria-hidden="true" />
            URLをコピー
          </>
        )}
      </button>
    </section>
  );
};
