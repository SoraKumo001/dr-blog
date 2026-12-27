import type { FC } from "react";
import { Head } from "~/components/Commons/Head";
import { serializeJsonLd } from "~/libs/seo";

interface Props {
  data: Record<string, unknown>;
}

export const JsonLd: FC<Props> = ({ data }) => {
  return (
    <Head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
      />
    </Head>
  );
};
