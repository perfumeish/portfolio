# 상현

순수 HTML, CSS, JavaScript로 만든 반응형 개인 포트폴리오입니다. 소개와 기술 목록, GitHub 공개 저장소, 문의 폼을 한 페이지에서 제공합니다.

## 실행과 개인화

1. VS Code에서 이 폴더를 열고 권장 확장 Live Server를 설치합니다. index.html에서 Open with Live Server를 선택합니다. 기본 주소는 http://localhost:5500 입니다.
2. 표시 이름은 상현입니다. 소개와 기술은 공개 저장소 및 이 사이트를 토대로 작성했습니다. 아바타는 예시입니다. js/main.js 상단 account에 GitHub 아이디를 넣습니다. 현재 연결된 계정은 perfumeish입니다.
3. 문의 폼은 Formspree에 연결되어 있습니다. 다른 계정으로 복제할 때는 index.html의 form action과 js/main.js의 formEndpoint를 본인 폼 URL로 교체하세요.

## 배포

[GitHub 저장소](https://github.com/perfumeish/portfolio) · [배포 사이트](https://perfumeish.github.io/portfolio/)

이 폴더의 index.html이 저장소 루트에 오도록 main 브랜치에 올립니다. Settings → Pages → Deploy from a branch → main → / (root) → Save를 선택합니다. 배포 후 https://계정.github.io/저장소명/ 에서 메뉴, 테마 유지, 프로젝트 필터와 문의 수신을 확인합니다.

## 설계 선택과 동작 원리

### 왜 addEventListener를 사용하는가?

HTML에 인라인 `onclick`을 쓰면 버튼의 구조와 실행할 코드가 한곳에 섞인다. 이 사이트는 `defer`로 HTML 파싱이 끝난 뒤 [main.js](js/main.js)를 실행한다. `querySelector`로 요소를 찾고 `addEventListener`로 동작을 연결해, 메뉴 동작을 바꿀 때 HTML을 일일이 수정할 필요가 없다. 같은 이벤트에 여러 리스너를 등록해도 기존 핸들러를 덮어쓰지 않는다.

**이벤트 위임**은 여러 링크가 같은 동작을 할 때 유용하다. 햄버거 버튼은 자기 메뉴만 열고 닫으므로 버튼에 직접 리스너를 붙였다. 반면 헤더의 모든 링크는 클릭 후 열린 메뉴를 닫아야 하므로 부모인 `header` 한 곳에서 처리한다.

```js
$('header').addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu()
})
```

링크 안의 로고 그림을 눌러도 클릭 이벤트가 부모로 전파된다(버블링). `closest('a')`는 클릭 지점에서 가장 가까운 링크를 찾는다. 새 링크도 이 규칙을 따르고, 테마 버튼을 눌러도 메뉴가 잘못 닫히지 않는다. 링크마다 중복 코드를 추가하지 않아 유지보수가 쉽다.

### 왜 state 객체로 상태를 중앙에서 관리하는가?

화면에는 처음 세 카드만 보이지만 사용자가 Python을 선택하면 전체 저장소에서 Python 프로젝트를 찾아야 한다. 현재 표시된 카드만 읽으면 숨겨진 프로젝트를 놓친다. 그래서 원본 목록(`state.repos`), 선택 언어(`state.language`), 펼침 여부(`state.expanded`), 요청 상태(`state.status`)를 한 객체에 모아 화면을 결정하는 기준으로 쓴다. 같은 상태에서 같은 결과를 예측할 수 있고 오류가 나면 데이터와 화면 중 어디가 잘못됐는지 구분할 수 있다.

**재렌더링 시점**은 이벤트 핸들러가 결정한다. 순수 JavaScript에서는 객체 값만 바꿔도 DOM이 자동 갱신되지 않는다. 다음 코드는 언어 버튼 클릭 시 두 상태를 먼저 바꾼 후 `renderProjects()`를 한 번 호출한다.

```js
button.addEventListener('click', () => {
  state.expanded = false
  state.language = language
  renderProjects()
})
```

1. `filter()`로 전체 목록에서 선택 언어와 일치하는 항목을 추린다. 전체 보기에서 접혀 있을 때만 세 개로 제한한다.
2. `map(card)`로 각 저장소를 `article` DOM 요소로 변환한다. 구조분해로 이름, 설명, 언어, 별 개수를 꺼내고 외부 문자열은 `textContent`로 삽입한다.
3. `list.replaceChildren(...)`으로 `#repos`의 자식만 교체한다. 선택 버튼의 `aria-pressed`와 더 보기 버튼의 표시 여부도 함께 갱신한다. 페이지를 다시 불러오거나 GitHub에 재요청할 필요가 없다.

| 갱신 계기 | 바뀌는 상태 | 화면에 반영하는 방법 |
| --- | --- | --- |
| 테마 버튼 클릭 | `state.theme` | `renderTheme()`이 루트의 `data-theme`과 버튼 상태를 변경 |
| GitHub 요청 시작과 완료 | `state.status`, `state.repos` | `renderProjects()`가 로딩 문구, 카드, 빈 목록, 재시도 안내 중 하나를 표시 |
| 필드 입력 또는 제출 | `state.errors[id]` | `validate()`가 해당 필드 옆 안내와 `aria-invalid`를 갱신 |

### 왜 모바일 우선(Mobile First)으로 설계했는가?

좁은 화면에서는 제목, 버튼, 이미지의 읽는 순서가 중요하다. 그래서 [style.css](css/style.css)의 **기본 CSS**에 한 열 배치와 햄버거 메뉴를 정의했다. 화면이 넓어지면 `min-width` 미디어 쿼리로 공간이 필요한 기능만 더한다. 데스크톱용 다단 배치를 작은 화면에서 다시 해제하는 규칙이 줄어들어 가로 넘침을 예방하고 수정할 범위도 좁아진다.

| 화면 너비 | 실제로 달라지는 구성 |
| --- | --- |
| 기본 768px 미만 | `.hero`는 한 열로 인사말 아래에 이미지를 놓는다. 메뉴는 버튼을 누르면 세로로 열린다. |
| `@media(min-width:768px)` | 인사말과 이미지를 47%와 53%로 나누고 메뉴를 가로로 노출한다. 문의 설명과 입력 폼도 나란히 놓는다. |
| `@media(min-width:1024px)` | 프로필 이미지와 소개 글을 나란히 배치하고 메뉴 간격과 섹션 여백을 넓힌다. |

**모바일 성능**을 위해 첫 레이아웃을 CSS만으로 결정한다. 화면 너비를 JavaScript로 측정한 뒤 요소를 재배치하는 추가 작업을 피한다. 미디어 쿼리만으로 CSS 다운로드 용량이 줄어들지는 않는다. 실제로는 첫 화면 이미지를 WebP로 제공하고 가변 글꼴 한 파일로 여러 굵기를 표현한다. 동작 줄이기 설정에서는 회전과 타이핑 효과를 생략한다.

### 파일과 레이아웃의 역할

- [index.html](index.html)은 문서 구조와 접근 가능한 이름을 정한다. 전체 소개와 이동 영역은 `header`로 묶고, 주요 이동 링크는 `nav`로 구분한다. 고유한 본문은 `main`, 제목이 있는 주제별 묶음은 `section`, 단독으로 읽어도 의미가 있는 저장소 카드는 `article`, 저작권과 관련 링크는 `footer`로 표시한다.
- [css/style.css](css/style.css)는 배치와 색상, 애니메이션을 담당한다. `:root`에 색상, 글꼴, 간격을 변수로 정의해 여러 요소에서 재사용한다. 다크 모드는 `[data-theme=dark]`에서 색상 변수만 교체하므로 버튼과 폼마다 별도 색을 지정할 필요가 없다.
- **Flexbox**는 로고와 메뉴처럼 한 축에서 순서와 간격을 맞추는 데 적합하다. **Grid**는 프로젝트처럼 카드 수가 바뀌어도 여러 행의 열 경계를 맞출 때 적합하다. `auto-fit`과 `minmax`로 가용 폭에 맞춰 열 수를 정한다.
- [js/main.js](js/main.js)는 이벤트, 상태, API 요청과 DOM 갱신을 담당한다. [images](images/)에는 프로필과 프로젝트 그림, [fonts](fonts/)에는 글꼴과 라이선스를 둔다.

### 테마 복원과 탐색

첫 로드에서는 `localStorage.getItem('theme')`으로 이전 선택을 읽는다. 저장값이 없으면 `prefers-color-scheme`을 따르고 시스템 설정 변화에도 반응한다. 버튼을 누르면 선택을 `localStorage.setItem`으로 저장하고 즉시 화면에 적용한다. 새로고침 뒤에도 직접 고른 테마가 시스템 설정보다 우선한다.

햄버거 버튼은 `classList.toggle('active')`와 `aria-expanded`를 함께 바꾼다. 링크를 누르면 메뉴가 닫히고 해당 섹션으로 부드럽게 이동한다. Escape로 닫으면 버튼으로 초점이 돌아온다. 스크롤 60px부터 헤더 배경이 바뀌고 300px부터 맨 위로 버튼이 나타난다. 클릭하면 `window.scrollTo(0, 0)`을 호출한다. `IntersectionObserver`의 임계값은 0.2로, 대상의 20% 이상이 보일 때 한 번만 등장 효과를 실행한다.

### GitHub 비동기 요청과 오류 복구

`loadProjects()`는 먼저 로딩 상태를 그린 뒤 `try` 안에서 `await fetch`로 최근 수정한 공개 저장소를 최대 100개 요청한다. HTTP 403도 응답 자체는 도착하므로 `response.ok`가 거짓이면 직접 예외를 던진다.

| 조건 | 처리 결과와 가능한 행동 |
| --- | --- |
| 요청 중 | `loading`으로 바꾸고 이전 필터와 재시도 버튼을 지워 중복 요청을 줄인다. |
| 성공, 데이터 있음 | JSON을 읽어 `repos`에 저장하고 `success`로 전환한다. 언어별 필터와 카드가 나타나며 저장소를 열 수 있다. |
| 성공, 빈 배열 | `success`이지만 `repos.length`가 0이면 “표시할 프로젝트가 없습니다”를 표시한다. |
| HTTP 오류, 네트워크 단절, 12초 초과, JSON 해석 실패 | `catch`에서 `error`로 바꾸고 다시 시도 버튼을 표시한다. 버튼을 누르면 `loadProjects()`를 다시 실행한다. 비인증 요청은 보통 IP당 시간당 60회로 제한되므로 한도 초과라면 초기화 후 재시도한다. |

### 문의 폼의 검증 순서

1. `input` 때는 편집 중인 필드만 검사한다. 이름, 이메일, 메시지 모두 `trim()`으로 공백을 제거한 결과가 비어 있으면 필수값 오류를 먼저 보여준다.
2. 이메일에 값이 있으면 브라우저의 `typeMismatch`와 정규식으로 주소 형식을 확인한다. 올바르게 고치면 필드 옆 오류가 즉시 사라진다.
3. `submit` 때는 `preventDefault()`로 기본 이동을 막고 모든 필드를 다시 검사한다. 오류가 있으면 첫 오류 필드로 포커스를 옮기고 전송을 중단한다.
4. 검증을 통과하면 Formspree에 POST 요청을 보낸다. 전송 중에는 버튼을 비활성화하고 성공하면 입력값을 지운다. 실패하면 내용을 유지해 다시 시도할 수 있다.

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
