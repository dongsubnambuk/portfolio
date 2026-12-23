import type { Config } from "@react-router/dev/config";
import site from "./app/data/site-data.json" with { type: "json" };

export default {
  ssr: false,
  prerender: [
    "/",
    "/notes",
    "/profile",
    ...site.projects.map((p) => `/work/${p.slug}`),
    ...site.notes.map((n) => `/notes/${n.slug}`),
  ],
} satisfies Config;
