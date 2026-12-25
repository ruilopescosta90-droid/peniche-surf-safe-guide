import { MESSAGES, type Lang, type Messages } from "./messages";
import { SITE } from "./site";

export type PageKey = keyof Messages["meta"];

/** The language the root route found for this visitor, read from the matched routes. */
export function langOf(matches: readonly { routeId: string; loaderData?: unknown }[]): Lang {
  const root = matches.find((m) => m.routeId === "__root__")?.loaderData as
    { lang?: Lang } | undefined;
  return root?.lang ?? "pt";
}

/** Title, description and share-card tags of a page, in the visitor's language. */
export function pageMeta(page: PageKey, lang: Lang) {
  const { title, description } = MESSAGES[lang].meta[page];
  return [
    { title: `${title} | ${SITE.name}` },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
