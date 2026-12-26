import { SignJWT } from "jose";
import { getUser } from "../../libs/getUser";
import { getUserInfo } from "../../libs/getUserInfo";
import { builder } from "../builder";

export const signIn = builder.mutationField("signIn", (t) =>
  t.drizzleField({
    args: { token: t.arg({ type: "String" }) },
    type: "user",
    nullable: true,
    resolve: async (_query, _root, { token }, { setCookie, env, db }) => {
      const userInfo =
        typeof token === "string"
          ? await getUserInfo(env.NEXT_PUBLIC_projectId, token)
          : undefined;
      if (!userInfo) {
        setCookie("auth-token", "", {
          httpOnly: true,
          secure: env.NODE_ENV !== "development",
          sameSite: "strict",
          path: "/",
          maxAge: 0,
          domain: undefined,
        });
        return null;
      }
      const user = await getUser(db, userInfo.name, userInfo.email);
      if (user) {
        const secret = env.SECRET_KEY;
        if (!secret) throw new Error("SECRET_KEY is not defined");
        const token = await new SignJWT({ payload: { user: user } })
          .setProtectedHeader({ alg: "HS256" })
          .setExpirationTime("7d")
          .sign(new TextEncoder().encode(secret));
        setCookie("auth-token", token, {
          httpOnly: true,
          secure: env.NODE_ENV !== "development",
          maxAge: 60 * 60 * 24 * 7,
          sameSite: "strict",
          path: "/",
          domain: undefined,
        });
      }
      return user;
    },
  })
);
