import { randomUUID } from "node:crypto";
const sensitive =
  /password|secret|token|cookie|authorization|content|evidence|hash/i;
type Fields = Record<string, unknown>;
function safe(fields: Fields = {}) {
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([key]) => !sensitive.test(key))
      .map(([key, value]) => [
        key,
        value instanceof Error ? value.name : value,
      ]),
  );
}
function write(
  level: "debug" | "info" | "warn" | "error",
  message: string,
  fields?: Fields,
) {
  if (level === "debug" && process.env.NODE_ENV === "production") return;
  const entry = {
    level,
    message,
    ...safe(fields),
    timestamp: new Date().toISOString(),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}
export const logger = {
  debug: (message: string, fields?: Fields) => write("debug", message, fields),
  info: (message: string, fields?: Fields) => write("info", message, fields),
  warn: (message: string, fields?: Fields) => write("warn", message, fields),
  error: (message: string, fields?: Fields) => write("error", message, fields),
};
export const requestId = (request?: Request) =>
  request?.headers.get("x-request-id")?.slice(0, 100) ?? randomUUID();
