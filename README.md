# mwoosu.fieldnotes

논문 노트, 연구 기록, 아이디어를 Markdown으로 쓰고 GitHub에 보관하는 개인 연구 블로그입니다.

## 새 글 쓰기

```bash
npm run new:post -- "새 글 제목"
```

글 종류를 지정할 수도 있습니다.

```bash
npm run new:post -- "논문 노트 제목" --type=paper-note
npm run new:post -- "이번 주 연구 기록" --type=research-log
npm run new:post -- "작은 아이디어" --type=idea
npm run new:post -- "도구 사용기" --type=methods
```

생성된 `content/posts/*.md` 파일을 편집하세요. 작성 중에는 `draft: true`로 두고, 공개할 때 `draft: false`로 바꾸면 됩니다.

논문 노트와 연구 기록의 기본 틀은 `content/templates`에도 있습니다.

## 내 정보로 바꾸기

사이트 이름, GitHub 주소, 첫 화면의 현재 관심사는 `lib/site.ts` 한 파일에서 수정합니다. 소개 문구는 `app/about/page.tsx`에서 바꿀 수 있습니다.

## 로컬에서 확인하기

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 공개하기

```bash
git add .
git commit -m "새 글: 제목"
git push
```

GitHub Actions가 매번 사이트가 정상적으로 만들어지는지 자동 확인합니다.
