import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("work", "routes/projects.tsx"),
  // 프로젝트와 그 안에서 펼친 문제를 한 화면이 맡는다.
  route("work/:slug/:view?", "routes/work.tsx"),
  route("ai", "routes/ai.tsx"),
  route("profile", "routes/profile.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
