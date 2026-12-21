# Korea Snack Time — Official Color Reference Guide

「Korea Snack Time: Cozy Korean Food — Bold & Easy Coloring Book」의 부록용 **무료 컬러 레퍼런스 가이드** 정적 웹 갤러리입니다.

## 폴더 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 웹 갤러리 본문 (히어로 · PDF 버튼 · 보기 전환 · 검색 · 카테고리 필터 · 50개 카드 · 상세 팝업 · 출처) |
| `styles.css` | 모바일 우선 반응형 스타일 · 디자인 토큰(테마 팔레트 + 의미 토큰) |
| `app.js` | 카드 렌더 · 검색/카테고리 필터 · 상세 팝업(탭 · 이전/다음 · 스와이프 · 확대 · 팔레트 · 출처 · 다운로드) · 상단 이동 버튼 · 출처 표 |
| `data.js` / `assets/data.json` | 50개 메뉴·책 쪽번호·카테고리·추천 컬러 팔레트·사진 출처 (`window.KOREA_SNACK_TIME_GUIDE`) |
| `pdf_info.js` / `pdf_info.json` | PDF 쪽수·용량·용지(US Letter)·경로 메타데이터 |
| `assets/illustrations/01.webp`–`50.webp` | 웹용 일러스트 800×510 WebP(투명 배경, 50장) |
| `assets/photos/01.webp`–`50.webp` | 웹용 실제 사진 800×800 WebP(50장) |
| `assets/fonts/` | Jua · Gowun Dodum 한글/영문 서브셋 WOFF + OFL 라이선스 |
| `downloads/Korea_Snack_Time_Color_Reference_Guide.pdf` | 인쇄용 7쪽 US Letter PDF (2.9 MB) |

## v3 개편 요약 (2026-12-22)

### 문구 (정확히 반영)
- 히어로 2단락: `Explore 50 Korean dishes and café scenes from your coloring book, with full-color illustrations and real photos to inspire your coloring.` / `Browse on your phone or print the free guide to keep beside you as you color.`
- `A free companion to your coloring book`, `Download Color Guide (PDF)`, `7 pages · 2.9 MB · Print at home`
- `Side by Side` / `Illustrations` / `Photos`, `Search by name or page`, `Showing all 50 references`
- 페이지 표기: 모든 카드·상세 팝업 `Book p. N` (점 뒤 공백) — 예: `Book p. 11`
- `Color Illustration` / `Real Photo` / `Download Illustration` / `Download Photo` / `Download Full Guide (PDF)`
- `Official Color Reference Guide`, `with moari & heeheemon` 유지 (브랜드 표기는 항상 소문자 `moari`·`heeheemon`)

### 레이아웃 · 이미지
- 카드 그리드와 상세 팝업의 일러스트·실사 사진 프레임을 **4:3**으로 통일. 이미지는 `object-fit: contain`으로 원본 비율·형태 유지(잘림·왜곡 없음).
- 상세 팝업 `Both` 화면은 두 이미지를 **같은 크기의 4:3 프레임**으로 나란히 배치하고 캡션·정렬 기준을 맞춤.
- 모바일에서는 팝업 여백을 최소화해 이미지를 폭 전체(354px)로 크게 노출.
- 팝업 이미지를 누르면 **확대 레이어**가 열림(원본 비율 유지, 800px 원본 해상도까지; 확대 상태에서 Esc/밖 클릭으로 닫기).
- 카드 제목을 누르면 `Both`, 일러스트를 누르면 `Illustration`, 실사 사진을 누르면 `Photo` 탭으로 팝업이 열림.

### 상세 팝업
- 상단: `#01` · `Book p. 11` · 국문명 · 영문명 · 우측 상단 `×` 닫기.
- 탭: `Illustration` / `Photo` / `Both`.
- 내비게이션: `‹ Previous   1 / 50   Next ›` (번호가 Previous와 Next 사이). 첫 항목은 `Previous`, 마지막 항목은 `Next` 비활성화(`disabled`), 순환 없음.
- 모바일 좌우 스와이프로 이전·다음 이동. 키보드 `←`/`→`, `Esc` 닫기 지원.
- 팝업이 열리면 배경 스크롤 잠금, 닫으면 열기 전 스크롤 위치로 복원.
- 다운로드: `Download Illustration` / `Download Photo`가 메인 버튼(파일명 텍스트 표기 없음, `download` 속성은 `01_Tteokbokki_illustration.webp` 처럼 음식 번호+영문명 유지), `Download Full Guide (PDF)`는 보조 버튼(`7 pages · 2.9 MB · US Letter`).
- **Suggested Color Palette**: 일러스트 하단에 원형 컬러칩 4~6개 + `Use these colors as inspiration or create your own colorful version!`
- **실사 사진 출처**: `Photo credit` 저작자명 · Wikimedia Commons · 라이선스 + 원본 Commons 파일 링크. `Photo` / `Both` 화면에서만 표시( `Illustration`에서는 숨김). 하단 전체 크레딧 표(50건) 유지.

