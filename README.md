# 최종현 포트폴리오

크리에이티브 영상 프로듀서 · AI 아티스트 포트폴리오 사이트입니다.

**→ [aeronyst.github.io](https://aeronyst.github.io)**

## 기술 스택

- React 18 (CDN, 빌드 없음)
- 순수 HTML / CSS / JavaScript
- GitHub Pages 정적 호스팅

## 콘텐츠 수정 방법

`data.js` 파일 하나만 편집하면 됩니다.

### 텍스트 수정

`data.js` 안의 해당 필드를 직접 수정합니다. 모든 텍스트는 `{ "ko": "...", "en": "..." }` 형태로 한/영 양언어를 관리합니다.

### 작업물 추가

`data.js`의 각 카테고리 `items` 배열에 항목을 추가합니다.

**YouTube 영상**
```js
{
  "id": "itm-고유ID",
  "type": "youtube",
  "youtubeId": "유튜브_영상_ID",
  "title": { "ko": "제목", "en": "Title" },
  "role": { "ko": "기획·연출·촬영", "en": "Planning·Directing·Camera" },   // 역할 태그 (· 로 구분)
  "result": { "ko": "와디즈 4.4억 달성", "en": "₩440M on Wadiz" },          // 성과 배지 (비우면 숨김)
  "thumbnail": "https://i.ytimg.com/vi/유튜브_영상_ID/hqdefault.jpg"
}
```

> - 카테고리의 `"filter"` 값(`ad`, `3d`, `drama`, `live`, `event`)이 「전체 작업」 필터 탭을 정합니다.
> - 「대표작」은 `featured` 배열에 작업 `id`를 넣은 순서대로 표시됩니다.
> - 첫 화면 쇼릴은 `hero.showreel.youtubeId`를 교체하세요.
> - 경력 항목에 `"highlight": true`를 넣으면 기본 화면에 노출됩니다.
> - GIF 등 큰 이미지는 `"poster"`(가벼운 JPG)를 지정하면 목록에서는 포스터만, 클릭 시 원본을 불러옵니다.

**이미지 · 동영상 파일**
```js
{
  "id": "itm-고유ID",
  "type": "image",
  "url": "uploads/파일명.png",
  "filename": "파일명.png",
  "title": { "ko": "제목", "en": "Title" }
}
```
> 파일은 `uploads/` 폴더에 넣고, `type`은 이미지면 `"image"`, 동영상 파일이면 `"video"`.

### 배포

```bash
git add .
git commit -m "update: 변경 내용"
git push origin main
```

push 하면 GitHub Pages에 자동 반영됩니다.
