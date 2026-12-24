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
- 홈의 사례와 판단은 `app/data/atlas.ts`에, 각 사례를 표현한 선 그림은 `app/components/case-mark.tsx`에 있습니다. `app/components/code-mark.tsx`에서 브라우저 환경에 맞춰 `app/components/code-model.ts`의 Three.js 장면을 불러오거나 정지 이미지 `public/art/code-mark.webp`를 표시합니다.
- 원고의 글자가 바뀌면 `python scripts/subset-font.py`로 글꼴을 다시 만듭니다.
- 배포할 폴더는 `build/client`입니다. 없는 주소에는 `404.html`을 돌려주도록 설정합니다.

## GitHub Pages

저장소의 Settings → Pages → Source에서 GitHub Actions를 선택합니다. `main`에 푸시하면 타입 검사와 테스트를 거쳐 `build/client`를 배포합니다. 워크플로는 GitHub Pages에서 기본 경로를 받아 프로젝트 주소(`/portfolio/`)와 개인 도메인(`/`)에 맞춰 빌드합니다. 도메인을 바꾼 뒤에는 Actions → Deploy portfolio to GitHub Pages → Run workflow에서 `main`을 다시 실행하세요.

## 화면 구성

첫 화면은 `/`, 전체 프로젝트는 `/work`, 개별 프로젝트는 `/work/:slug`, 이력은 `/profile`에서 봅니다. 프로젝트 분류와 순서는 `app/data/menu.ts`에서 정합니다. 역할, 기여 범위와 사례는 `app/data/site-data.json`에 있습니다.

홈에 직접 들어오거나 새로고침하면 맨 위에서 오프닝이 재생됩니다. 휠, 터치, 클릭이나 키 입력으로 건너뛸 수 있습니다. 뒤로 가기, 앞으로 가기, 앵커와 사례 공유 주소에서는 생략하고 원래 위치를 유지합니다.

홈은 브라우저 기본 스크롤을 사용합니다. 이동 중에는 3D 렌더링을 쉬고 CSS 스크롤 타임라인으로 제목과 코드 심벌을 움직입니다. 동작 줄이기를 켜면 오프닝, 입체 장면과 스크롤 효과는 실행되지 않습니다. 사례를 펼쳐 구현 과정을 읽거나 프로젝트 이름을 눌러 상세 화면으로 이동할 수 있습니다. 예전 공유 주소 `/?project=dallimo`로 들어오면 해당 사례를 펼칩니다.

검색은 `Ctrl+K` 또는 `⌘K`로 열 수 있습니다. 예시 주소 `/work?group=team&view=list`는 팀 프로젝트만 목록으로 보여 줍니다. `app/components/project-preview.tsx`의 세 가지 예시는 브라우저 메모리에서 실행하며 실제 앱이나 서버로 데이터를 보내지 않습니다.

회사 프로젝트에는 공개 제품 링크와 요약 원고를 사용합니다. 내부 화면 원본과 운영 정보는 `public` 및 클라이언트에서 읽는 데이터에 넣지 않습니다.