### 검색 · 카테고리 필터 · 탐색
- 검색: 국문명, 영문명, 음식 번호(`#39`, `39`), 페이지 번호(`11`, `p11`, `p.11`, `p. 11`, `Book p. 11`, `page 11`).
  - `11` (숫자만)은 음식 #11과 책 p.11(#01)을 함께 찾음. `p11`·`p.11`·`p. 11`은 책 페이지로만 찾음.
- 카테고리 필터(검색과 AND 결합):
  - `All` (50)
  - `Street Food` (13): 떡볶이, 김밥, 붕어빵, 빈대떡, 감자핫도그, 만두, 길거리 토스트, 군고구마, 탕후루, 호떡, 어묵, 계란빵, 소떡소떡
  - `Korean Meals` (23): 삼겹살, 라면, 비빔밥, 치킨, 짜장면, 순두부찌개, 김치, 삼계탕, 부대찌개, 잡채, 불고기, 냉면, 닭갈비, 파전, 보쌈, 콩국수, 해물칼국수, 도시락, 곱창, 떡국, 김치찌개, 갈비찜, 미역국
  - `Snacks` (4): 달고나, 강정, 유과, 한국 편의점
  - `Desserts` (6): 팥빙수, 크로플, 송편, 망고빙수, 약과, 인절미
  - `Drinks & Café` (4): 수정과, 바나나우유, 서울 카페, 식혜
- 결과 수 표시(`Showing all 50 references` / `Showing N of 50 references` / `No matching references`), 결과 없을 때 안내 + `Clear search & filters` 버튼.
- 화면 하단 고정 **Back to top** 버튼(스크롤 420px 이상부터 표시).

