import type { Config } from "@react-router/dev/config";
import { MENU, casesOf, legacyTryProjects } from "./app/data/menu";

export default {
  basename: (process.env.PAGES_BASE_PATH || "") + "/",
  ssr: false,
  prerender: [
    "/", "/work", "/ai", "/profile",
    ...MENU.flatMap((m) => [`/work/${m.slug}`, ...casesOf(m.slug).map((n) => `/work/${m.slug}/${n.slug}`)]),
    ...legacyTryProjects.map((slug) => `/work/${slug}/try`),
  ],
} satisfies Config;
