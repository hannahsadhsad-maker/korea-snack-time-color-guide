# Korea Snack Time — Official Color Reference Guide

「Korea Snack Time: Cozy Korean Food — Bold & Easy Coloring Book」의 부록용 **무료 컬러 레퍼런스 가이드** 정적 웹 갤러리입니다.

## 폴더 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 웹 갤러리 본문 (히어로 · PDF 버튼 · 검색/보기/카테고리 · 50개 카드 · 상세 팝업 · 하단 브랜드/인스타 · 출처) |
| `styles.css` | 모바일 우선 반응형 스타일 · 디자인 토큰(테마 팔레트 + 의미 토큰) · 타이틀 그룹 규칙 |
| `app.js` | 카드 렌더(로딩 스켈레톤) · 검색/카테고리 필터 · 상세 팝업(탭 · 이전/다음 · 스와이프 · 확대 · HEX 복사 팔레트 · 출처 · 다운로드) · 출처 표 |
| `data.js` / `assets/data.json` | 50개 메뉴·책 쪽번호·카테고리·추천 컬러 팔레트·사진 출처 (`window.KOREA_SNACK_TIME_GUIDE`) |
| `pdf_info.js` / `pdf_info.json` | PDF 쪽수·용량·용지(US Letter)·경로 메타데이터 (7 pages · 2.9 MB · US Letter) |
| `assets/brand/moari-face.png` | 모아리 승인 원본 얼굴(세 귀, 눈·코·입 없음, 몸통·꼬리 제외) 투명 PNG — 크림 + 연지핑크 `#DE6D8B` 속귀 |
| `assets/brand/heeheemon-face.png` | 희희몬 승인 원본 얼굴(얼굴+둥근 5뿔, 몸통·팔다리·꼬리 제외) 투명 PNG — 크림·라일락·민트, 다크브라운 `#3C1413` 외곽선 |
| `assets/brand/brand-duo.png` | 상단 `My Korea Time` 좌측 브랜드 아이콘(모아리+희희몬 얼굴 나란히) 투명 PNG |
| `assets/illustrations/01.webp`–`50.webp` | 웹용 일러스트 800×510 WebP(투명 배경, 50장) |
| `assets/photos/01.webp`–`50.webp` | 웹용 실제 사진 800×800 WebP(50장) |
| `assets/fonts/` | Jua · Gowun Dodum 한글/영문 서브셋 WOFF + OFL 라이선스 |
| `downloads/Korea_Snack_Time_Color_Reference_Guide.pdf` | 인쇄용 7쪽 US Letter PDF (2.9 MB) |

### 브랜드 얼굴 PNG 생성 방법 (`scripts/make_brand_faces.py`)

- **AI 재생성 없음**: 최종 승인된 컬러링북 앞부속 `pages/front/front-03-intro.png`의 모아리·희희몬 초상(승인 v3 귀·뿔 라인)을 그대로 잘라 사용합니다.
- 목(몸통 연결부) 아래를 지워 **얼굴+귀/뿔만** 남기고, 열린 턱선은 곡선으로 닫았습니다. 속귀/뿔 안쪽 영역은 승인 라인의 닫힌 영역을 그대로 채웠습니다.
- 채색: 모아리 얼굴·귀 크림 `#FFF3DC` + 속귀 연지핑크 `#DE6D8B` / 희희몬 얼굴 `#F8F0E5` + 뿔 라일락 `#C7B1D3`·민트 `#C1DDD4`(꼭대기 뿔 좌우 분할, 오른쪽 뿔 민트) / 외곽선 다크브라운 `#3C1413`.
- 실행: `python3 kdp-kfood-coloring-book/scripts/make_brand_faces.py`

## v4 최종 수정 요약 (2026-12-22, #9270)

