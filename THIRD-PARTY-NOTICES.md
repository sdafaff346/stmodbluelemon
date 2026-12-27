# 출처와 라이선스

Blue Lemonade는 GNU Affero General Public License v3.0 조건으로 배포합니다. [라이선스 전문](LICENSE).
원작자 및 기여자의 저작권과 기존 고지를 유지합니다. 이 수정판은 원작자의 공식 배포나 보증을 의미하지 않으며 무보증으로 제공합니다.

## 기반 테마와 구성요소

| 구성요소 | 원작자·출처 | 라이선스 |
|---|---|---|
| 기반 테마 Moonlit Echoes Theme | [RivelleDays](https://github.com/RivelleDays/SillyTavern-MoonlitEchoesTheme) | [AGPL-3.0](LICENSE) |
| 설정 창 그림 표본 5장(src/preview-art/sample-*.webp) | 실리태번 기본 캐릭터 화면을 찍은 그림 — [SillyTavern](https://github.com/SillyTavern/SillyTavern) 기본 캐릭터 세라피나 표정 그림(`default/content/Seraphina/*.png`)과 기본 배경(`default/content/backgrounds/` 의 tavern day · landscape beach day · japan path cherry blossom · cityscape medieval night · landscape winter lake house)을 실리태번 화면에 띄워 찍고 webp 로 담음(그림 편집 없음) | [AGPL-3.0](LICENSE) |
| 날씨 그림 6장(src/weather-art/*.webp) | Blue Lemonade 작업 중 이미지 생성 도구로 만든 그림(원작 그림 없음 · 원본과 만든 지시문은 비공개 작업 기록에 보관) | 테마와 같은 조건 [AGPL-3.0](LICENSE) |
| 설정 창 투명 그림 표본(src/preview-art/character.webp) | [SillyTavern](https://github.com/SillyTavern/SillyTavern) 기본 캐릭터 세라피나 표정 그림(`default/content/Seraphina/joy.png`, webp 로 다시 담음) | [AGPL-3.0](LICENSE) |
| Simple QR Bar Toggle (퀵 리플라이 줄 접기 — src/addons/qrtoggle, 1.1.2) | Copyright (c) 2025 [IceFog72](https://github.com/IceFog72/SillyTavern-SimpleQRBarToggle)(확인한 커밋 `b40082351f9a42dc8e6ed82b7c7a05e41fa3e397`) · [Blue Lemonade 호환판](https://github.com/sdafaff346/stqrtoggle-mod)(개조 sdafaff346 · 확인한 커밋 `f128dd857b39e394f2fd84bc9fc34bf369e7b9a1`) | [MIT 전문](src/addons/qrtoggle/LICENSE) · [바꾼 점](src/addons/qrtoggle/NOTICE.md) |

## 포함 라이브러리

- 글꼴 프리젠테이션 4 Regular · 7 Bold(PT& · 이주임) · [갈무리모노11](https://github.com/quiple/galmuri) 2.40.3(이민서), 둘 다 SIL OFL 1.1(원본 글꼴의 라이선스 칸). 글자 갈래별로 나눈 woff2 조각(수정본 — 글꼴 안 이름을 바꿈)만 [fonts/](fonts/SOURCES.json)에 담고, 원본 주소 · 해시 · 저작권은 [SOURCES.json](fonts/SOURCES.json), 전문은 [LICENSE-OFL.txt](fonts/LICENSE-OFL.txt). 다시 만들기 `python tools/build-fonts.py`.
- 글꼴 [리디바탕](https://www.sandollcloud.com/free-font/857/RIDIBatang)(ⓒ 리디주식회사)은 배포 파일에 담지 않아요. 글꼴 목록에서 고르면 브라우저가 공개 배포 주소(jsDelivr `projectnoonnu/noonfonts_twelve@1.0/RIDIBatang.woff`)에서 직접 받아요. 다른 목록 글꼴(Pretendard 등)도 같은 방식이에요.
- [Font Awesome Free](https://fontawesome.com/license/free) 6.5.2의 아이콘 이름 · 글자 번호 목록, Fonticons, Inc., 아이콘 CC BY 4.0 · 글꼴 SIL OFL 1.1 · 코드 MIT. 단추 아이콘 고르기 창이 쓰는 목록만 [role-icons-fa.gen.js](src/role-icons-fa.gen.js)에 담고, 글꼴은 SillyTavern이 싣는 것을 그대로 씁니다.

## 대응 소스와 빌드

[원작 전체 소스](https://github.com/kgangkgang/blue-lemonade) · [수정판 전체 소스](https://github.com/sdafaff346/stmodbluelemon) (2026-12-28 수정: 테마와 QR 기능만 남기고 내장 확장 · 도구를 뺌 — 뺀 구성요소의 고지는 원작 저장소에 있어요). 배포 ZIP에도 편집 가능한 JavaScript, 분할 CSS 원본, HTML 템플릿, 빌드 도구와 라이선스를 포함합니다. Node.js에서 `node tools/build-css.cjs`, `node tools/build-bundle.mjs`로 생성 파일을 재작성합니다. SillyTavern은 별도 설치합니다.
수정·재배포 시 기존 고지·변경 고지·무보증 고지를 보존하고 AGPL의 대응 소스 제공 조건을 지켜야 합니다. 별도 MIT 구성요소의 고지도 유지합니다.

## 라이선스 확인 기준

아래는 라이선스를 확인한 저장소 버전이며, 개인개조본과 모든 파일이 동일하다는 뜻은 아닙니다.

- [RivelleDays/SillyTavern-MoonlitEchoesTheme · 5336f368a418](https://github.com/RivelleDays/SillyTavern-MoonlitEchoesTheme/blob/5336f368a41871275317c60a5bc9a806d59f4000/LICENSE)
