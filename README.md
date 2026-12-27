# Blue Lemonade (테마 + QR 라이트판)

[Blue Lemonade](https://github.com/kgangkgang/blue-lemonade) 2.0.4 에서 **테마와 퀵 리플라이(QR) 기능만 남긴** 비공식 수정판이에요 (2026-12-28 수정).
내장 확장(번역 · TTS · 북마크 · 메모 등)과 내장 도구, 다른 사용 모드는 코드와 파일까지 모두 뺐어요.

- **남긴 것**: 테마 모양과 설정 창, QR 줄 · QR 접기 · QR 검색 · QR 책장, 날씨 효과(켤 때만), 스타일 저장 · 공유
- **뺀 것**: 내장 확장 전부, 내장 도구(로그 복사 · 여기부터 · 삭제 도구 등), 프롬프트 탭 · 확장 탭, 사용 모드 고르기, 장면 소리, 액자 마트, 설정 AI 검색, 새 버전 알림
- 뺀 기능이 필요하면 [원작](https://github.com/kgangkgang/blue-lemonade)을 쓰세요. 원작과 이 수정판을 같이 켜면 충돌해요.

## 설치

1. 원작 Blue Lemonade 가 있으면 먼저 지우거나 꺼요.
2. 실리태번 **확장 탭 › 확장 설치**에 `https://github.com/sdafaff346/stmodbluelemon` 를 붙여 넣고 **설치**를 눌러요.
3. 새로고침하면 테마가 바로 켜져요. 설정은 확장 탭의 **Blue Lemonade** 서랍이나 요술봉 메뉴의 **Blue Lemonade** 에서 열어요.

새 판은 실리태번 확장 관리의 업데이트로 받아요.

## 고친 뒤 다시 묶기

`src/` 와 `css/` 를 고쳤으면 `cd tools && npm ci` 뒤에 저장소 폴더에서 `node tools/build-css.cjs`, `node tools/build-bundle.mjs` 를 차례로 돌려요. 실리태번은 `dist/` 와 `style.css` 를 읽어요.

## 라이선스 · 출처

AGPL-3.0으로 배포합니다. [라이선스 전문](LICENSE) · [원작자·출처·구성요소 고지](THIRD-PARTY-NOTICES.md).
기반 테마: [RivelleDays / Moonlit Echoes Theme](https://github.com/RivelleDays/SillyTavern-MoonlitEchoesTheme).

## 더 보기

- [변경 이력](CHANGELOG.md)
- [다른 확장과 맞물리는 표시 · 확장 만드는 분께](DEVELOPERS.md)
