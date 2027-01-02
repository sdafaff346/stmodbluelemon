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
test('밝기가 바뀔 때만 확장에 알려요 · 딸깍 줄은 지우지 않고 색만 · 직접 고른 밝기는 그대로', () => {
    const run = paper => {
        const attrs = [], seen = []; let removed = 0;
        const bar = { __paper: 'light', remove() { removed++; }, setAttribute: (k, v) => attrs.push([k, v]) };
        const doc = { getElementById: id => id === 'ddk_bar' ? bar : null, documentElement: {}, body: { classList: { toggle: (c, on) => seen.push([c, on]) } } };
        const st = { getContext: () => ({ extensionSettings: { gemini_cost_calculator: { theme: 'auto' }, ddalkkak: { paper } } }) };
        const src = apply.match(/let toneMode = '';\n[\s\S]*?\nfunction syncTone[\s\S]*?\n}\n/)[0];
        const sync = new Function('document', 'globalThis', src + 'return syncTone;')(doc, { SillyTavern: st });
        sync('light'); sync('light'); assert.deepEqual([attrs, seen], [[], []]);
        sync('dark'); assert.equal(removed, 0); assert.deepEqual(seen, [['gcost-theme-dark', true]]);
        return [attrs, bar.__paper];
    };
    assert.deepEqual(run(undefined), [[['data-paper', 'dark']], 'dark']);
    assert.deepEqual(run('light'), [[], 'light']);
});
test('테마를 껐다 켤 때도 밝기를 맞춰요', () => {
    assert.match(apply, /syncTone\(s\.enabled \? mode : plainTone\(\)\)/);
    const src = apply.match(/function plainTone\(\) \{[\s\S]*?\n}\n/)[0];
    const tone = rgb => new Function('parseColor', 'getComputedStyle', 'document', 'toneMode', src + 'return plainTone();')(() => rgb, () => ({ getPropertyValue: () => '' }), {}, 'light');
    assert.equal(tone([220, 220, 210, 1]), 'dark'); assert.equal(tone([30, 40, 50, 1]), 'light'); assert.equal(tone([NaN, NaN, NaN, 1]), 'light');
});
test('못 쓰는 글꼴 · 그림 파일은 알아볼 수 있는 말로 막아요', () => {
    const font = read('src/fonts-ui.js');
    assert.ok(font.indexOf("new FontFace('bl-font-check'") < font.indexOf("fetch('/api/files/upload'"), '올리기 전에 검사');
    assert.match(read('src/imagedecode.js'), /throw new Error\('이미지를 읽지 못했어요/);
    assert.doesNotMatch(read('src/panel.js'), /액자 마트에서 받아요/);
});
test('자기 바탕을 칠하는 확장 창의 제목 · 작은 글은 테마 색으로 덮지 않아요', () => {
    const lines = read('css/01-smear-topbar-drawers.css').split('\n').filter(l => /^body\.salty :is\(\.drawer-content.*(h4|small)/.test(l));
    assert.equal(lines.length, 4);
    for (const l of lines) assert.ok(l.includes(':where(:not(.lmc-ui *, .sp-popup *))'), l);
    assert.ok(sheet.includes('.lmc-ui'), 'style.css 를 다시 만들어 주세요 — node tools/build-css.cjs');
});
test('손질 CSS 는 body.salty 아래 · 그 확장이 만든 이름에만 걸려요', () => {
    const names = /#sk-|\.stff-|\.ecc-|\.gcost-|\.sp_mes_rate|\.nrt-hat|#naratmal_settings/;
    const sels = [...own.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim());
    assert.ok(sels.length >= 6);
    for (const s of sels) { assert.match(s, /^body\.salty/); assert.match(s, names); }
    assert.ok(sheet.includes('css/43-companion-extensions.css'));
});
process.exit(failed ? 1 : 0);
