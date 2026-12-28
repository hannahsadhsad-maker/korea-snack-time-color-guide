# Korea Snack Time — Official Color Reference Guide

「Korea Snack Time: Cozy Korean Food — Bold & Easy Coloring Book」의 부록용 **무료 컬러 레퍼런스 가이드** 정적 웹 갤러리입니다.

## 폴더 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 웹 갤러리 본문 (히어로 · PDF 버튼 · 검색/보기/카테고리 · 50개 카드 · 상세 팝업 · 하단 브랜드/인스타 · 출처) |
| `styles.css` | 모바일 우선 반응형 스타일 · 디자인 토큰(테마 팔레트 + 의미 토큰) · 타이틀 그룹 규칙 |
| `app.js` | 카드 렌더(로딩 스켈레톤) · 검색/카테고리 필터 · 상세 팝업(탭 · 이전/다음 · 스와이프 · 확대 · HEX 복사 팔레트 · 출처 · 다운로드) · 출처 표 |
| `data.js` / `assets/data.json` | 50개 메뉴·책 쪽번호·카테고리·추천 컬러 팔레트·사진 출처 (`window.KOREA_SNACK_TIME_GUIDE`) |
| `pdf_info.js` / `pdf_info.json` | PDF 쪽수·용량·용지(US Letter)·경로 메타데이터 (7 pages · 3.9 MB · US Letter) |
| `assets/brand/moari-face.png` | 모아리 승인 원본 얼굴(세 귀, 눈·코·입 없음, 몸통·꼬리 제외) 투명 PNG 1656×1500 (v5) — 크림 `#FFF3DC` + 연지핑크 `#DE6D8B` 속귀, 균일한 `#3C1413` 외곽선 |
| `assets/brand/heeheemon-face.png` | 희희몬 승인 원본 얼굴(얼굴+둥근 5뿔, 몸통·팔다리·꼬리 제외) 투명 PNG 1485×1200 (v5) — 얼굴 `#F8F0E5`, 뿔 라일락 `#C7B1D3`·민트 `#C1DDD4`, 다크브라운 `#3C1413` 외곽선 |
| `assets/brand/brand-duo.png` | 상단 `My Korea Time` 좌측 브랜드 아이콘(모아리+희희몬 얼굴 나란히, v5 굵은 선 버전) 투명 PNG 1241×624 |
| `assets/illustrations/01.webp`–`50.webp` | 웹용 일러스트 800×510 WebP(투명 배경, 50장) |
| `assets/photos/01.webp`–`50.webp` | 웹용 실제 사진 800×800 WebP(50장) |
| `assets/shop/` | `Shop the Collection` 상품 카드 4종 커버 썸네일 — `shop-paperback`·`shop-classroom`·`shop-palette`·`shop-digital` 각 `.webp`(q82)·`.jpg`(q79–80) 640×640, `<picture>`로 WebP 우선·JPG 폴백 |
| `assets/fonts/` | Jua · Gowun Dodum 한글/영문 서브셋 WOFF + OFL 라이선스 |
| `downloads/Korea_Snack_Time_Color_Reference_Guide.pdf` | 인쇄용 7쪽 US Letter PDF (3.9 MB) |

### 브랜드 얼굴 PNG 생성 방법 (`scripts/make_brand_faces_v2.py`, v5)

- **AI 재생성 없음**: 승인된 원본 라인아트를 그대로 사용합니다 — 모아리는 `make_frontmatter.py`가 `front-03-intro`에 쓰는 golden portrait(`portrait-moari.png` + 승인 귀 구조 `_master_ears`/`_portrait_ears_v3`)를 **4배(4096px)**, 희희몬은 `portrait-heeheemon.png`(1024)를 4배 LANCZOS 업스케일.
- 4096px 격자에서 승인된 턱선(Bezier, 턱 끝의 안쪽 선에서 이어지는 접선 연속 곡선)으로 얼굴 내부를 분리하고, **유클리드 거리변환(`cv2.distanceTransform`)** 으로 얼굴+귀/뿔 바깥을 감싸 **균일한 굵기(논리 9px, 브랜드 듀오는 21px)의 둥근 외곽선**을 만듭니다(끊김·계단 없음).
- 속귀/뿔 안쪽 영역은 승인 라인의 닫힌 영역을 그대로 채우고, 희희몬 눈처럼 거리변환이 닿지 않는 내부 잉크 섬은 원본 그레이스케일 안티앨리어싱 알파로 채웁니다.
- 최종 출력은 거리필드를 출력 해상도에서 면적평균 후 서브픽셀 커버리지로 알파를 계산해(린징·계단 없음) 투명 PNG로 저장합니다.
- 채색: 모아리 얼굴·귀 크림 `#FFF3DC` + 속귀 연지핑크 `#DE6D8B` / 희희몬 얼굴 `#F8F0E5` + 뿔 라일락 `#C7B1D3`·민트 `#C1DDD4`(꼭대기 뿔 좌우 분할, 오른쪽 뿔 민트) / 외곽선 다크브라운 `#3C1413`.
- 실행: `python3 kdp-kfood-coloring-book/scripts/make_brand_faces_v2.py` (이전 `make_brand_faces.py`는 v4 기록용으로 남김)

