# Korea Snack Time — Share Your Snack! (Share Card Maker)

「Korea Snack Time」 컬러링북 독자가 **색칠한 페이지를 업로드해 브랜드 프레임·해시태그·캡션이 자동 합성된 SNS 공유 카드(PNG)** 로 만드는 **무료·정적·로컬 웹앱**입니다. `qr-color-guide`(공식 컬러 레퍼런스 가이드)와 같은 크림·고추장 코랄·에스프레소 브라운·옐로 팔레트와 Jua/Gowun Dodum/Fredoka 글꼴을 씁니다.

- **100% 브라우저 로컬 처리** — 업로드한 작품은 서버로 전송되지 않습니다. CSP `connect-src 'none'`으로 앱의 어떤 네트워크 전송도 차단되어 있고, 런타임 요청은 모두 같은 출처의 정적 파일 GET뿐입니다.
- **GitHub Pages에 아직 push하지 않았습니다.** 승인 시 이 폴더를 그대로 `/share/` 경로에 배포하면 됩니다(모든 리소스가 상대 경로 `./assets/...`, 상단 `← Back to Color Guide` 링크는 `../`).

## 폴더 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 앱 본문 (헤더 · 히어로 · 업로드 · 미리보기 · 스타일 옵션 · 액션 버튼 3종 · 캡션 · 푸터) |
| `styles.css` | 모바일 우선 반응형 스타일 · 디자인 토큰 · 로컬 `@font-face`(Jua / Gowun Dodum / Fredoka) |
| `app.js` | 업로드(클릭·드래그앤드롭·키보드) · Canvas 합성(3테마 × 3비율) · PNG export · 캡션 생성/복사 · Web Share API + 폴백 |
| `assets/data.json` · `assets/data.js` | `qr-color-guide`의 50개 음식/카페 목록(번호·한글명·영문명·책 쪽번호·카테고리) 복사본과 JS 래퍼 |
| `assets/brand/` | 승인된 `moari-face.png` · `heeheemon-face.png` · `brand-duo.png` (원본과 바이트 동일) |
| `assets/fonts/` | `Jua-Regular-subset.woff` · `GowunDodum-Regular-subset.woff` · `Fredoka-Bold.ttf` + OFL 라이선스 3종 |
| `assets/illustrations/01.webp` | 시작 화면 샘플 미리보기용 일러스트(공식 가이드 원본) |
| `assets/favicon.svg` | 공식 가이드 파비콘 |

## 주요 기능

- **업로드**: 클릭/탭, 드래그앤드롭, 키보드(Enter/Space)로 `<input type="file" accept="image/*">` 열기. 이미지가 아닌 파일·열 수 없는 파일은 친절한 오류 메시지. 업로드 전에는 `01.webp` 샘플로 완성 예시를 보여 주고 액션 버튼을 잠급니다.
- **테마 3종**: ① `Cream Polaroid` (따뜻한 크림 + 브라운 라인 + 와시 테이프), ② `Coral Picnic` (고추장 코랄 + 깅엄 체크), ③ `Cozy Night Market` (짙은 에스프레소 + 골드 글로우 + 전구 줄).
- **비율 3종**: ① `1:1 Square` 1080×1080 (인스타 피드), ② `4:5 Portrait` 1080×1350 (인스타 추천), ③ `9:16 Story` 1080×1920 (스토리/틱톡).
- **선택 옵션**:
  - 음식 50종 드롭다운(미선택 가능) → 선택 시 `#01 떡볶이 · Tteokbokki` 배지가 폴라로이드 아래 여백에 그려집니다.
  - 아티스트 이름/@계정(선택, 최대 28자) → `Colored by @yourname` (`@` 없는 핸들 형식은 자동으로 `@`를 붙임).
  - **해시태그 스탬프 ON/OFF** (기본 ON, `#KoreaSnackTime  #moari  #heeheemon`).
