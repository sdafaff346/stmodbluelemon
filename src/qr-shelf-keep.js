// QR 책장 › 결과를 보관함으로 (1.0.3) — 「보관함으로」 표시한 QR 을 책장에서 누르면, 그 QR 이 만든 다음 AI 답 하나를
//   다른 확장이 연 결과 보관함 창구로 보내고, 받았다고 하면 채팅에서 그 메시지를 실리태번 삭제 함수로 빼요(못 받으면 채팅에 그대로).
//   창구: globalThis[Symbol.for('blue-lemonade.result-keeper.v1')] = { label, keep(entry) → Promise<true | { id }>, available?() → boolean }
//   (DEVELOPERS.md 「결과 보관함 창구」). 창구가 없으면 책장은 이 칸을 숨기고 이 모듈도 받지 않아요.
//   그 QR 의 답인지: QR 을 누른 뒤 실행이 끝나고 3초 안에 시작한 생성의 답만 받아요. 스와이프 · 이어 쓰기 · 조용한 생성 · 중단한 답은 안 받아요.
//   지우기: 실리태번은 새 답을 그린 뒤에도 마지막 메시지에 스와이프 정보를 써요 — 그 일이 끝난 다음에만, 저장한 글과 지금 글이 같을 때만 지워요.
export const KEEPER = Symbol.for('blue-lemonade.result-keeper.v1');
export const WAIT_MS = 120_000;   // QR 이 생성을 시작할 때까지
const GEN_MS = 600_000;           // 시작한 생성이 답을 낼 때까지
const GRACE_MS = 3000;            // 실행이 끝난 뒤 생성이 시작할 때까지(/trigger 는 조금 늦게 시작해요)
const LATE_MS = 10_000;           // 생성 끝 신호가 답보다 먼저 올 때(스트리밍) 기다리는 시간
const SETTLE_MS = 250, SETTLE_TRIES = 120;
const OTHER_TYPES = new Set(['quiet', 'swipe', 'continue', 'append', 'appendFinal', 'impersonate', 'regenerate', 'first_message', 'extension', 'command']);

/** 지금 쓸 수 있는 보관함 창구(없으면 null) */
export function keeper(target = globalThis) {
    let k = null;
    try { k = target[KEEPER] || null; } catch { return null; }
    if (!k || typeof k.keep !== 'function') return null;
    try { if (typeof k.available === 'function' && !k.available()) return null; } catch { return null; }
    return k;
}
export const keeperLabel = k => (typeof k?.label === 'string' && k.label.trim() ? k.label.trim().slice(0, 30) : '보관함');
/** 「○○으로 · ○○로」 — 받침(ㄹ 받침은 로)에 맞춰요. 한글로 안 끝나면 「(으)로」 */
export function toward(word) {
    const code = String(word).charCodeAt(String(word).length - 1) - 0xAC00;
    if (!(code >= 0 && code < 11172)) return `${word}(으)로`;
    const jong = code % 28;
    return `${word}${jong === 0 || jong === 8 ? '로' : '으로'}`;
}

/** 창구가 분명히 저장했다고 한 것만 — true 또는 id 가 있는 값. 빈 객체 · 오류는 저장 실패로 봐요 */
export const kept = r => r === true || (!!r && typeof r === 'object' && !r.error && r.ok !== false && (typeof r.id === 'number' || (typeof r.id === 'string' && r.id.trim() !== '')));   // blank-ok

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let active = null;

