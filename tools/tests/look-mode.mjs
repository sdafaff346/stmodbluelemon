// 「테마 + QR」(usageMode 'look') — 테마 모양과 퀵 리플라이 줄 · 접기 · 찾기만.
//   ① 모드 판정 · 옛 모드 한 번 옮기기(순수) ② 설정 창 회색 칸(순수) ③ 가짜 브라우저 시작: 도구 · 애드온 · 드래그 도구 줄 · 요청 훅을 받지 않고 QR 배치 · 모양 모듈은 받아요
//   node tools/tests/look-mode.mjs <테마 루트>
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const mod = rel => import(pathToFileURL(path.join(root, rel)).href);
let failed = 0;
const test = async (name, fn) => { try { await fn(); console.log('PASS ' + name); } catch (e) { failed++; console.error('FAIL ' + name + '\n' + (e.stack || e)); } };
const M = await mod('src/usage-mode.js');

await test('모드 판정: 테마 켬 · 애드온 끔 · QR 과 날씨는 남고 도구는 쉬어요', () => {
    const s = { enabled: true, usageMode: 'look', logCopy: { on: true }, qrShelf: { on: true }, chat: { weather: 'rain', mesPins: ['a'] } };
    assert.equal(M.themeEnabled(s), true); assert.equal(M.addonsEnabled(s), false); assert.equal(M.lookMode(s), true);
    for (const n of ['qrfold', 'typography', 'weather', 'appearance']) assert.equal(M.zeroSkips(s, n), false, n);
    for (const n of ['selspan', 'seledit', 'chatsync', 'mespins', 'dialogueonly', 'scripts', 'headswitch', 'numcomma']) assert.equal(M.zeroSkips(s, n), true, n);
    const v = M.zeroView(s);
    assert.equal(v.logCopy.on, false); assert.equal(v.qrShelf.on, true); assert.equal(v.chat.weather, 'rain'); assert.deepEqual(v.chat.mesPins, []);
    assert.equal(M.zeroSkips({ ...s, usageMode: 'zero' }, 'qrfold'), true, '제로는 그대로');
});
await test('옮기기: 테마 + 확장 · 테마만 → 테마 + QR 한 번 · 다른 모드와 나중에 고른 값은 그대로', () => {
    for (const mode of ['both', 'theme', undefined]) { const s = { usageMode: mode, palette: 'x' }; assert.equal(M.moveToLook(s), true); assert.equal(s.usageMode, 'look'); assert.equal(s.palette, 'x'); s.usageMode = 'both'; assert.equal(M.moveToLook(s), false); assert.equal(s.usageMode, 'both'); }
    for (const mode of ['zero', 'extensions']) { const s = { usageMode: mode }; M.moveToLook(s); assert.equal(s.usageMode, mode); }
});
await test('설정 창: QR · 모양 칸은 켜진 채 · 도구 칸만 회색', async () => {
    const { lookOffPath } = await mod('src/zero-panel.js');
    for (const p of ['chat.qrFind', 'chat.qrFold', 'quick.qrFold', 'qrShelf.on', 'chat.weather', 'squareButtons', 'palette']) assert.equal(lookOffPath(p), false, p);
    for (const p of ['logCopy.on', 'quick.selSpan', 'addons.translator', 'chat.selectPop', 'syncWatch']) assert.equal(lookOffPath(p), true, p);
});
await test('시작: 드래그 도구 줄 · 애드온 · 요청 훅은 안 받고 QR 배치 · 모양은 받아요 (저장값이 「테마 + 확장」이어도)', () => {
    const r = spawnSync(process.execPath, [path.join(root, 'tools/tests/mode-boot-probe.mjs'), root, JSON.stringify({ enabled: true, usageMode: 'both', logCopy: { on: true }, quick: { selSpan: true, selEdit: true }, addons: { translator: true, bookmarks: true, perf: true } })], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const p = JSON.parse(String(r.stdout).trim().split('\n').pop());
    for (const rel of ['src/selection-bar.js', 'src/log-copy.js', 'src/quick/sel-span.js', 'src/quick/sel-edit.js', 'src/chat-sync.js', 'src/ko-ui.js', 'src/back-close.js', 'src/an-anchor.js', 'src/selects.js', 'src/ext-bridge.js']) assert.ok(!p.modules.includes(rel), `${rel} 를 받았어요`);
    assert.deepEqual(p.modules.filter(m => /^src\/addons\/(translator|bookmarks|perf|rewrite|tts|prompt)\/(index|hub|start)\.js$/.test(m)), []);
    for (const rel of ['src/layout.js', 'src/typography.js', 'src/assets.js', 'src/chat-appearance.js']) assert.ok(p.modules.includes(rel), `${rel} 가 없어요`);
    assert.equal(p.interceptor, false, '생성 전 훅 없음'); assert.equal(p.errors, 0);
});
process.exit(failed ? 1 : 0);
