# 상현

순수 HTML, CSS, JavaScript로 만든 반응형 개인 포트폴리오입니다. 소개와 기술 목록, GitHub 공개 저장소, 문의 폼을 한 페이지에서 제공합니다.

## 실행과 개인화

1. VS Code에서 이 폴더를 열고 권장 확장 Live Server를 설치합니다. index.html에서 Open with Live Server를 선택합니다. 기본 주소는 http://localhost:5500 입니다.
2. 표시 이름은 상현입니다. 소개와 기술은 공개 저장소 및 이 사이트를 토대로 작성했습니다. 아바타는 예시입니다. js/main.js 상단 account에 GitHub 아이디를 넣습니다. 현재 연결된 계정은 perfumeish입니다.
3. 문의 폼은 Formspree에 연결되어 있습니다. 다른 계정으로 복제할 때는 index.html의 form action과 js/main.js의 formEndpoint를 본인 폼 URL로 교체하세요.

## 배포

[GitHub 저장소](https://github.com/perfumeish/portfolio) · [배포 사이트](https://perfumeish.github.io/portfolio/)

이 폴더의 index.html이 저장소 루트에 오도록 main 브랜치에 올립니다. Settings → Pages → Deploy from a branch → main → / (root) → Save를 선택합니다. 배포 후 https://계정.github.io/저장소명/ 에서 메뉴, 테마 유지, 프로젝트 필터와 문의 수신을 확인합니다.

## 동작 원리

- header와 nav는 이동, main의 section은 주제, article은 독립된 저장소, footer는 저작권과 링크를 담당합니다. 메뉴는 한 줄 정렬에 적합한 Flexbox, 카드는 행과 열을 함께 구성하는 Grid를 사용합니다. 모바일 기준으로 시작해 768px, 1024px에서 배치를 조정합니다.
- querySelector로 버튼을 찾고 addEventListener로 클릭을 연결합니다. 시스템 테마에서 시작해 사용자가 선택하면 state.theme을 바꾸고 data-theme과 localStorage에 반영합니다.
- 스크롤 60px부터 헤더 배경을 바꾸고 300px부터 위로 가기 버튼을 표시합니다. IntersectionObserver의 threshold는 0.2입니다. 동작 줄이기를 켜면 타이핑과 이동 애니메이션을 생략합니다.
- fetch와 await로 최근 수정한 공개 저장소 최대 100개를 요청합니다. 로딩, 성공, 빈 목록, 실패를 구분합니다. 403 등 실패 시 다시 시도할 수 있습니다. 비인증 요청은 일반적으로 IP당 시간당 60회로 제한됩니다.
- 언어 버튼 클릭으로 state.language를 바꿉니다. filter로 일치하는 저장소를 고르고 map으로 카드로 변환합니다. 구조분해로 필요한 속성만 꺼내고 외부 문자열은 textContent로 삽입합니다.
- input과 submit 이벤트에서 공백과 이메일 형식을 검사해 state.errors와 필드별 안내를 갱신합니다. 기본 제출을 막고 Formspree가 성공을 응답하면 폼을 초기화합니다.

## 화면

![데스크톱](screenshots/desktop.png)
![주요 프로젝트](screenshots/projects.png)
![모바일](screenshots/mobile.png)
![다크 모드](screenshots/dark.png)

## 확인 방법

- 처음에는 Mini NPU, 영화 퀴즈, Docker 워크스테이션을 우선 정렬해 세 개를 노출합니다. 더 보기로 나머지 저장소를 확인할 수 있습니다. 언어를 고르면 처음 세 개에 관계없이 해당 언어의 모든 결과를 표시합니다.
- 모바일 메뉴를 열고 Escape를 누르면 메뉴가 닫히고 버튼에 초점이 돌아옵니다. 첫 Tab 키로 본문 바로가기를 선택할 수 있습니다.
- 개발자 도구에서 api.github.com 요청을 차단한 뒤 새로고침하면 재시도 버튼이 나타납니다. 차단을 해제한 후 다시 시도를 누릅니다.
- 공백과 잘못된 이메일을 각각 입력해 오류를 확인합니다. 유효한 입력을 제출하면 Formspree로 전송됩니다.

폰트는 Pretendard Variable을 사용했습니다. SIL Open Font License 전문은 fonts/LICENSE.txt에 포함되어 있습니다.