/** QR 하나를 실행하기 직전에 부르기 — 그 QR 이 시작한 생성의 첫 답을 보관함으로. 실행이 끝나면 executed(), 실패하면 stop() */
export function watchReply({ ctx, keep, title = '', label = '', waitMs = WAIT_MS, graceMs = GRACE_MS, lateMs = LATE_MS, settleMs = SETTLE_MS, toast = globalThis.toastr } = {}) {
    active?.stop();
    active = null;
    const es = ctx?.eventSource, T = ctx?.eventTypes || ctx?.event_types;
    if (!es?.on || !T?.CHARACTER_MESSAGE_RENDERED || !T.GENERATION_STARTED || !keep?.keep) return { stop() {}, executed() {} };
    const start = Array.isArray(ctx.chat) ? ctx.chat.length : 0;
    const nowChat = () => ctx.getCurrentChatId?.() ?? null;
    const chatId = nowChat();
    let done = false, timer = 0, started = false, ended = false;
    const hooks = [[T.CHARACTER_MESSAGE_RENDERED, onReply], [T.GENERATION_STARTED, onStart], [T.GENERATION_ENDED, onEnd], [T.GENERATION_STOPPED, onStop], [T.CHAT_CHANGED, stop]].filter(([type]) => type);
    const arm = ms => { clearTimeout(timer); timer = setTimeout(stop, ms); };
    function stop() {
        if (done) return;
        done = true; clearTimeout(timer);
        for (const [type, fn] of hooks) { try { (es.removeListener || es.off)?.call(es, type, fn); } catch { /* 이미 뗌 */ } }
    }
    function onStart(type, _options, dryRun) {
        if (done || dryRun || OTHER_TYPES.has(type)) return;
        if (ended) { stop(); return; }   // 답 없이 끝난 뒤 새로 시작한 생성은 이 QR 의 것이 아니에요
        started = true; arm(GEN_MS);
    }
    function onEnd() { if (started && !done) { ended = true; arm(lateMs); } }
    function onStop() { if (started) stop(); }
    function onReply(mesId, type) {
        if (done || !started || OTHER_TYPES.has(type)) return;
        const id = Number(mesId);
        const msg = Number.isInteger(id) && id >= start ? ctx.chat?.[id] : null;
        if (!msg || msg.is_user || msg.is_system || !String(msg.mes || '').trim()) return;
        stop();
        if (nowChat() !== chatId) return;
        void store(id, msg);   // 기다리게 하지 않아요 — 실리태번은 이 신호의 처리가 끝나야 뒷일(스와이프 정보)을 해요
    }
    async function store(id, msg) {
        const here = () => nowChat() === chatId && ctx.chat?.[id] === msg;
        // 실리태번이 이 메시지의 뒷일까지 마쳤는지: 생성 중 표시가 없고 스와이프 정보가 적혀 있어요
        const ready = () => !globalThis.document?.body?.dataset?.generating && Array.isArray(msg.swipe_info) && msg.swipe_info.length > 0;
        let settled = false;
        for (let i = 0; i < SETTLE_TRIES && !settled; i++) { await sleep(settleMs); if (!here()) return; settled = ready(); }
        const text = String(msg.mes), swipe = msg.swipe_id;
        const where = keeperLabel(keep);
        let ok = false;
        try { ok = kept(await keep.keep({ text, title: String(title || label || '').slice(0, 80), source: 'blue-lemonade.qr-shelf', qr: String(label || ''), speaker: String(msg.name || ''), chatId, at: Date.now() })); }
        catch (error) { console.warn('[Blue Lemonade] QR 책장 보관함', error); }
        if (!ok) { toast?.warning?.(`${where}에 넣지 못했어요. 답은 채팅에 그대로 있어요.`, 'QR 책장'); return; }
        // 저장한 그 글만 빼요 — 그사이 고쳤거나, 채팅 · 자리가 바뀌었거나, 다른 스와이프가 있으면 그대로 둬요
        const same = settled && here() && ready() && String(msg.mes) === text && msg.swipe_id === swipe && !(Array.isArray(msg.swipes) && msg.swipes.length > 1);
        let removed = false;
        try {
            if (same && typeof ctx.deleteMessage === 'function') { await ctx.deleteMessage(id); removed = nowChat() === chatId && !ctx.chat.includes(msg); }
        } catch (error) { console.warn('[Blue Lemonade] QR 책장 채팅에서 빼기', error); }
        toast?.success?.(removed ? `${where}에 넣고 채팅에서는 뺐어요.` : `${where}에 넣었어요. 채팅 글은 그대로 뒀어요.`, 'QR 책장');
    }
    for (const [type, fn] of hooks) es.on(type, fn);
    arm(waitMs);
    return active = { stop, executed() { if (!done && !started) arm(graceMs); } };
}
