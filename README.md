# 슬라이드

발표한 슬라이드 모음. 빌드 없이 HTML 그대로 GitHub Pages에 올림.

https://subicura.com/slides/

| 슬라이드 | 발표 |
| --- | --- |
| [AI Guide for Beginners](https://subicura.com/slides/ai-101/) | AI 초보자를 위한 안내, 2026. 12. 30 |
| [Forbes TOP 10 수준으로 만들어 줘](https://subicura.com/slides/forbes-top-10/) | 에이전틱 코딩 교류회 MLL 제0회 모임, 2026. 12. 28 |

## 슬라이드 추가

1. 폴더를 만들고 `index.html`과 `assets/`를 넣음. 폴더 이름이 주소가 됨
2. 첫 장을 960×540으로 캡처해 `thumb.jpg`로 저장
3. 루트 `index.html`의 목록 맨 위에 `<li>` 추가, 이 문서의 표에도 한 줄 추가

공개 저장소라, 올리기 전에 쓰지 않는 이미지와 사진의 위치 정보(EXIF)를 뺌.

## 로컬에서 보기

```sh
python3 -m http.server 8000   # http://localhost:8000/
```

글꼴은 Pretendard, D2Coding(둘 다 SIL OFL 1.1).
