import { courseRule, projects } from "./atlas";
import { notesOf } from "./site";

const normalize = (s: string) => s.toLowerCase().replace(/\s/g, "");

type Target = { href: string; title: string; lines: string[] };

const entries = projects.map(p => {
  const base = "/work/" + p.slug;
  const targets: Target[] = [];
  if ("chapters" in p) {
    for (const c of p.chapters) {
      targets.push({
        href: base + "#" + c.id,
        title: c.topic,
        lines: [c.label, c.headline, c.context, ...c.steps.flat(), ...(c.comparison ?? []).flat(), c.outcome ?? ""],
      });
    }
  } else {
    const s = p.story;
    if (p.slug === "dallimo") targets.push({ href: base + "#course", title: "코스 인증", lines: [courseRule] });
    targets.push({
      href: base + "#cases", title: s.topic,
      lines: [s.headline, s.problem, s.cause, s.strategy, ...s.steps.flat(), ...(s.comparison ?? []).flat(), ...s.results, s.evidence ?? ""],
    });
    // 별도 주소에 본문이 있는 사례는 해당 글로 직접 연결한다.
    for (const n of notesOf(p.slug)) {
      if (!("summary" in n) && n.slug !== s.note)
        targets.push({ href: base + "/" + n.slug, title: n.topic, lines: [n.title] });
    }
  }
  return { p, base, targets };
});

export function searchProjects(query: string) {
  const term = normalize(query);
  const matches = (s: string) => normalize(s).includes(term);
  return entries.flatMap(({ p, base, targets }) => {
    const result = { href: base, title: p.name, topic: "", description: p.description };
    if (!term || matches(p.name)) return [result];
    // 본문에서 우연히 언급된 사례보다 제목이나 목차가 일치하는 사례를 먼저 보여 준다.
    const direct = targets.find(t => matches(t.title) || matches(t.lines[0]));
    for (const target of direct ? [direct] : targets) {
      const line = target.lines.find(matches);
      if (line || matches(target.title)) {
        const copy = line && line.length > 12 ? line : target.lines.find(l => l.length > 12) ?? target.lines[0];
        const topic = line && !matches(copy) && !matches(target.title) ? target.title + " · " + line : target.title;
        const sentence = copy.split(/(?<=\.)\s+/).find(matches) ?? copy;
        return [{ ...result, href: target.href, topic, description: sentence }];
      }
    }
    const detail = [p.period, p.team, p.scope, p.service, p.description, ...p.tools, p.groupTitle, p.context]
      .find((s): s is string => !!s && matches(s));
    return detail ? [{ ...result, description: detail.length < 14 ? detail + " · " + p.description : detail }] : [];
  });
}
