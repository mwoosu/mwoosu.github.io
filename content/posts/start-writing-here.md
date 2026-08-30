---
title: 이 블로그에서 새 글을 쓰는 가장 쉬운 방법
date: 2026-08-01
category: methods
description: 명령어 한 줄로 초안을 만들고 Markdown 파일만 편집하면 된다.
tags:
  - guide
  - markdown
draft: false
---

이 블로그는 글쓰는 흐름을 방해하지 않도록 만들었다. 디자인 파일이나 데이터베이스를 열 필요 없이 `content/posts` 폴더의 Markdown 파일 하나만 편집하면 된다.

## 1. 새 초안 만들기

프로젝트 폴더에서 다음 명령어를 실행한다.

```bash
npm run new:post -- "새 글 제목"
```

논문 노트라면 글 종류도 함께 지정할 수 있다.

```bash
npm run new:post -- "논문 제목 또는 내 글 제목" --type=paper-note
```

## 2. 생성된 Markdown 편집하기

파일 맨 위의 `description`, `tags`를 채우고 본문을 쓴다. 초안인 동안에는 `draft: true`로 두면 웹사이트에 나타나지 않는다.

## 3. 공개하기

글을 다 썼다면 `draft: false`로 바꾼 뒤 GitHub에 올린다.

```bash
git add .
git commit -m "새 글: 제목"
git push
```

가장 중요한 원칙은 완성하려 애쓰기보다, 다음 생각으로 이어질 만큼만 구체적으로 남기는 것이다.
