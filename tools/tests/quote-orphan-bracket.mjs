// 2.0.4(사용자 제보 11-22 「」 하나 왜 형광펜에 안 들어가냐」) — 겹친 따옴표의 남은 괄호를 그 대사 띠(q) 안으로 (src/dialogue-span.js · jsdom)
//   두 사람이 한꺼번에 말한 「「…」」 · 「…」」 · 「「…」 · ""…"" 꼴. 지어낸 글만.
//   node tools/tests/quote-orphan-bracket.mjs <테마 루트> [jsdom 이 든 node_modules 의 부모 폴더]
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] || '.');
const jsdomHome = process.argv[3] || process.env.BL_JSDOM || root;
let JSDOM;
try { ({ JSDOM } = createRequire(path.join(path.resolve(jsdomHome), 'x.js'))('jsdom')); }
catch { console.log(`jsdom 을 못 찾았어요(${jsdomHome}) — 이 시험은 돌지 않았어요`); process.exit(2); }
const win = new JSDOM('<!doctype html><body></body>').window;
for (const k of ['document', 'Node', 'NodeFilter', 'HTMLElement', 'Element']) globalThis[k] = win[k];
const { wrapSpanningQuotes } = await import(pathToFileURL(path.join(root, 'src/dialogue-span.js')).href);
let passed = 0, failed = 0;
const test = (name, fn) => { try { fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.error('FAIL ' + name + '\n' + (e.stack || e)); } };
function run(html) {
    const box = document.createElement('div'); box.className = 'mes_text'; box.innerHTML = html; document.body.append(box);
    for (let i = 0; i < 2; i++) wrapSpanningQuotes(box);   // 조판 두 차례(되풀이해도 같음)
    const qs = [...box.querySelectorAll('q')].filter(q => !q.parentElement.closest('q')).map(q => q.textContent);
    const html2 = box.innerHTML; box.remove();
    return { qs, html: html2 };
}

test('「잠깐만요!」」 — 대사 바로 뒤 짝 없는 」 는 그 띠 안으로', () => {
    assert.deepEqual(run('<p>두 사람은 <q>「잠깐만요!」</q>」 하고 달려 나갔다.</p>').qs, ['「잠깐만요!」」']);
});
test('「「넵, 네엡!」」 — 실리태번이 안쪽만 감싼 꼴(바깥 「 · 」 가 앞뒤에 남음)도 바깥 짝까지', () => {
    assert.deepEqual(run('<p>「<q>「넵, 네엡! 바로 돌아가겠습니다!!」</q>」</p>').qs, ['「「넵, 네엡! 바로 돌아가겠습니다!!」」']);
    assert.deepEqual(run('<p><q>「「넵, 네엡! 바로 돌아가겠습니다!!」」</q></p>').qs, ['「「넵, 네엡! 바로 돌아가겠습니다!!」」'], '이미 통째면 그대로');
});
test('「「알았어」 · 『「…」』 · 「『…』」 — 여는 쪽이 남는 꼴 · 섞인 겹침은 그대로 한 덩어리', () => {
    assert.deepEqual(run('<p>그는 <q>「「알았어」</q> 라고 말하다 멈췄다.</p>').qs, ['「「알았어」']);
    assert.deepEqual(run('<p><q>『「알겠습니다, 지금 갈게요!」』</q></p>').qs, ['『「알겠습니다, 지금 갈게요!」』']);
    assert.deepEqual(run('<p><q>「『네, 바로 보고하겠습니다.』」</q></p>').qs, ['「『네, 바로 보고하겠습니다.』」']);
    assert.deepEqual(run('<p>「<q>「응」</q> 하고 말았다.</p>').qs, ['「「응」'], '앞에 붙은 여는 괄호');
});
test('""Yes, right away!"" — 실리태번이 빈 짝 둘로 감싼 곧은따옴표를 한 대사로', () => {
    assert.deepEqual(run('<p><q>""</q>Yes, right away!<q>""</q></p>').qs, ['""Yes, right away!""']);
});
test('화자 색 칸 · 데우스 감정 칸 안의 대사도 그 칸 밖에 붙은 남은 괄호를', () => {
    assert.deepEqual(run('<p><span style="color: #5b8def" data-lv-paint="미나"><q>「같이 가요!」</q></span>」</p>').qs, ['「같이 가요!」」']);
});
test('건드리지 않는 꼴: 빈칸 뒤 괄호 · 다른 종류 괄호 · 짝이 맞는 다음 대사', () => {
    assert.deepEqual(run('<p><q>「좋아」</q> 」 그리고</p>').qs, ['「좋아」'], '빈칸이 끼면 아님');
    assert.deepEqual(run('<p><q>「좋아」</q>』</p>').qs, ['「좋아」'], '다른 종류');
    assert.deepEqual(run('<p><q>「하나」</q><q>「둘」</q></p>').qs, ['「하나」', '「둘」']);
    assert.deepEqual(run('<p>그냥 서술이다.</p>').qs, []);
});
console.log(`quote-orphan-bracket: ${passed} passed, ${failed} failed`);
if (failed) process.exitCode = 1;
