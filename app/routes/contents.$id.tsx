import { parseCookie } from "cookie";
import { useParams, type LoaderFunctionArgs } from "react-router";
import { Contents } from "~/components/Contents";
import { getUserFromToken } from "~/libs/getUserFromToken";
import { db } from "~/server/db";

export async function loader({ params, request, context }: LoaderFunctionArgs) {
  const id = params.id;
  if (!id) {
    throw new Response("Not Found", { status: 404 });
  }

  const env = (
    context as unknown as { cloudflare?: { env?: Record<string, string> } }
  ).cloudflare?.env;
  const cookies = parseCookie(request.headers.get("cookie") || "");
  const session = env?.SECRET_KEY
    ? await getUserFromToken({
        token: cookies["auth-token"],
        secret: env.SECRET_KEY,
      })
    : undefined;

  const post = await db.query.post.findFirst({
    where: session ? { id } : { id, published: true },
    columns: { id: true },
  });

  if (!post) {
    throw new Response("Not Found", { status: 404 });
  }

  return null;
}

const Page = () => {
  const { id } = useParams();

  if (typeof id !== "string") return null;
  return <Contents id={id} />;
};
export default Page;
