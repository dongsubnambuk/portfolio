# 서동섭 개발자 사이트

React, TypeScript, React Router로 만든 정적 사이트입니다. 주소를 빌드할 때 HTML로 만듭니다.

```bash
npm install
npm run dev        # 개발 서버
npm run typecheck
npm test           # 동작 예시 규칙
npm run build      # build/client에 결과물 생성
npm run preview    # 빌드 결과 확인 (http://localhost:4173)
node tests/browser.cjs   # preview를 켠 상태에서 브라우저 검사 (Playwright 필요)
```

- 원고: `app/data/site-data.json`
- 동작 예시의 규칙: `app/demos/state.ts`, 화면: `app/demos/*.tsx`
- 색과 여백: `app/styles.css` 위쪽의 `:root`
- 원고의 글자가 바뀌면 `python scripts/subset-font.py`로 글꼴을 다시 만듭니다.
- 배포할 폴더는 `build/client`입니다. 없는 주소에는 `404.html`을 돌려주도록 설정합니다.

첫 화면은 `app/routes/home.tsx`, 프로젝트 화면은 `app/components/work-view.tsx`입니다. 프로젝트 순서와 내세울 문제는 `app/data/menu.ts`에서 정합니다. 고치기 전과 뒤를 바꿔 보는 화면은 `app/components/visuals.tsx`, 긴 설명 창은 `app/components/reading.tsx`입니다. 강조 구절은 `app/data/points.ts`에서 고칩니다.
