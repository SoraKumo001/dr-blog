import { Head } from "~/components/Commons/Head";
import { SiteSetting } from "~/components/Settings/SiteSetting";

const Page = () => {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <SiteSetting />
    </>
  );
};
export default Page;
