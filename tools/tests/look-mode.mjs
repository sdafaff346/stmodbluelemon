// 테마 + QR 라이트판: 뺀 기능이 다시 딸려 오지 않고, 옛 설정값이 남아 있어도 「테마 + QR」로만 도는지
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const root = path.resolve(process.argv[2] || '.');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const U = await import(pathToFileURL(path.join(root, 'src/usage-mode.js')));
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('PASS', name); };

ok('도구 · 내장 확장 폴더가 없어요(QR 접기와 테마가 쓰는 조각만)', () => {
    assert.deepEqual(fs.readdirSync(path.join(root, 'src/addons')).sort(), ['bookmarks', 'qrtoggle']);
    assert.deepEqual(fs.readdirSync(path.join(root, 'src/addons/bookmarks')), ['tracker-spacing.js']);
    for (const gone of ['src/quick', 'src/log-copy.js', 'src/extcheck', 'src/vendor', 'server-plugin']) assert.ok(!fs.existsSync(path.join(root, gone)), gone);
});
ok('글을 드래그할 때 뜨는 도구 줄 코드가 묶음에도 없어요', () => {
    for (const f of fs.readdirSync(path.join(root, 'dist')).filter(f => f.endsWith('.js'))) assert.ok(!/syncSelSpan|bl-selspan|bl-lc-tool/.test(read("dist/" + f)), f);
});
ok('옛 모드 값이 남아 있어도 테마는 켜져 있고, 끄면 꺼져요', () => {
    for (const usageMode of ['both', 'look', 'theme', 'zero', 'extensions', undefined]) assert.equal(U.themeEnabled({ enabled: true, usageMode }), true);
    assert.equal(U.themeEnabled({ enabled: false }), false);
});
ok('걷은 기능의 저장값은 그리는 값에서 꺼지고 원본은 그대로예요', () => {
    const s = { enabled: true, deus: { on: true }, chat: { weather: 'tracker', demSkin: true, mesPins: ['a'] }, fruitTypography: { on: true } };
    const v = U.lookView(s);
    assert.equal(v.deus.on, false); assert.equal(v.chat.weather, 'off'); assert.equal(v.chat.demSkin, false); assert.deepEqual(v.chat.mesPins, []);
    assert.equal(s.deus.on, true); assert.equal(s.chat.weather, 'tracker');
});
ok('요청을 가로채는 훅이 없어요', () => assert.equal(JSON.parse(read('manifest.json')).generate_interceptor, undefined));
console.log(`look-mode: ${n} passed`);
