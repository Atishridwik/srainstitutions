export function schoolIndexing(school: "international" | "littlebuds") {
  if (process.env.VERCEL && process.env.VERCEL_ENV !== "production") return false;
  const setting = school === "international" ? process.env.INDEXING_INTERNATIONAL : process.env.INDEXING_LITTLEBUDS;
  return (setting ?? process.env.INDEXING_ENABLED) === "true";
}
