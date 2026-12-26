import { builder } from "../builder";
import { BucketObjectType } from "./BucketObject";

export const bucketQuery = builder.queryField("bucket", (t) =>
  t.field({
    type: BucketObjectType,
    resolve: async (_parent, _input, { user, storageService }) => {
      if (!user) throw new Error("Unauthorized");
      return storageService.infoBucket({});
    },
  })
);
