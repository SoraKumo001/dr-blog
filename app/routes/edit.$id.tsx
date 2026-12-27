import { useParams } from "react-router";
import { Head } from "~/components/Commons/Head";
import { Editor } from "~/components/MarkdownEditor/Editor";

const Page = () => {
  const { id } = useParams();
  if (typeof id !== "string" || typeof window === "undefined") {
    return (
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
    );
  }
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Editor id={id} />
    </>
  );
};
export default Page;