### 1. 메인 타이틀
- `Korea`(레드 `#D5492F`) + `Snack Time`(옐로우 `#F2B233`)를 하나의 `.title-group`으로 묶어 **`-3°` 한 각도**로만 기울임(`.title-line` 개별 transform 없음). Jua 폰트·브라운 `#3F2A1E` 외곽선·그림자 유지.
- 두 줄 좌측 정렬, 행간 `1.1`(1.08–1.12), 서브타이틀·본문은 수평 유지.
- 후속 시리즈(`Korea Beauty Time`, `Korea Tool Time`)는 `.title-line` 텍스트와 색 토큰만 바꿔 재사용.
- 320px까지 가로 넘침·잘림 없음(Playwright 320/360/390/600/768/820/1024/1280/1440 검증).

### 2. 상단 브랜드
- 점 3개 아이콘 → `assets/brand/brand-duo.png`, `My Korea Time` 유지. 우측 `Free companion guide` 배지 삭제.

### 3. 히어로 우측 이미지 영역
- #01 떡볶이 · #39 바나나우유 카드 2장을 동일 크기·일정 간격·회전 0°로 정렬(모바일에서도 히어로 아래에 표시).
- 바깥 점선 프레임/그림자 제거, 단순한 라운드 패널로 정리. 승인 일러스트·실사 사진 그대로 유지.
- 브랜드 배지 문구 `50 Food & Café References` + 모아리·희희몬 얼굴 PNG 배치.

### 4. 히어로 영문 텍스트(정확히 반영)
- `A Free Companion to Your Coloring Book` / `Korea Snack Time` / `Official Color Reference Guide` / `with moari & heeheemon`
- 소개글 2단락: `Discover the delicious colors of Korea with moari and heeheemon! Explore 50 food and café references featuring colorful illustrations and real-life photos from the world of your coloring book.` / `Find your favorite colors, get inspired, and make every page your own.`
- PDF 버튼 `Download Free Color Guide (PDF)` + `7 pages · 2.9 MB · US Letter` (pdf_info.js가 실제 PDF 메타로 렌더).

### 5. 검색 및 필터 UI
- 제목 `Find Your Coloring Page` → 독립된 검색창(`Search by food name, number, or book page`) → 보기 방식(`Side by Side` / `Illustrations` / `Photos`) → 카테고리(`All` / `Street Food` / `Korean Meals` / `Snacks` / `Desserts` / `Drinks & Café`) 순서의 위계.
- 선택 버튼은 브랜드 레드(`#A9331E`), 비선택 버튼은 크림 표면+얇은 테두리. 카테고리 버튼은 모바일에서 줄바꿈(wrap), 가로 잘림/넘침 없음.
- 결과 수 `Showing 50 references`(필터 시 `Showing N references`). 이용 안내 `Select an image to enlarge or download.`
- 결과 0건: `No matching references found.` **1회만**(결과 수·안내 문구 숨김) + `Clear Search & Filters`.

### 6. 음식 카드
- 영문 음식명 17.3px·국문명 24.8px 균형, 번호 24px·`Book p. N` 14px 가독성 강화. 모바일 1열(640px~ 2열, 1040px~ 3열), 카드 안에서 일러스트·실사 나란히 비교.
- 4:3 프레임 + `object-fit: contain`(원본 비율 유지·잘림 없음). 다운로드 아이콘은 이미지 위가 아니라 캡션(`Illustration` / `Real Photo`) 옆으로 이동.
- 이미지 로딩 중 `.media-frame.is-loading` 스켈레톤(반짝임) 표시 후 로드되면 제거. 50종 명칭·순서·책 페이지 유지.

### 7. 상세 팝업 · 컬러 팔레트
- 탭 명칭을 메인과 통일: `Side by Side` / `Illustrations` / `Photos`.
- `Suggested Color Palette` / `Try these colors or create a palette of your own!`
- **컬러칩을 누르면 HEX 코드 표시 + 클립보드 복사 + `Copied!` 피드백**(`#palette-readout`), 칩 선택 링 표시. 클립보드 권한이 없으면 `execCommand('copy')` 폴백.
- `‹ Previous   1 / 50   Next ›`, 모바일 좌우 스와이프, 키보드 ←/→·Esc, 이미지 확대 레이어, 사진 출처·Commons 링크 유지.
- 다운로드 `Download Illustration` / `Download Photo` / `Download Full Guide (PDF)`.

