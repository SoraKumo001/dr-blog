import { Image } from "~/components/Commons/Image";
import { useFirebaseUrl } from "~/hooks/useFirebaseUrl";

export const FirebaseImage = ({
  src,
  alt,
  edit,
  width,
  height,
  ...props
}: {
  src: string;
  alt?: string;
  edit?: boolean;
  width?: number;
  height?: number;
} & React.HTMLAttributes<HTMLElement> &
  React.Attributes) => {
  const getFirebaseUrl = useFirebaseUrl();
  const isOptimize = !src.match(/https?:/);
  const url = isOptimize ? getFirebaseUrl(src) : src;

  let style: Record<string, string> = {};
  let parsed = false;
  let isJsonAlt = false;
  try {
    const styleString = alt?.match(/^{.*}$/);
    isJsonAlt = Boolean(styleString);
    style = styleString ? JSON.parse(alt ?? "") : {};
    parsed = true;
  } catch {}

  if (!parsed) {
    return <img {...props} src={src} alt={alt ?? ""} />;
  }

  const resolvedAlt = isJsonAlt ? (style.alt ?? "") : (alt ?? "");

  return edit ? (
    <img
      {...props}
      src={url}
      width={width ?? (style.width ? parseInt(style.width) : undefined)}
      height={height ?? (style.height ? parseInt(style.height) : undefined)}
      alt={resolvedAlt}
    />
  ) : (
    <Image
      src={url}
      width={width ?? (style.width ? parseInt(style.width) : undefined)}
      height={height ?? (style.height ? parseInt(style.height) : undefined)}
      alt={resolvedAlt}
      isOptimize={isOptimize}
    />
  );
};