### 디자인 토큰 (후속작 재사용)
- `styles.css` 상단 `:root`의 `--theme-*` 팔레트(크림 종이·고추장 코랄·참깨 잉크·된장 머스터드·단청 청록)와 의미 토큰(`--bg`, `--surface`, `--text`, `--text-muted`, `--accent`, `--accent-strong`, `--line`, `--focus` 등), 타이포그래피·간격·라운드·터치 최소 크기(44px) 토큰으로 구성.
- `Korea Beauty Time` 등 후속 타이틀은 `--theme-*` 값만 교체하면 같은 레이아웃/컴포넌트를 그대로 재사용할 수 있음.
- 가독성: 본문 16px, 모바일 히어로 문단 16px, 작은 영문 텍스트는 진한 `--text-muted`(#6A5142, 대비 6.6:1 이상), 선택 탭은 `--accent-strong`(#A9331E, 흰 글씨 대비 6.6:1)로 채우고 비선택 탭은 투명 배경, 주요 버튼 터치 영역 44px 이상.

### 컬러 팔레트 추출 (`build_assets.py`)
- 원본 `downloads/qr_color_guide_drive/illustrations/NN_*.png`의 작품 영역 `(95, 65, 1405, 900)`에서 투명 배경(alpha<200)과 검은 외곽선(명도 V<0.32)을 제외한 채색 픽셀만 사용.
- k-means(k=10, 고정 시드) → CIELAB에서 유사 클러스터 병합(ΔE<8) → 밝은 무채색(크림·흰색) 최대 1개 → ΔE≥15로 서로 다른 대표색 최대 6개 선정(최소 4개 보장).
- 결과는 `data.js` / `assets/data.json`의 각 item `palette` 배열(예: #01 `["#EE540B","#CB2C0D","#FA8814","#E4D1C2","#961307","#BA9B8D"]`).

### 원본과의 관계
- 원본: `downloads/qr_color_guide_drive/illustrations/` · `photos/` · `credits/05_Photo_Credits_transcribed.csv` (원본은 손대지 않았습니다).
- 원본 PNG에 박혀 있던 하단 한글/영문 캡션은 웹·PDF에서 별도 타이포그래피로 다시 조판하므로, 생성 자산은 작품 영역만 잘라 사용합니다.
  - 일러스트 크롭: `(95, 65, 1405, 900)` → 800×510 WebP
  - 사진 크롭: `(210, 90, 1290, 1170)` → 800×800 WebP
- 책 쪽번호: `p = 9 + 2 × 번호` (01번 p. 11 … 50번 p. 109).

## 인쇄용 PDF (7쪽, US Letter 612×792 pt)

1. **1쪽 표지**: 스티커풍 「Korea Snack Time」 타이틀, `Official Color Reference Guide`, `with moari & heeheemon`, 대표 4쌍 미리보기.
2. **2–6쪽**: 쪽당 10개씩 2열×5행, `#번호 · Book p.번호`, 한글/영문 메뉴명, **컬러 일러스트 + 실제 사진** 나란히.
3. **7쪽**: Wikimedia Commons 사진 출처 50건 (제작자 · 라이선스 · 원본 파일명, 파일명에서 Commons 페이지로 링크).

- 삽화·사진은 인쇄 크기 기준 약 225–240 DPI로 넣었습니다.
- 100장 이미지 + 2종 한글 폰트(서브셋) 포함, 파일 크기 **2.9 MB**.
- `pdf_info.json` / `pdf_info.js`: `pages: 7`, `size_mb: 2.9`, `paper: "US Letter"`, `bytes` (실제 파일 크기).

## Amazon KDP 정책 체크

- 이메일 수집 폼 없음, 결제·구독 유도 없음, 외부 광고·추적 스크립트 없음.
- 외부 요청은 페이지 로드 시 0건(폰트·이미지 모두 로컬). 외부 링크는 하단 Wikimedia Commons 출처 링크와 팝업의 원본 사진 링크뿐입니다.
- 검색창은 메뉴명/번호/쪽번호 필터 용도로만 동작합니다.

## GitHub Pages 배포 (아직 업로드하지 않음)

`qr-color-guide/` 폴더 전체를 정적 사이트 루트로 올리면 됩니다. 상대 경로만 사용하므로 저장소 `main` 브랜치의 `/qr-color-guide` 폴더를 GitHub Pages로 지정하면 바로 열립니다. (또는 `qr-color-guide/` 내용을 `docs/`나 Pages 브랜치 루트로 복사)

## 재빌드 · 검증 방법

```bash
# 1) 웹용 WebP + 카테고리/컬러 팔레트 data.js
python3 kdp-kfood-coloring-book/scripts/qr_guide_build/build_assets.py
# 2) 인쇄용 PDF + pdf_info.js
python3 kdp-kfood-coloring-book/scripts/qr_guide_build/build_pdf.py
# 3) 서브셋 폰트는 scripts/qr_guide_build/fonts_src/*.ttf + subset_chars.txt 로 pyftsubset 실행
# 4) 검증 스크린샷 4장 (Playwright Chromium)
LD_LIBRARY_PATH=/workspace/.cache/syslibs/usr/lib/x86_64-linux-gnu TMPDIR=/workspace/.cache/pw-tmp \
  python3 kdp-kfood-coloring-book/scripts/qr_guide_build/take_screenshots.py
# 5) 통합 검증 (텍스트/카테고리/검색/스와이프/비활성 버튼/팔레트/출처/다운로드/반응형 390·768·1280)
LD_LIBRARY_PATH=/workspace/.cache/syslibs/usr/lib/x86_64-linux-gnu TMPDIR=/workspace/.cache/pw-tmp \
  python3 kdp-kfood-coloring-book/scripts/qr_guide_build/validate_site.py
# 6) 데이터/자산 감사
LD_LIBRARY_PATH=/workspace/.cache/syslibs/usr/lib/x86_64-linux-gnu TMPDIR=/workspace/.cache/pw-tmp \
  python3 kdp-kfood-coloring-book/scripts/qr_guide_build/audit_all.py
```

검증 스크린샷은 `kdp-kfood-coloring-book/verification/qr_guide_preview/`에 있습니다.
- `web_mobile_top_v3.png` (390×844, 상단 + 카테고리)
- `web_desktop_top_v3.png` (1280×800)
- `web_lightbox_illustration_v3.png` (상세 팝업 Illustration + 컬러 팔레트 + 다운로드 버튼)
- `web_lightbox_both_v3.png` (상세 팝업 Both + 컬러 팔레트 + 실사 출처)
