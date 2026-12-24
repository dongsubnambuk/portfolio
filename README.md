# 서동섭 개발자 사이트

React, TypeScript, React Router로 만든 정적 사이트입니다. 주소를 빌드할 때 HTML로 만듭니다.

```bash
npm install
npm run dev        # 개발 서버
npm run typecheck
npm test           # 프로젝트 원고와 연결 확인
npm run build      # build/client에 결과물 생성
npm run preview    # 빌드 결과 확인 (http://localhost:4173)
node tests/browser.cjs   # preview를 켠 상태에서 브라우저 검사 (Playwright 필요)
```

- 원고: `app/data/site-data.json`
- 공통 색상과 여백은 `app/styles.css`, 헤더와 프로젝트 목록은 `app/studio.css`, 홈은 `app/routes/atlas.css`에서 관리합니다.
- 프로젝트별 표지는 `public/art/{slug}.webp`에서 불러옵니다. 서비스 캡처는 `public/media`에 따로 보관합니다.
- 영문 이름에는 `@fontsource-variable/manrope`를 사용합니다. 홈의 질문은 `app/data/atlas.ts`, 이름의 윤곽선은 `app/data/letters.ts`, 3D 표현은 `app/components/lettering.ts`에서 관리합니다.
- 원고의 글자가 바뀌면 `python scripts/subset-font.py`로 글꼴을 다시 만듭니다.
- 배포할 폴더는 `build/client`입니다. 없는 주소에는 `404.html`을 돌려주도록 설정합니다.

첫 화면은 `/`, 전체 프로젝트는 `/work`, 개별 프로젝트는 `/work/:slug`, 이력은 `/profile`에서 봅니다. 프로젝트 분류와 순서는 `app/data/menu.ts`에서 정합니다. 역할, 기여 범위와 사례는 `app/data/site-data.json`에 있습니다.

홈에서 스크롤하거나 서동섭 이름의 자음과 모음을 누르면 해당 프로젝트의 개발 사례를 읽을 수 있습니다. 하단의 프로젝트 이름으로도 이동할 수 있습니다. 선택한 작업의 주소는 `/?project=dallimo`와 같은 형태입니다. 홈에서만 Three.js와 GSAP을 동적으로 불러옵니다. 동작 줄이기를 설정하면 기본적으로 3D 글자를 끄고, WebGL 2를 사용할 수 없어도 프로젝트 선택과 상세 페이지 이동이 가능합니다.

검색은 `Ctrl+K` 또는 `⌘K`로 열 수 있습니다. 예시 주소 `/work?group=team&view=list`는 팀 프로젝트만 목록으로 보여 줍니다. `app/components/project-preview.tsx`의 세 가지 예시는 브라우저 메모리에서 실행하며 실제 앱이나 서버로 데이터를 보내지 않습니다.

회사 프로젝트에는 공개 제품 링크와 요약 원고를 사용합니다. 내부 화면 원본과 운영 정보는 `public` 및 클라이언트에서 읽는 데이터에 넣지 않습니다.