## v6 수정 요약 (2026-12-22, 승인 대기 · 아직 push 안 함)

- **배지 글꼴 튐 수정**: 히어로 배지 `50 Food & Café References` → `50 Food & Cafe References` (Jua에 `é` 글리프가 없어 시스템 폴백으로 튀던 문제 해결). Jua가 적용된 다른 문자열도 전수 확인 — 영문 본문(`café`)과 카테고리 칩(`Drinks & Café`)의 지정 문구는 그대로 유지.
- **하단 인스타 카드 캐릭터 확대·균형**: `styles.css`의 `--insta-face-h: clamp(108px, calc(34.7px + 22.9vw), 152px)`(320px 108px → 390px 124px → 512px 이상 152px)와 `--insta-heeheemon-scale: 0.84`로 모아리·희희몬을 키우고 시각적 크기를 맞춤. 390px 기준 모아리 124px · 희희몬 104px(구 104px · 72px), 실제 잉크 영역 131×118px vs 117×92px. 카드 패딩 `10px 8px 14px`(760px~ `16px 14px 18px`), `min-height` 198px(760px~ 240px), 얼굴 박스 아래 여백 4px. 두 카드의 높이·너비 동일 유지, 320/360/390px에서 잘림 없음.
- **카피라이트 대문자**: `© Hanna Song · 2026 ART IP STUDIO` → `© HANNA SONG · 2026 ART IP STUDIO`.
- **스틸컷**: `verification/qr_guide_v5_preview/` — `mobile_top_v6.png`, `mobile_footer_v6.png` (390×844 @2x). 생성 스크립트: `scripts/qr_guide_build/preview_v6.py`.
- 아래 v4·v5 요약의 배지·카피라이트·인스타 얼굴 크기 내용은 이 v6로 대체됨.

## v5 수정 요약 (2026-12-22, 승인 대기 · 아직 push 안 함)

- **브랜드 얼굴 PNG 재제작(매끈한 선)**: `moari-face.png`·`heeheemon-face.png`·`brand-duo.png`를 4배 슈퍼샘플링 + 유클리드 거리변환 외곽선으로 다시 제작(v4의 저해상도 임계값·팽창 방식 폐기). v4와 같은 비율·형태·색, 같은 머리/높이 비율(모아리 0.5797, 희희몬 0.7598) 유지 — CSS 크기 변경 없음.
- **하단 인스타 카드 아이콘 삭제**: `index.html`의 `.insta-handle` 안 인라인 인스타그램 `<svg>` 2개 삭제(`moari` 아래 바로 `@moaristory`, `heeheemon` 아래 바로 `@heeheemonstory`). `styles.css`의 `.insta-handle svg` 규칙 제거.
- **스틸컷**: `verification/qr_guide_v5_preview/` — `brand_faces_x4_still.png`(투명 PNG를 `#DE6D8B`/`#4B5536` 배경 위에 얹은 확대 비교 시트), `mobile_footer_v5.png`, `mobile_top_v5.png` (390×844 @2x).
- 생성 스크립트: `scripts/qr_guide_build/preview_v5.py` (로컬 서버에서 캡처, 원격 배포 없음).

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
- PDF 버튼 `Download Free Color Guide (PDF)` + `7 pages · 3.9 MB · US Letter` (pdf_info.js가 실제 PDF 메타로 렌더).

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
  - moari: 배경 `#DE6D8B`, 모아리 얼굴 PNG, `moari` + `@moaristory`(v5: 인스타 아이콘 없음) → `https://www.instagram.com/moaristory/` (`target="_blank" rel="noopener noreferrer"`)
  - heeheemon: 배경 `#4B5536`, 희희몬 얼굴 PNG, `heeheemon` + `@heeheemonstory`(v5: 인스타 아이콘 없음) → `https://www.instagram.com/heeheemonstory/`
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
