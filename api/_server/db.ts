import { neon } from "@neondatabase/serverless";

let _sql: ReturnType<typeof neon> | null = null;

export function sql(strings: TemplateStringsArray, ...values: any[]) {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      return Promise.reject(new Error(
        "DATABASE_URL is not set. Available env keys: " +
        Object.keys(process.env).filter(k => k.startsWith("DA") || k.startsWith("NE") || k.startsWith("PG")).join(", ")
      ));
    }
    _sql = neon(url);
  }
  return _sql(strings, ...values);
}
