// 함께 쓰는 확장과의 충돌 손질 — 색 변수 모양 · 확장 창 제목 색 · 팔레트를 바꿀 때 다시 맞추기 · 확장이 없으면 그대로
//   node tools/tests/companion-extensions.mjs <테마 루트>
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
let failed = 0;
const test = (name, fn) => { try { fn(); console.log('PASS ' + name); } catch (e) { failed++; console.error('FAIL ' + name + '\n' + (e.stack || e)); } };
const apply = read('src/apply.js'), sheet = read('style.css');
const own = read('css/43-companion-extensions.css').replace(/\/\*[\s\S]*?\*\//g, '');

test('실리태번 색 변수는 rgba(…) 로 적어요 — 숫자를 읽는 확장이 밝은 팔레트를 어둡다고 보지 않게', () => {
    for (const name of ['Body', 'Em', 'Underline', 'Quote', 'BlurTint', 'UserMesBlurTint']) assert.match(apply, new RegExp("'--SmartTheme" + name + "Color': stColor\\(pal\\."), name);
    const { parseColor } = { parseColor: v => { const n = parseInt(v.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255, 1]; } };
    const stColor = new Function('parseColor', apply.match(/const stColor = [^\n]+/)[0] + ' return stColor;')(parseColor);
    const m = /(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)/.exec(stColor('#FCFDFF'));
    assert.deepEqual(m.slice(1), ['252', '253', '255']);
});
test('팔레트 밝기가 바뀔 때만 확장에 알려요 (처음 적용 · 같은 밝기는 조용히)', () => {
    let removed = 0; const seen = [];
    const doc = { getElementById: () => ({ remove() { removed++; } }), body: { classList: { toggle: (c, on) => seen.push([c, on]) } } };
    const st = { getContext: () => ({ extensionSettings: { gemini_cost_calculator: { theme: 'auto' } } }) };
    const src = apply.match(/let toneMode = '';\nfunction syncTone[\s\S]*?\n}\n/)[0];
    const sync = new Function('document', 'globalThis', src + 'return syncTone;')(doc, { SillyTavern: st });
    sync('light'); sync('light'); assert.equal(removed, 0); assert.deepEqual(seen, []);
    sync('dark'); assert.equal(removed, 1); assert.deepEqual(seen, [['gcost-theme-dark', true]]);
});
test('자기 바탕을 칠하는 확장 창의 제목 · 작은 글은 테마 색으로 덮지 않아요', () => {
    const lines = read('css/01-smear-topbar-drawers.css').split('\n').filter(l => /^body\.salty :is\(\.drawer-content.*(h4|small)/.test(l));
    assert.equal(lines.length, 4);
    for (const l of lines) assert.ok(l.includes(':where(:not(.lmc-ui *, .sp-popup *))'), l);
    assert.ok(sheet.includes('.lmc-ui'), 'style.css 를 다시 만들어 주세요 — node tools/build-css.cjs');
});
test('손질 CSS 는 body.salty 아래 · 그 확장이 만든 이름에만 걸려요', () => {
    const names = /#sk-|\.stff-|\.ecc-|\.gcost-|\.sp_mes_rate|\.nrt-hat/;
    const sels = [...own.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim());
    assert.ok(sels.length >= 6);
    for (const s of sels) { assert.match(s, /^body\.salty/); assert.match(s, names); }
    assert.ok(sheet.includes('css/43-companion-extensions.css'));
});
process.exit(failed ? 1 : 0);
