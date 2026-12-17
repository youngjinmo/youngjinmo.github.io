# Resume Framework

[English](README_EN.md)

JSON 설정 파일 기반으로 이력서를 정적 사이트로 만듭니다. 테마를 쉽게 변경할 수 있습니다.

![](https://private-user-images.githubusercontent.com/33862991/746132076-b4d3862e-07f8-47aa-8bff-51235d8ca288.png?jwt=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJnaXRodWIuY29tIiwiYXVkIjoicmF3LmdpdGh1YnVzZXJjb250ZW50LmNvbSIsImtleSI6ImtleTUiLCJleHAiOjE3OTc0OTEyOTMsIm5iZiI6MTc5NzQ5MDk5MywicGF0aCI6Ii8zMzg2Mjk5MS83NDYxMzIwNzYtYjRkMzg2MmUtMDdmOC00N2FhLThiZmYtNTEyMzVkOGNhMjg4LnBuZz9YLUFtei1BbGdvcml0aG09QVdTNC1ITUFDLVNIQTI1NiZYLUFtei1DcmVkZW50aWFsPUFLSUFWQ09EWUxTQTUzUFFLNFpBJTJGMjAyNjEyMTclMkZ1cy1lYXN0LTElMkZzMyUyRmF3czRfcmVxdWVzdCZYLUFtei1EYXRlPTIwMjYxMjE3VDA3MDMxM1omWC1BbXotRXhwaXJlcz0zMDAmWC1BbXotU2lnbmF0dXJlPWQ0ZmRmNzkxMDM3MTBjMzczOTE1MTlhMDI3NTZlMDgzM2UwMDhkNzM1NzdjN2U1ODYyZjJjYTk5OTk5ZTZjY2MmWC1BbXotU2lnbmVkSGVhZGVycz1ob3N0JnJlc3BvbnNlLWNvbnRlbnQtdHlwZT1pbWFnZSUyRnBuZyJ9.dDE7x9l2AqxLneGwsFttZ0OPRRyUfZDeiwQ1lZOvKqE)

## 시작하기

Node.js 22 이상과 npm이 필요합니다.

```sh
npm install
# resume.json을 내 정보로 수정
npm run build
```

브라우저에서 루트의 `index.html`을 열어 결과를 확인하세요. 루트의 `styles.css`와 사진이 있는 경우 `dist/assets/`도 함께 필요합니다. `dist/`에는 `index.html`, `styles.css`와 설정한 사진이 생성됩니다. 배포할 때는 `dist/` 폴더 전체를 GitHub Pages, Netlify 등 정적 호스팅에 올리세요. 빌드가 성공하면 기존 `dist/` 폴더는 새 결과로 교체되므로 별도 파일을 보관하지 마세요.

다른 설정 파일을 사용하거나 도움말을 보려면 다음 명령을 실행하세요. 출력 파일은 현재 작업 디렉터리의 `index.html`, `styles.css`와 `dist/`에 생성됩니다.

```sh
npm run build -- --config ./my-resume.json
npm run build -- --help
```

## 설정

`theme`, `profile.name`, `profile.headline`은 필수입니다. `locale`은 `ko`(기본값) 또는 `en`이며 섹션 제목과 상태 문구에 적용됩니다. 직접 입력한 본문은 자동 번역되지 않습니다.

```json
{
  "theme": "minimal",
  "locale": "ko",
  "profile": {
    "name": "홍길동",
    "headline": "Backend Engineer"
  },
  "summary": "안정적인 서비스를 만드는 개발자입니다.",
  "speech": [
    { "title": "서비스 운영 경험", "date": "2024" }
  ]
}
```

선택 사항인 `meta.title`과 `meta.description`으로 페이지 메타데이터를 설정할 수 있습니다. `profile`에는 `email`, `location`, `image`, `photo`, `links`를 추가할 수 있습니다. 링크는 `{ "label": "GitHub", "url": "https://github.com/example" }` 형태이며 URL은 HTTP, HTTPS 또는 `mailto:`를 지원합니다.

`profile.links`와 `projects[].links`에서 `label`이 GitHub, LinkedIn, YouTube, Pinterest, Instagram, X, Medium, Hashnode 중 하나면 모든 테마에서 링크 왼쪽에 로고가 표시됩니다. 로고를 찾을 때는 대소문자를 구분하지 않으며, 링크에는 입력한 표기를 그대로 사용합니다.

이력서 섹션은 JSON에 작성한 순서대로 표시되며, 생략하거나 비워 둔 섹션은 표시되지 않습니다.

| 필드 | 내용 | 배열 항목의 필수 필드 |
| --- | --- | --- |
| `summary` | 소개 문자열 | — |
| `experience` | 경력 | `company`, `role`, `startDate` |
| `projects` | 프로젝트 | `name` |
| `skills` | 기술 그룹 | `category`, `items` (문자열 배열) |
| `education` | 학력 | `institution` |
| `certifications` | 자격증 | `name` |
| `awards` | 수상 | `name` |
| `languages` | 언어 | `name` |
| `openSource` | 오픈소스 활동 | `name` |
| `publications` | 출판물 | `title` |
| `speech` | 발표 | `title` |

날짜는 `2024-05`처럼 `YYYY-MM` 형식으로 입력합니다. `speech.date`는 `2024`처럼 연도만 입력할 수도 있습니다. 경력의 `endDate`를 생략하면 현재 재직 중으로 표시됩니다. JSON에는 `//` 한 줄 주석을 사용할 수 있습니다. 구문이나 필드 오류가 있으면 빌드 시 파일명과 줄 번호가 표시됩니다.

[resume.json](resume.json)은 설정 예제이고, 전체 필드 정의는 [src/types.ts](src/types.ts)에서 확인할 수 있습니다. 예제의 `talks`는 지원되지 않으므로 발표를 표시하려면 해당 키를 `speech`로 바꾸세요.

### Google Analytics

페이지 조회를 측정하려면 `resume.json` 최상위의 `google_analytics`에 GA4 웹 데이터 스트림의 측정 ID(`G-`로 시작)를 입력하고 `npm run build`를 실행하세요. 빌드는 `dist/index.html`의 `<head>`에만 Google 태그를 추가합니다. 이 설정으로 이력서 섹션이나 별도 파일이 생성되지는 않습니다. 값을 비워 두거나 생략하면 태그가 추가되지 않습니다.

### 프로필 사진

외부 사진을 사용하려면 `profile`에 다음처럼 `image`를 추가하세요. `url`에 실제 HTTP 또는 HTTPS 이미지 주소를 입력하고, `visibility`를 `"y"`로 설정하면 모든 테마에서 사진이 표시됩니다.

```json
"image": {
  "url": "https://example.com/profile.jpg",
  "visibility": "y"
}
```

`"n"`으로 바꾸면 사진과 URL이 생성된 HTML에서 빠집니다. `image`가 있으면 표시 여부와 관계없이 로컬 `photo` 파일을 복사하거나 표시하지 않습니다. 로컬 파일을 사용하려면 `image`를 삭제하세요.

설정 파일이 있는 폴더에 `assets/`를 만들고 사진을 넣은 뒤, 예를 들어 `"photo": "assets/profile.jpg"`로 지정하세요. JPG, JPEG, PNG, GIF, WebP, AVIF를 지원하며 사진은 빌드 결과의 같은 상대 경로에 복사됩니다. `assets/` 폴더와 사진 파일 자체는 심볼릭 링크일 수 없습니다.

## 테마

`theme` 값을 아래 이름 중 하나로 바꾼 뒤 다시 빌드하세요.

| 테마 | 특징 |
| --- | --- |
| `swiss` | 굵은 이름과 붉은 섹션 번호가 눈에 띄는 흑백 레이아웃 |
| `letterpress` | 명조체 제목과 가운데 정렬한 머리말을 갖춘 정통 이력서 |
| `ledger` | 짙은 회녹색 바탕에 기간과 경력을 나란히 배치한 연대기형 이력서. 인쇄 시 흰 배경으로 전환 |
| `minimal` | 얇은 구분선을 사용한 간결한 한 단 구성 |
| `executive` | 짙은 남색 사이드바에 프로필과 연락처를 배치한 두 단 구성 |
| `studio` | 경력 타임라인과 프로젝트 카드 |
| `editorial` | 따뜻한 종이색 바탕과 왼쪽 여백의 섹션 제목 |
| `prism` | 기하학 무늬가 있는 짙은 머리말과 청록색 강조 |
| `github` | GitHub 프로필을 닮은 사이드바와 프로젝트 목록 |

## 개발

```sh
npm run lint       # resume.json 서식 검사
npm run lint:fix   # resume.json 서식 자동 수정
npm run typecheck  # TypeScript 타입 검사
npm test           # 컴파일 후 테스트 실행
```

## 라이선스

[MIT](LICENSE)
