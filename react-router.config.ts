import type { Config } from "@react-router/dev/config";
import { MENU, viewsOf } from "./app/data/menu";

export default {
  ssr: false,
  prerender: ["/", "/ai", "/profile", ...MENU.flatMap((m) => [`/work/${m.slug}`, ...viewsOf(m.slug).map((v) => `/work/${m.slug}/${v.id}`)])],
} satisfies Config;