### 8. 하단 브랜드 · 인스타그램
- 슬로건 `Color Korea’s Stories,` (줄바꿈) `Double the Joy.` + 장식 `☆ ♡ ☆` → 제목 `Follow Their Adventures!`
- 동일 크기·높이의 카드형 버튼 2개(모바일에서도 가로 나란히):
  - moari: 배경 `#DE6D8B`, 모아리 얼굴 PNG, `moari` + 인스타 아이콘 + `@moaristory` → `https://www.instagram.com/moaristory/` (`target="_blank" rel="noopener noreferrer"`)
  - heeheemon: 배경 `#4B5536`, 희희몬 얼굴 PNG, `heeheemon` + 인스타 아이콘 + `@heeheemonstory` → `https://www.instagram.com/heeheemonstory/`
- 얼굴 PNG는 실제 머리 원 지름이 같아 보이도록 높이를 보정(모아리 104px / 희희몬 72px → 머리 약 56px 동일). 두 카드 모두 전체 영역이 링크.

### 9. 시리즈명 · 카피라이트
- `My Korea Time` / `Bold & Easy Coloring Series` / `© Hanna Song · 2026 ART IP STUDIO` (대소문자·연도·중간점 그대로)
- 사진 출처·라이선스 확인 영역(50건 표)은 최하단 유지. 반복되던 무료 가이드 문구(`Free color guide · No sign-up needed` 등) 정리.

### 10. 공통 UI
- Cozy · Playful · Clean · Consistent. 배경 도트 존재감 축소(alpha 0.028), 본문 대비 강화(`--text-strong` `#2F1E14`, `--text-muted` `#5A4131`), 불필요한 배지·그림자·회전 제거 — **회전은 메인 타이틀 그룹 `-3°` 뿐**(Playwright로 다른 회전 요소 0개 확인).

## 검증

- `scripts/qr_guide_build/validate_v4.py`: Playwright(Chromium) **108/108 통과** — 문구·타이틀 각도/행간/정렬·브랜드 PNG 알파·히어로 카드·검색/카테고리/0건 중복·로딩 스켈레톤·카드 50종·상세 팝업 탭/스와이프/HEX 복사·인스타 링크·카피라이트·320~1440px 반응형.
- 스크린샷: `scripts/qr_guide_build/shots_v4/`

## 인쇄용 PDF (7쪽, US Letter 612×792 pt)

1. **1쪽 표지**: 스티커풍 「Korea Snack Time」 타이틀, `Official Color Reference Guide`, `with moari & heeheemon`, 대표 4쌍 미리보기.
2. **2–6쪽**: 쪽당 10개씩 2열×5행, `#번호 · Book p.번호`, 한글/영문 메뉴명, **컬러 일러스트 + 실제 사진** 나란히.
3. **7쪽**: Wikimedia Commons 사진 출처 50건 (제작자 · 라이선스 · 원본 파일명, 파일명에서 Commons 페이지로 링크).

## 원본 자료

- 원본: `downloads/qr_color_guide_drive/illustrations/` · `photos/` · `credits/05_Photo_Credits_transcribed.csv` (원본은 손대지 않았습니다).
- 일러스트 크롭: `(95, 65, 1405, 900)` → 800×510 WebP / 사진 크롭: `(210, 90, 1290, 1170)` → 800×800 WebP.
- 책 쪽번호: `p = 9 + 2 × 번호` (01번 p. 11 … 50번 p. 109).
- 팔레트: 일러스트의 채색 픽셀만 k-means + CIELAB 병합으로 추출한 4~6색.
