import { spawnSync } from "node:child_process";

const required = ["DATABASE_URL", "DIRECT_URL", "AUTH_SECRET", "BLOB_READ_WRITE_TOKEN"];
if (process.env.VERCEL_ENV === "production") required.push("SITE_URL");
for (const name of required) {
  if (!process.env[name]) throw new Error(`Missing deployment environment variable: ${name}`);
}
if (process.env.AUTH_SECRET.length < 32) throw new Error("AUTH_SECRET must have at least 32 characters.");
for (const name of ["DATABASE_URL", "DIRECT_URL"]) {
  const url = new URL(process.env[name]);
  if (!["postgres:", "postgresql:"].includes(url.protocol)) throw new Error(`Invalid ${name}`);
}
if (process.env.VERCEL_ENV === "production" && new URL(process.env.SITE_URL).protocol !== "https:") {
  throw new Error("Production SITE_URL must use HTTPS.");
}
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
for (const script of ["db:deploy", "build"]) {
  const result = spawnSync(npm, ["run", script], { stdio: "inherit", shell: process.platform === "win32" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
