import { Link, useLocation } from "react-router";
import { ArrowUpRight } from "lucide-react";
import type { MENU } from "../data/menu";

export type Entry = typeof MENU[number];

const highlights: Record<string, string> = {
  farmtalk: "Android와 iOS 앱을 혼자 개발해 출시하고, 웹과 서버에서는 장비 제어와 경보 발송을 맡았습니다.",
  diary: "프론트엔드 설계를 주도하고 팜톡톡 로그인부터 음성으로 일지를 작성하는 과정까지 연결했습니다.",
  dallimo: "완주 기록 10만 건으로 테스트해 내 순위 조회 시간(p95)을 4.18초에서 0.34초로 줄였습니다.",
};

export function ProjectCard({ project: p, home = false }: { project: Entry; home?: boolean }) {
  const { search } = useLocation();
  const Title = home ? "h4" : "h3";
  return (
    <Link className={home ? "feature-link" : "project-card"} to={"/work/" + p.slug}
      id={home ? undefined : p.slug} state={{ from: home ? "/" : "/work" + search }} viewTransition>
      <div className="cover">
        <img style={{ viewTransitionName:"cover-" + p.slug }} src={import.meta.env.BASE_URL + "art/" + p.slug + ".webp"} alt="" width="887" height="437" loading="lazy" draggable={false} />
      </div>
      <div className="card-name">
        <Title style={{viewTransitionName:"project-" + p.slug}}>{p.name}</Title>
        <ArrowUpRight size={21} aria-hidden />
      </div>
      <p className="project-description">{p.description}</p>
      <p className="card-story">{home ? highlights[p.slug] : p.scope}</p>
    </Link>
  );
}
