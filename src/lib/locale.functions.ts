import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";

import { detectLang, isLang, LANG_COOKIE } from "./messages";

/** The visitor's saved language, else the first supported one their device asks for. */
export const getLocale = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-cache");
  const saved = getCookie(LANG_COOKIE);
  if (isLang(saved)) return { lang: saved };
  const header = getRequestHeader("accept-language") ?? "";
  return { lang: detectLang(header.split(",").map((part) => part.split(";")[0] ?? "")) };
});
