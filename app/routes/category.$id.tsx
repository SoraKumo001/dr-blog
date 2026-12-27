import { useParams, type LoaderFunctionArgs } from "react-router";
import { Categories } from "~/components/Pages/Categories";
import { db } from "~/server/db";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function loader({ params }: LoaderFunctionArgs) {
  const id = params.id;
  if (!id) {
    throw new Response("Not Found", { status: 404 });
  }
  if (id !== "news") {
    if (!UUID_PATTERN.test(id)) {
      throw new Response("Not Found", { status: 404 });
    }
    const category = await db.query.category.findFirst({
      where: { id },
      columns: { id: true },
    });
    if (!category) {
      throw new Response("Not Found", { status: 404 });
    }
  }
  return null;
}

const Page = () => {
  const { id } = useParams();
  if (typeof id !== "string") return null;
  return <Categories id={id} />;
};
export default Page;
