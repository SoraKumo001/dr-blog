import { Head } from "~/components/Commons/Head";
import { CategorySetting } from "~/components/Settings/CategorySetting";

const Page = () => {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <CategorySetting />
    </>
  );
};
export default Page;
