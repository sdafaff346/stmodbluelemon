// QR 책장 · 찾기: 답을 잘못 지우지 않기 · 같은 이름 QR · 되돌리기 · 한도 · AI 묶음
//   node tools/tests/qr-shelf-safety.mjs <테마 루트>
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const load = async rel => import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(root, rel), 'utf8')).toString('base64'));
const { watchReply, kept } = await load('src/qr-shelf-keep.js');
const core = await load('src/qr-shelf-core.js');
let failed = 0;
const test = async (name, fn) => { try { await fn(); console.log('PASS ' + name); } catch (e) { failed++; console.error('FAIL ' + name + '\n' + (e.stack || e)); } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = { CHARACTER_MESSAGE_RENDERED: 'reply', CHAT_CHANGED: 'chat', GENERATION_STARTED: 'start', GENERATION_ENDED: 'end', GENERATION_STOPPED: 'stop' };
function rig({ keep = () => true, remove, late = 40 } = {}) {
    const on = new Map(), chat = [{ mes: 'old', is_user: true }], log = { saved: [], deleted: [], notes: [] };
    const emit = (type, ...a) => { for (const fn of [...(on.get(type) || [])]) fn(...a); };
    const ctx = { chat, eventTypes: T, id: 'a', getCurrentChatId: () => ctx.id,
        eventSource: { on: (k, f) => on.set(k, [...(on.get(k) || []), f]), removeListener: (k, f) => on.set(k, (on.get(k) || []).filter(x => x !== f)) },
        deleteMessage: async i => { if (remove) return remove(i); log.deleted.push(chat.splice(i, 1)[0].mes); } };
    const watch = watchReply({ ctx, keep: { keep: async e => { log.saved.push(e.text); return keep(chat); } }, graceMs: 30, lateMs: late, settleMs: 5, toast: { success: m => log.notes.push(m), warning: m => log.notes.push(m) } });
    const reply = (mes = 'answer', extra = {}) => { const m = { mes, swipe_id: 0, swipes: [mes], swipe_info: [{}], ...extra }; chat.push(m); emit('reply', chat.length - 1, 'normal'); return m; };
    return { ctx, chat, log, emit, watch, reply, listeners: () => [...on.values()].flat().length };
}
await test('QR 이 시작한 답은 저장하고 지워요 · 듣던 것을 다 떼요', async () => {
    const r = rig(); r.emit('start', 'normal', {}, false); r.reply(); await wait(40);
    assert.deepEqual([r.log.saved, r.log.deleted, r.listeners()], [['answer'], ['answer'], 0]); assert.match(r.log.notes[0], /채팅에서는 뺐어요/);
});
await test('분명한 저장 성공만 성공으로 봐요', async () => {
    for (const v of [true, { id: 'x' }, { id: 0 }]) assert.equal(kept(v), true);
    for (const v of [false, null, undefined, {}, { error: 'failed' }, { id: 1, error: 'x' }, { id: '' }, { ok: true }, 'ok', 1]) assert.equal(kept(v), false, JSON.stringify(v));
    for (const bad of [() => ({ error: 'failed' }), () => ({}), () => { throw new Error('x'); }]) {
        const r = rig({ keep: bad }); r.emit('start', 'normal'); r.reply(); await wait(40); assert.deepEqual(r.log.deleted, []); assert.match(r.log.notes[0], /넣지 못했어요/);
    }
});
await test('저장하는 사이 바뀐 글 · 다른 스와이프 · 채팅 전환이면 지우지 않아요', async () => {
    for (const change of [(c) => { c[1].mes = 'revised'; }, c => { c[1].swipe_id = 1; }, c => { c[1].swipes.push('b'); }]) { const r = rig({ keep: c => { change(c); return true; } }); r.emit('start', 'normal'); r.reply(); await wait(40); assert.deepEqual([r.log.deleted, r.chat.length], [[], 2]); }
    const two = rig(); two.emit('start', 'normal'); two.reply('a', { swipes: ['a', 'b'] }); await wait(40); assert.deepEqual(two.log.deleted, []);
    const moved = rig({ keep: () => { moved.ctx.id = 'b'; return true; } }); moved.emit('start', 'normal'); moved.reply(); await wait(40); assert.deepEqual(moved.log.deleted, []);
});
await test('생성을 시작하지 않은 QR · 중단 · 스와이프 · 조용한 생성 뒤의 보통 답은 건드리지 않아요', async () => {
    const none = rig(); none.watch.executed(); await wait(60); none.emit('start', 'normal'); none.reply(); await wait(30); assert.deepEqual([none.log.saved, none.listeners()], [[], 0]);
    const cancel = rig(); cancel.emit('start', 'normal'); cancel.emit('stop'); cancel.emit('start', 'normal'); cancel.reply(); await wait(30); assert.deepEqual(cancel.log.saved, []);
    for (const type of ['swipe', 'quiet', 'continue', 'impersonate']) { const r = rig(); r.emit('start', type); r.reply(); await wait(30); assert.deepEqual(r.log.saved, [], type); r.watch.stop(); }
    const dry = rig(); dry.emit('start', 'normal', {}, true); dry.reply(); await wait(30); assert.deepEqual(dry.log.saved, []); dry.watch.stop();
    const empty = rig(); empty.emit('start', 'normal'); empty.emit('end'); empty.emit('start', 'normal'); empty.reply(); await wait(30); assert.deepEqual(empty.log.saved, []);
});
await test('생성 끝 신호가 답보다 먼저 와도(스트리밍) 받아요 · 새로 누르면 앞 기다림은 그만둬요', async () => {
    const r = rig(); r.emit('start', 'normal'); r.emit('end'); r.reply(); await wait(40); assert.deepEqual(r.log.deleted, ['answer']);
    const a = rig(); rig().watch.stop(); assert.equal(a.listeners(), 0);
});
await test('실리태번이 스와이프 정보를 쓰기 전에는 지우지 않아요', async () => {
    const r = rig(); r.emit('start', 'normal'); const m = r.reply('answer', { swipe_info: undefined }); await wait(40); assert.deepEqual(r.log.deleted, []);
    m.swipe_info = [{}]; await wait(40); assert.deepEqual(r.log.deleted, ['answer']);
});
await test('지우기 함수가 아무것도 안 했으면 뺐다고 하지 않아요', async () => {
    const r = rig({ remove: () => {} }); r.emit('start', 'normal'); r.reply(); await wait(40); assert.match(r.log.notes[0], /그대로 뒀어요/);
});
await test('되돌리기는 그때 바꾼 칸만', () => {
    const s = core.tidyStore({}), a = core.keyOf('s', 1), b = core.keyOf('s', 2);
    core.setMeta(s, a, { n: '가' }); const after = { ...s.items[a] };
    core.setMeta(s, a, { f: true }); core.setMeta(s, b, { f: true });
    core.undoMeta(s, [{ key: a, before: {}, after }]);
    assert.deepEqual(s.items, { [a]: { f: true }, [b]: { f: true } });
});
await test('적을 때와 읽을 때 한도가 같아요', () => {
    const s = core.tidyStore({});
    for (let i = 0; i <= core.MAX_ITEMS; i++) assert.equal(core.setMeta(s, core.keyOf('s', i), { f: true }), i < core.MAX_ITEMS);
    assert.equal(Object.keys(core.tidyStore(s).items).length, core.MAX_ITEMS);
    assert.equal(core.setMeta(s, core.keyOf('s', 0), { n: '고침' }), true); assert.equal(core.canStore(core.tidyStore({}), core.keyOf('가'.repeat(300), 1)), false);
});
await test('AI 정리는 안 보내 본 QR 부터', () => {
    const items = Array.from({ length: 70 }, (_, i) => ({ key: core.keyOf('s', i) })), s = core.tidyStore({});
    const first = core.aiTargets(s, items); assert.equal(first.rest, 10);
    assert.deepEqual(core.aiTargets(s, items, new Set(first.list.map(i => i.key))).list.slice(0, 10), items.slice(60));
});
await test('QR 찾기: 세트와 이름이 같아도 id 로 갈라요 · ⋮ 속도', () => {
    const src = fs.readFileSync(path.join(root, 'src/qrfind.js'), 'utf8');
    const sub = { name: 'sub', qrList: [1, 2].map(id => ({ id, label: 'x' })) };
    const qrList = [1, 2].map(id => ({ id, label: 'same', execute: () => id, contextList: [{ set: sub }] }));
    const api = { settings: { config: { setList: [{ isVisible: true, set: { name: 'test', qrList } }] } } };
    const rows = new Function('globalThis', src.slice(src.indexOf('const CTX_MAX'), src.indexOf('// 3.5.5 찾은 글자')) + ';return collect()')({ quickReplyApi: api });
    assert.equal(rows.length, 6); assert.equal(new Set(rows.map(r => r.key)).size, 6);
    assert.match(src, /try \{ await item\.run\(\); \} catch/);
});
process.exit(failed ? 1 : 0);
