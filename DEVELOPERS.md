# 다른 확장과 맞물리는 표시

<details>
<summary>투명 그림 외곽선 — <code>data-salty-cutout</code> (7.3.0)</summary>

블루레몬에이드는 채팅에 들어온 투명 배경 그림(캐릭터 컷 · 생성 그림)에 이미지 › 투명 그림의 외곽선 · 빛 · 그림자를 하나의 SVG 필터로 걸어요. 채팅 메시지 안의 그림은 따로 할 일이 없어요. 그 밖의 곳(직접 만든 `<dialog>` 모아 보기 · 크게 보기 등)에 같은 효과를 받으려면 그림이나 그 틀에 표시를 달아 주세요.

| 값 | 뜻 |
|---|---|
| `data-salty-cutout="auto"` | 블루레몬에이드가 그림 가장자리를 재서 투명하면 외곽선을 걸어요 (같은 출처 그림만 잴 수 있어요). |
| `data-salty-cutout="on"` | 재지 않고 투명 그림으로 보고 걸어요 (다른 출처라 잴 수 없는 그림). |
| `data-salty-cutout="off"` | 이 그림(또는 이 틀 안의 그림)에는 걸지 않아요. 채팅 안에서도 통해요. |

```html
<dialog class="my-viewer" data-salty-cutout="auto">
  <img src="/user/images/Seraphina/cut-01.png" alt="">
</dialog>
```

- 나중에 넣은 그림 · 나중에 단 표시도 알아서 따라가요. 그림이 실린 뒤 한 번 재고 같은 주소는 기억해요.
- 외곽선 굵기는 CSS px 라 채팅에서 작게 보이든 크게 보이든 같아요. CSS `transform` 으로 확대하면 그림과 같이 커져요.
- 그림 칸 가장자리에 닿은 몸(잘린 면) 쪽으로는 칸 밖으로 그리지 않아요. 사용자가 「끄기」를 고르면 아무것도 안 걸려요.
- 걸린 그림에는 `.salty-alpha`(채팅) · `.salty-alpha-view`(채팅 밖) 클래스가 붙고, 켜져 있는 동안 `body.salty-cutedge` 가 있어요. 따로 테두리를 그리는 확장은 이걸 보고 겹치지 않게 쉬면 돼요.

</details>

<details>
<summary>결과 보관함 창구 — <code>Symbol.for('blue-lemonade.result-keeper.v1')</code> (1.0.3)</summary>

QR 책장에서 「답을 보관함으로」를 고른 QR 을 누르면, 그 QR 이 만든 다음 AI 답 하나를 이 창구로 넘겨요. 보관함을 가진 확장이 창구를 열어 두면 책장에 그 칸이 생기고, 없으면 아무것도 보이지 않아요.

```js
globalThis[Symbol.for('blue-lemonade.result-keeper.v1')] = {
  label: '내 보관함',                 // 책장 화면에 「답을 내 보관함으로」로 보여요 (30자까지)
  available: () => true,              // (선택) 지금 받을 수 있는지 — false 면 책장이 칸을 숨겨요
  async keep({ text, title, source, qr, speaker, chatId, at }) {
    // text: 답 본문 그대로 · title: 책장에 적은 QR 이름 · source: 'blue-lemonade.qr-shelf' · qr: QR 이름표
    // 저장했으면 true 또는 빈 값이 아닌 { id } — 그때만 블루레몬에이드가 채팅에서 그 메시지를 실리태번 삭제 함수로 빼요
    return true;
  },
};
```

- 창구는 QR 을 누를 때마다 다시 읽어요. 나중에 열어도, 바꿔 끼워도 돼요.
- `keep` 이 false · null · 빈 객체 · `{ error }` · 예외면 답은 채팅에 그대로 남고 알림만 떠요.
- 저장하는 사이 답을 고쳤거나, 채팅을 바꿨거나, 스와이프가 둘 이상이면 저장만 하고 채팅 글은 지우지 않아요.
- 기다리는 동안 블루레몬에이드는 실리태번 사건(생성 시작 · 끝 · 중단, 새 답 그림, 채팅 바뀜)을 듣고, QR 이 시작한 생성의 첫 답만 받아요. 생성을 시작하지 않는 QR 이면 실행이 끝나고 3초 뒤 떼요.

</details>

