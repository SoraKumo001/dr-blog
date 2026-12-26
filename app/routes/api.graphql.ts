import { parseCookie, stringifySetCookie, type SerializeOptions } from "cookie";
import {
  Kind,
  type DefinitionNode,
  type FieldNode,
  type OperationDefinitionNode,
  type SelectionNode,
} from "graphql";
import { createYoga, type Plugin } from "graphql-yoga";
import { type Context, db } from "../server/db";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { getUserFromToken } from "~/libs/getUserFromToken";
import { schema } from "~/server/graphql/schema";
import { storage } from "~/server/libs/getStorage";
import { purgeCacheForMutations } from "~/server/libs/purgeCache";

type YogaServerContext = {
  request: Request;
  env: { [key: string]: string };
  responseCookies: string[];
  waitUntil?: (promise: Promise<unknown> | void) => void;
};

const cachePurgePlugin: Plugin<YogaServerContext> = {
  onExecute({ args }) {
    const operation = args.document.definitions.find(
      (def: DefinitionNode): def is OperationDefinitionNode =>
        def.kind === Kind.OPERATION_DEFINITION &&
        (!args.operationName || def.name?.value === args.operationName),
    );
    if (!operation || operation.operation !== "mutation") {
      return;
    }

    const mutationNames = operation.selectionSet.selections
      .filter((sel: SelectionNode): sel is FieldNode => sel.kind === Kind.FIELD)
      .map((sel: FieldNode) => sel.name.value);
    const variables = args.variableValues as Record<string, unknown> | null;
    const { request, waitUntil } = args.contextValue as unknown as YogaServerContext;

    return {
      onExecuteDone({ result }) {
        if ("errors" in result && result.errors?.length) {
          return;
        }
        purgeCacheForMutations({
          origin: new URL(request.url).origin,
          mutationNames,
          variables,
          waitUntil,
        });
      },
    };
  },
};

const yoga = createYoga<YogaServerContext, Context>({
  schema,
  fetchAPI: { Response },
  plugins: [cachePurgePlugin],
  context: async ({ request: req, env, responseCookies }) => {
    const cookies = parseCookie(req.headers.get("Cookie") || "");
    const token = cookies["auth-token"];
    const user = await getUserFromToken({ token, secret: env.SECRET_KEY });
    const setCookie = (
      name: string,
      value: string,
      options?: SerializeOptions,
    ) => {
      const result = stringifySetCookie({ name, value, ...options });
      responseCookies.push(result);
      return result;
    };

    let storageInstance: ReturnType<typeof storage> | undefined;
    const storageService = new Proxy({} as ReturnType<typeof storage>, {
      get(_target, prop, receiver) {
        if (!storageInstance) {
          storageInstance = storage({
            projectId: env.GOOGLE_PROJECT_ID ?? "",
            clientEmail: env.GOOGLE_CLIENT_EMAIL ?? "",
            privateKey: env.GOOGLE_PRIVATE_KEY ?? "",
          });
        }
        return Reflect.get(storageInstance, prop, receiver);
      },
    });

    return {
      req,
      env,
      db: db,
      user,
      cookies,
      setCookie,
      storageService,
    } as never;
  },
});

export async function action({ request, context }: ActionFunctionArgs) {
  const { cloudflare } = context as unknown as {
    cloudflare: {
      env: { [key: string]: string };
      ctx?: { waitUntil: (promise: Promise<unknown>) => void };
    };
  };
  const env = cloudflare.env;
  const waitUntil = cloudflare.ctx
    ? (promise: Promise<unknown> | void) => {
        if (promise) cloudflare.ctx!.waitUntil(promise);
      }
    : undefined;
  const responseCookies: string[] = [];
  try {
    const response = await yoga.handleRequest(request, {
      request,
      env,
      responseCookies,
      waitUntil,
    });
    for (const cookie of responseCookies) {
      response.headers.append("set-cookie", cookie);
    }
    return new Response(response.body, response);
  } catch (e) {
    return new Response(String(e), { status: 500 });
  }
}

export async function loader({ request, context }: LoaderFunctionArgs) {
  const { cloudflare } = context as unknown as {
    cloudflare: {
      env: { [key: string]: string };
      ctx?: { waitUntil: (promise: Promise<unknown>) => void };
    };
  };
  const env = cloudflare.env;
  const waitUntil = cloudflare.ctx
    ? (promise: Promise<unknown> | void) => {
        if (promise) cloudflare.ctx!.waitUntil(promise);
      }
    : undefined;
  const responseCookies: string[] = [];
  const response = await yoga.handleRequest(request, {
    request,
    env,
    responseCookies,
    waitUntil,
  });
  for (const cookie of responseCookies) {
    response.headers.append("set-cookie", cookie);
  }
  return new Response(response.body, response);
}
