import { Head } from "~/components/Commons/Head";
import { Backup } from "~/components/Settings/Backup";

const Page = () => {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Backup />
    </>
  );
};
export default Page;
