import process from "node:process";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { getContext } from "hono/context-storage";
import { format } from "sql-formatter";
import type { Hyperdrive } from "@cloudflare/workers-types/experimental";
import type { SerializeOptions } from "cookie";
import type { user } from "~/db/schema";
import type { storage } from "~/server/libs/getStorage";
import { relations } from "~/db/relations";
export type Context = {
  req: Request;
  db: NodePgDatabase<typeof relations>;
  user?: typeof user.$inferSelect;
  cookies: { [key: string]: string };
  setCookie: (
    name: string,
    value: string,
    options?: SerializeOptions,
  ) => string;
  env: { [key: string]: string };
  storageService: ReturnType<typeof storage>;
};

type Env = {
  Variables: {
    db: NodePgDatabase;
  };
  Bindings: {
    database: Hyperdrive;
  };
};

// Create a proxy that returns a Drizzle instance on SessionContext with the variable name db
export const db: NodePgDatabase<typeof relations> = new Proxy<
  NodePgDatabase<typeof relations>
>({} as never, {
  get(_target: unknown, props: keyof NodePgDatabase) {
    const context = getContext<Env>();
    if (!context.get("db")) {
      const connectionString = context.env.database.connectionString;
      if (!connectionString) {
        throw new Error("DATABASE_URL is not set");
      }
      let searchPath = "public";
      const schemaSource = process.env.DATABASE_URL || connectionString;
      try {
        searchPath =
          new URL(schemaSource).searchParams.get("schema") ?? "public";
      } catch {
        // Fallback to default "public" schema
      }
      const db = drizzle({
        connection: {
          connectionString,
          options: `--search_path=${searchPath}`,
        },
        relations,
        logger: import.meta.env.DEV
          ? {
              logQuery: (query, params) => {
                const formattedParams = params.map((value, index) => {
                  const stringValue =
                    typeof value === "string" ? `'${value}'` : String(value);
                  return `${stringValue} /*$${index + 1}*/`;
                });
                console.info(
                  `${format(query, {
                    language: "postgresql",
                    keywordCase: "upper",
                    expressionWidth: 100,
                    params: Object.fromEntries(
                      formattedParams.map((p, i) => [i + 1, p]),
                    ),
                  })};\n--`,
                );
              },
            }
          : undefined,
      });
      context.set("db", db);
    }
    return context.get("db")[props];
  },
});
