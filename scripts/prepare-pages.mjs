import { copyFileSync, cpSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = "build/client";
const base = process.env.PAGES_BASE_PATH;

if (base) {
  if (!/^\/[\w.-]+$/.test(base) || base === "/." || base === "/..") {
    throw new Error("Expected the GitHub Pages project path, e.g. /portfolio");
  }
  // React Router puts prerendered HTML under the basename. Pages already
  // mounts the artifact there, with the SPA fallback at the artifact root.
  const pages = join(root, base.slice(1));
  const entries = readdirSync(pages);
  if (!entries.includes("index.html")) throw new Error("Missing prerendered home page");
  renameSync(join(root, "index.html"), join(root, "__spa-fallback.html"));
  for (const entry of entries) {
    cpSync(join(pages, entry), join(root, entry), { recursive: true, force: false, errorOnExist: true });
  }
  rmSync(pages, { recursive: true, maxRetries: 3 });
}

copyFileSync(join(root, "__spa-fallback.html"), join(root, "404.html"));