- **Canvas 자동 합성**: `KOREA SNACK TIME`(코랄+옐로우, 브라운 외곽선) · `with moari & heeheemon` · 모아리/희희몬 승인 얼굴 아이콘 · 중앙 작품(`contain`, 잘림 없음; 세로 작품은 폴라로이드 폭이 자연스럽게 좁아짐) · 선택 음식 배지/아티스트명 · 해시태그 스탬프 · `@moaristory · @heeheemonstory` · `My Korea Time · Bold & Easy Coloring Series` · `© HANNA SONG · 2026 ART IP STUDIO`. 맨 위 태그라인은 `Share Your Snack!`.
- **액션 버튼 3종** (44px+ 터치 영역):
  1. `Download Share Image (PNG)` — 1080px 고해상도 PNG. 파일명 `korea-snack-time-share-01.png`(음식 번호 포함), 음식 미선택 시 `korea-snack-time-share.png`.
  2. `Copy Caption & Hashtags` — 영문 캡션 + `#KoreaSnackTime #moari #heeheemon #KoreanFoodColoring #MyKoreaTime @moaristory @heeheemonstory` 원탭 복사, `Copied!` 피드백 + 토스트. 클립보드 API 불가 시 숨은 textarea/`execCommand('copy')`, 그것도 안 되면 캡션 textarea 자동 선택 + 안내.
  3. `Share to SNS` — `navigator.canShare({ files })` 지원 시 Web Share API로 PNG 파일 + 캡션 함께 네이티브 공유창 열기. 미지원 데스크톱 브라우저에서는 PNG 저장 + 캡션 복사 후 `#share-tip`에 "Instagram/TikTok/X에 붙여 넣기" 안내 표시.
- **캡션 자동 생성**: 선택한 음식·아티스트에 맞춰 갱신되며 `Share Your Snack! 🍙`로 시작합니다. 캡션 상자 높이는 내용에 맞게 자동 조절되어 해시태그 줄까지 잘리지 않습니다.

## 표기 규칙 (꼭 지킬 것)

- 캐릭터 영문 표기는 항상 **소문자 `moari` / `heeheemon`** — 해시태그도 `#KoreaSnackTime`, `#moari`, `#heeheemon`.
- 제목·헤딩·안내 문구·기본 캡션 표현은 **`Share Your Snack!`** 로 통일합니다.
- 브랜드 표기: `My Korea Time` / `Bold & Easy Coloring Series` / `© HANNA SONG · 2026 ART IP STUDIO` / `@moaristory` / `@heeheemonstory`.
- **Jua 글꼴 주의**: Jua에는 `é`, `·`, `—`, `×`, `©` 글리프가 없어 Jua가 적용된 HTML 요소나 Canvas 텍스트에 넣으면 시스템 폴백으로 튀거나 두부(□)로 보입니다. 그래서 앱 문구는 `Cafe`(é 없음)로 쓰고, `·`/`©`/`×`가 필요한 줄은 Gowun Dodum 또는 Fredoka로 그립니다(Canvas도 동일). 정적·런타임 검증에서 Jua 요소/텍스트에 해당 문자가 0건임을 확인합니다.

## 로컬 실행 방법

```bash
# kdp-kfood-coloring-book 폴더를 루트로 정적 서버 실행 후
# http://127.0.0.1:8000/share-card-maker/index.html 접속
python3 -m http.server 8000 --directory kdp-kfood-coloring-book
```

> `file://`로 직접 열면 일부 브라우저가 로컬 이미지로 그린 Canvas를 오염(taint)시켜 PNG export가 막힐 수 있으니, 로컬 HTTP 서버로 여는 것을 권장합니다.

## 검증 (2026-12-22, 로컬 · push 없음)

- 검증 스크립트: `kdp-kfood-coloring-book/scripts/share_card_maker/verify_share_card_maker.py`
- 결과: **105 / 105 PASS** — `kdp-kfood-coloring-book/verification/share_card_maker/report.md` · `test_results.json`
- 필수 스크린샷: `verification/share_card_maker/mobile_share_maker.png` (390×844 @2x), `desktop_share_maker.png` (1280×900), `exported_3_themes_sheet.png` (실제 Canvas export 3테마 비교 시트)
- 추가 산출물: `mobile_share_maker_full.png` / `_preview.png` / `_actions.png` / `_caption.png`, `desktop_share_maker_4x5.png`, `exports/`(1:1 3테마 · 4:5 · 9:16 · 세로 업로드 테스트 · 음식 미선택 · Share 폴백 PNG)

## 향후 배포 메모 (승인 후)

- 이 폴더를 가이드 사이트의 `/share/` 경로(예: `qr-color-guide-pages-repo/share/`)로 복사하면 상대 경로가 그대로 동작합니다.
- 상단 `← Back to Color Guide`(`../`)는 `/share/` → 가이드 루트로 돌아갑니다.
- 외부 추적·폼·서버 업로드가 없습니다.
