import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  // 프로젝트와 그 안에서 보는 것(푼 문제, 직접 써 보기, 앱 화면)을 한 화면이 맡는다.
  route("work/:slug/:view?", "routes/work.tsx"),
  route("ai", "routes/ai.tsx"),
  route("profile", "routes/profile.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
