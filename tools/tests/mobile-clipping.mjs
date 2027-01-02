// 폰에서 잘리던 자리 — 확장 탭 끝 여백 · 글자 단추 폭 · 정규식 묶음 안쪽 여백 · 연결 이름 · 빠른 답장 세트 · 설정 제목
//   node tools/tests/mobile-clipping.mjs <테마 루트>
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
let failed = 0;
const test = (name, fn) => { try { fn(); console.log('PASS ' + name); } catch (e) { failed++; console.error('FAIL ' + name + '\n' + (e.stack || e)); } };

test('확장 탭은 폰에서 끝 여백이 있어요 · 글자 단추는 글 길이만큼', () => {
    const css = read('css/15-drawers.css');
    assert.match(css, /max-width: 1000px\) \{\s*html body\.salty #rm_extensions_block[^{]+\{\s*padding-bottom: calc\(20px \+ env\(safe-area-inset-bottom, 0px\)\) !important;/);
    assert.match(css, /> \.menu_button \{\s*min-width: fit-content;\s*max-width: 100%;/);
});
test('정규식의 꺼진 묶음은 안쪽 여백이 있어요', () => {
    assert.match(read('css/57-native-ux.css'), /#regex_preset_toggle:checked\)\)\) \{[^}]*padding:10px 12px;/);
});
test('연결 화면 두 표는 같은 이름 폭을 써요 · 폰에서는 좁게', () => {
    const css = read('css/27-compact.css');
    assert.equal(css.split('minmax(0, var(--bl-api-label, 40%)) minmax(0, 1fr)').length, 3);
    assert.match(css, /max-width: 480px\) \{\s*body\.salty #rm_api_block \{ --bl-api-label: \d+%; \}/);
});
test('빠른 답장 세트 고르기는 폰에서 한 줄을 다 써요', () => {
    assert.match(read('css/58-quick-reply-editor.css'), /select#qr--set \{ flex: 1 1 100% !important; \}/);
});
test('사용자 설정 제목은 줄을 바꾸고 고르는 칸 높이는 그대로', () => {
    const css = read('css/99-lazy-panel.css');
    assert.match(css, /AvatarAndChatDisplay"\]:not\(#salty-none\)[^{]+:is\(small, span, label\) \{[^}]*white-space: normal;/);
    assert.match(css, /AvatarAndChatDisplay"\]:not\(#salty-none\)[^{]+> select \{[^}]*max-height: 34px !important;/);
});
test('확장 목록의 레몬 줄은 늘 한 줄 · 입력판 아래 틈은 폰에서 좁게', () => {
    assert.match(read('css/66-ui-rhythm.css'), /#salty-drawer > \.inline-drawer-header > b \{ flex-wrap:nowrap;/);
    assert.match(read('css/04-send-form.css'), /max-width: 1000px\) \{\s*body\.salty #form_sheld \{ padding-bottom: 6px !important;/);
});
test('나랏말 탭은 카드 폭에 맞고 위 틈이 없어요 · 직접 고른 밝기는 지켜요', () => {
    const css = read('css/43-companion-extensions.css');
    assert.match(css, /\.nrt-tabs \{\s*top: -6px;\s*margin-inline: -10px;/);
    assert.match(css, /\.nrt-content:not\(\.nrt-solid\) \{/);
});
process.exit(failed ? 1 : 0);
