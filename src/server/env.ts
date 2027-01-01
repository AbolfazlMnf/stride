import "server-only";
import { z } from "zod";

const envSchemas = {
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  AUTH_SECRET: z.string().min(32),
  BLOB_READ_WRITE_TOKEN: z.string().min(1),
};

export function requireServerEnv(name: keyof typeof envSchemas) {
  const result = envSchemas[name].safeParse(process.env[name]);

  if (!result.success) {
    throw new Error(`Missing or invalid server environment variable: ${name}`);
  }

  return result.data;
}
