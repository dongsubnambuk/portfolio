import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("work/:slug", "routes/work.tsx"),
  route("notes", "routes/notes.tsx"),
  route("notes/:slug", "routes/note.tsx"),
  route("profile", "routes/profile.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
