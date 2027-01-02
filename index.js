// Blue Lemonade · 블루 레몬에이드 — 실리태번 테마 확장 (폴더·설정 키는 예전 이름 salty 그대로)
// 부팅 3층(src/boot-layers.js): 정적 묶음은 설정·CSS 변수·글꼴·핵심 배치·요청 훅만 담아요.
// FRAME_LAYER는 첫 프레임 뒤, IDLE_LAYER는 덮개가 걷힌 뒤나 처음 쓸 때 받아요.
// 늦은 채팅 사건은 withReplay로 보완해요. 첫 화면 순서의 근거는 tools/tests/boot-layers.mjs에 있어요.
// 이 판은 「테마 + QR」 하나만 있어요: 내장 확장 · 도구 · 요청 훅은 코드에 없어요(src/usage-mode.js).
// 실리태번 판 호환: getContext().event_types 는 실리태번이 「옛 이름」으로 표시해 둔 것(새 이름 eventTypes). 그 이름이 빠진 판이 오면 새 이름을 옛 이름으로도
//   이어 붙여, 테마 모듈 30여 곳이 거는 사건 리스너(채팅 바뀜 · 설정 저장 · 생성 시작 …)가 조용히 빠지거나 시작 함수가 던지지 않게 한다. 둘 다 있는 지금 판에서는 아무것도 안 바꾼다.
try {
    const host = globalThis.SillyTavern, probe = host?.getContext?.();
    if (probe && probe.event_types === undefined && probe.eventTypes && !host.getContext.__blEventTypesAlias) {
        const original = host.getContext;
        const aliased = function (...args) { const ctx = original.apply(this, args); if (ctx && ctx.event_types === undefined) ctx.event_types = ctx.eventTypes; return ctx; };
        aliased.__blEventTypesAlias = true;
        host.getContext = aliased;
        console.warn('[Blue Lemonade] 이 실리태번 판에는 getContext().event_types 가 없어 eventTypes 로 이어 붙였어요');
    }
} catch { /* 그대로 */ }
import { themeEnabled } from './src/usage-mode.js';
import { bindSettingsDialog } from './src/settings-dialog.js';
import { loadRemainingFaces } from './src/fonts.js';
// 1.0.1 자동화 입구: 묶음 판에서 테마 모듈을 같은 인스턴스로(src/ 직접 import 는 두 번째 인스턴스) — 표는 처음 물을 때 받아요(시작 그래프 밖 · 사용자 화면은 안 써요)
const liveEntry = () => import('./src/live-entry.js');
const liveModule = name => liveEntry().then(m => m.liveModule(name));
const liveModuleNames = () => liveEntry().then(m => m.liveModuleNames());
import { getSettings, saveSettings, invalidateSettings, FRESH_SETTINGS } from './src/settings.js';
import { applyAll, syncReasoningOff } from './src/apply.js';
import { startCompactLayout } from './src/layout.js';
import { watchDom } from './src/dom-watch.js';   // 9.0.4 공용 감시 허브(lite.js 가 이미 시작 그래프에 올려요)
import { afterFirstFrame, whenIdle, scheduleIdle, kickIdle, withReplay, idleReady, layerLog, lateSettled, onGate, fireGate, gateFired } from './src/boot-layers.js';
import { booting, afterBoot } from './src/boot-gate.js';

// 2 · 3층 모듈: 받은 것은 lazy[이름] 에 (설정 창 · 채팅 바뀜 리스너 · 콘솔이 아직 안 받은 모듈을 부르면 아무 일도 하지 않아요 — 받으면 지금 상태로 한 번 시작)
const lazy = {};
const retoneAll = () => lazy.tone?.retoneAll();   // 서랍 · 팝업 미리보기 톤 맞춤 (tone.js 가 2층에 붙기 전엔 맞출 글도 없어요)
// 4.1.2: 설정 창(panel.js 와 거기에만 딸린 모듈 24개 · 310KB)은 설정 창을 처음 열 때 불러온다 — 시작할 때 읽는 모듈 64 → 40개.
let panelApi = null, panelLoading = null;
// 못 불러오면 기억을 지워 다음에 누를 때 다시 부른다 (실패한 약속을 붙들고 있으면 새로고침 전까지 서랍이 빈 채였다)
// 1.1.6 설정 창(.salty-panel) 규칙은 첫 장 · 전체 장에 없고 src/panel.gen.css 에만 있어요 — 창을 만들기 전에 그 시트까지 받아요(못 받아도 창은 열어요)
const loadPanel = () => panelLoading ||= Promise.all([import('./src/panel.js'), panelCssReady()]).then(([api]) => (panelApi = api), (error) => { panelLoading = null; throw error; });
const panelFailed = () => toastr.warning('설정 창을 못 불러왔어요. 다시 누르거나 새로고침해 주세요.', 'Blue Lemonade');
const refreshPanels = (changes) => panelApi?.refreshPanels(changes); // 아직 안 불러왔으면 그려진 창도 없다
import { setFeatureHooks } from './src/features.js';
import { startThemeSettingsSync } from './src/settings-sync.js';
import { preloadPreviewCss, panelCssReady, scheduleSplitCss, loadSplitCss, splitCssReady, loadCompatCss, restorePreviewRules, deferredPreviewRuleCount, startMenuOpenMark, startAnchorGate, deferPanelHasRules, panelHasRuleCount, panelCssEnabled } from './src/lite.js';

function mountDrawer() {
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!host || document.getElementById('salty-drawer')) return;
    const drawer = document.createElement('div');
    drawer.id = 'salty-drawer';
    drawer.className = 'inline-drawer';
    // 다른 확장들과 같은 머리 모양: 속찬 레몬 + 이름 — 판 알약 · ⓒ 는 3층(version-pill.js)이 붙여요 (1.0.0 바탕에서 되살림)
    drawer.innerHTML = `
        <div class="inline-drawer-toggle inline-drawer-header">
            <b><i class="fa-solid fa-lemon"></i><span>Blue Lemonade</span></b>
            <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
        </div>
        <div class="inline-drawer-content"></div>`;
    host.prepend(drawer);
    // 미리보기 CSS 는 서랍을 펼 때 되돌린다 (lite.js) — 실리태번의 토글 핸들러보다 먼저 받게 capture 로
    drawer.querySelector('.inline-drawer-toggle').addEventListener('click', ()=>{restorePreviewRules();}, { capture: true });
    drawer.querySelector('.inline-drawer-toggle').addEventListener('click', () => setTimeout(retoneAll, 400)); // 서랍 미리보기도 톤 맞춤
    // 4.1.2: 서랍 속 설정 창은 처음 펼칠 때 만든다 — 닫힌 서랍 안에 시작할 때마다 통째로 그리고(버전 · 확장 기능 상태가 올 때마다 다시)
    // 미리보기 크기까지 재던 것 (폰 리그 시작 한 번에 0.45초). 실리태번의 토글 핸들러보다 먼저 받게 capture 로.
    const ensurePanel = async () => {
        const content = drawer.querySelector('.inline-drawer-content');
        if (!content || drawer._blMounting) return;
        const existing = content.querySelector('.salty-panel');
        if (existing) { existing._resetComparison?.(getSettings()); return; }
        drawer._blMounting = true;
        try {
            const { mountPanel } = await loadPanel();
            if (!content.querySelector('.salty-panel')) mountPanel(content, { onFullscreen: () => openPopup(true) });
        } catch (error) { console.error('[Blue Lemonade] 설정 창을 불러오지 못했어요', error); panelFailed(); }
        finally { drawer._blMounting = false; }
    };
    drawer._blEnsurePanel = ensurePanel;
    drawer.querySelector('.inline-drawer-toggle').addEventListener('click', ()=>{ensurePanel();}, { capture: true });
}

async function openPopup(fullscreen = false) {
    restorePreviewRules();
    fireGate('drawer');
    const ctx = SillyTavern.getContext();
    let api;
    try { [api] = await Promise.all([loadPanel(), splitCssReady().catch(() => null)]); } catch (error) { console.error('[Blue Lemonade] 설정 창을 불러오지 못했어요', error); panelFailed(); return; }   // 1.0.0 두 장 빌드: 설정 창 CSS 는 둘째 장 — 같이 기다려요
    const { mountPanel, unmountPanel, setPanelFullscreen } = api;
    const wrap = document.createElement('div');
    wrap.style.textAlign = 'left';
    const panel = mountPanel(wrap, { popup: true });
    const dialog = bindSettingsDialog(panel);

    setTimeout(retoneAll, 400);
    try {
        await ctx.callGenericPopup(wrap, ctx.POPUP_TYPE.TEXT, '', { wide: true, allowVerticalScrolling: true, okButton: false, onOpen: popup => {
            dialog.opened(popup);
            setPanelFullscreen(panel, fullscreen);
        } });
    } finally { dialog.closed(); unmountPanel(panel); refreshPanels(); }
}

function addMenuItem() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu || document.getElementById('salty-menu-item')) return;
    const item = document.createElement('div');
    item.id = 'salty-menu-item';
    item.className = 'list-group-item flex-container flexGap5 interactable';
    item.tabIndex = 0;
    // 옆 줄들과 같은 속찬 FA 레몬 — 20px 칸 안에서 크기·높이가 맞음
    item.innerHTML = `<div class="fa-fw fa-solid fa-lemon extensionsMenuExtensionButton"></div><span>Blue Lemonade</span>`;
    item.addEventListener('click', () => openPopup());
    menu.appendChild(item);
    // 7.2.1 요술봉의 「화면 모드」 항목은 뺐다 (사용자 요청) — 어디서도 화면 모드를 열지 않는다
}

// 테마는 가능한 한 빨리 (깜빡임 줄이기)
setFeatureHooks({ applyAll, refreshPanels }); // 켤 때만 불러오는 기능이 설정 적용 · 창 다시 그리기를 부를 수 있게 (3.1.0)
// 7.0.2 테마 설정(salty) 기기 간 합치기 — 탭이 오래 숨었다 돌아올 때 서버 값과 세 갈래로 합친다 (보관함이 다른 기기의 옛 탭 저장에 사라지지 않게)
startThemeSettingsSync({ getSalty: () => SillyTavern.getContext().extensionSettings?.salty, save: saveSettings, after: () => { invalidateSettings(); applyAll(); refreshPanels(); } });   // 9.0.2 합친 값은 제자리 — 정리 메모를 먼저 비운다 (settings.js)
// 언어가 한국어(ko)인데 표가 빈 브라우저: 실리태번 공식 ko-kr.json 을 이어요
try {
    const ko = /^ko(?:[-_]|$)/i.test(String(SillyTavern.getContext().getCurrentLocale?.() ?? ''));
    if (ko) import('./src/ko-locale-bridge.js').then(m => m.startKoLocaleBridge()).catch(error => console.warn('[Blue Lemonade] 한국어 표', error));
} catch { /* 언어를 못 읽으면 그대로 */ }
// 5.3.4: 적용이 죽어도 아래 서랍 · 메뉴는 붙게 — 예전에는 값 하나가 깨지면 설정 창까지 안 떠 고칠 길이 없었다
try { applyAll(); } catch (error) { console.error('[Blue Lemonade] 시작할 때 설정 적용', error); }

// 콘솔·테스트용 (streamFadeState 는 streamfade.js 가 2층에 붙은 뒤부터 값이 있어요)
window.Salty = { gate: name => fireGate(name), module: liveModule, modules: liveModuleNames, ensureDrawerPanel: () => document.getElementById('salty-drawer')?._blEnsurePanel?.(), getSettings: () => getSettings(), themeOn: () => themeEnabled(getSettings()), applyAll, refreshPanels, openPopup, restorePreviewRules, deferredPreviewRuleCount, panelHasRuleCount, panelCssEnabled, streamFadeState: () => lazy.streamfade?.streamFadeState() ?? null, bootLayers: { idleReady, kickIdle, log: layerLog } };

// 실리태번 판 호환: 시작 함수 하나가 던져도(실리태번이 이름 · DOM 을 바꾼 판) 서랍 · 메뉴 · 나머지 기능 · 아래 감시와 안내는 그대로 시작한다.
//   예전에는 하나가 던지면 그 뒤가 전부 안 붙었다(테마 런타임은 started 표시가 이미 서 있어 다시 시도도 안 했다).
const startSafe = (name, start) => { try { return start(); } catch (error) { console.error(`[Blue Lemonade] 시작하지 못했어요(${name})`, error); } };
// [이름, 받기, 시작] — 받기는 같은 층 안에서 한꺼번에, 시작은 표 차례대로(예전 시작 차례 그대로). 하나가 못 받거나 던져도 나머지는 그대로 시작해요
//   시작이 약속을 돌려주면(로어북 연결 점검처럼 안에서 기다림) 그 끝까지(늦어도 3초) 이 층 다시 알림 창을 열어 둬요
// 표의 넷째 칸 = 문(drawer · input · press): 그 문을 처음 쓸 때만 받는 모듈(boot-layers onGate)
async function startLayer(layer, table) {
    const later = table.filter(e => e[3] && !gateFired(e[3]));
    if (later.length) {
        const byGate = new Map();
        for (const e of later) (byGate.get(e[3]) || byGate.set(e[3], []).get(e[3])).push(e);
        for (const [gate, list] of byGate) onGate(gate, () => { withReplay(`문 ${gate}`, () => startLayer(layer, list)).catch?.(() => {}); });
        table = table.filter(e => !later.includes(e));
        if (!table.length) { layerLog.push([layer, 'started', 0]); return; }
    }
    const loaded = await Promise.allSettled(table.map(([, load]) => load()));
    const running = [];
    // 3층(덮개가 걷힌 뒤 쉴 때 · 처음 쓸 때 · 3층 표의 문)은 모듈을 하나씩 시작하고 사이사이 한 박자 쉬어요 — 예전엔 받은 모듈 전부를 한 작업에서 시작해
    //   첫 화면 뒤 「조용해짐」 구간에 긴 작업 하나로 화면을 잡았어요(누름 · 입력이 그 사이에 끼어들 수 있게). 차례 · 시작 함수는 그대로예요.
    //   2층은 덮개가 있든 없든(테마를 나중에 켬 · 덮개 없는 옛 실리태번 · 2층 표의 문) 예전처럼 한 작업에서 — 첫 화면 표식이 한 프레임에 모두 맞게
    const spread = layer === 3;
    for (const [i, [name, , start]] of table.entries()) {
        const result = loaded[i];
        if (result.status === 'rejected') { console.warn(`[Blue Lemonade] 시작하지 못했어요(${name})`, result.reason); continue; }
        if (spread && i) await new Promise(resolve => setTimeout(resolve, 0));
        startSafe(name, () => { const ran = start(result.value); if (ran && typeof ran.then === 'function') running.push(Promise.resolve(ran).catch(error => console.warn(`[Blue Lemonade] 시작하지 못했어요(${name})`, error))); });
    }
    if (running.length) await Promise.race([Promise.allSettled(running), new Promise(resolve => setTimeout(resolve, 3000))]);
    layerLog.push([layer, 'started', table.length]);
}
// 2층(첫 프레임 뒤 · 시작 덮개 아래) — 테마 화면이 켜져 있을 때. 채팅 · 메뉴 모양 감시라 첫 화면 전에 붙어야 모양이 한 번에 맞아요
const FRAME_LAYER = [
    ['startAssetWatcher', () => import('./src/assets.js'), m => { lazy.assets = m; m.startAssetWatcher(); }],
    ['startCurrentMark', () => import('./src/current.js'), m => { m.startCurrentMark(); }],
    ['startDangerMark', () => import('./src/danger.js'), m => { m.startDangerMark(); }],
    ['startNumberWidth', () => import('./src/num-width.js'), m => { m.startNumberWidth(); }, 'drawer'],
    ['startGroupGrid', () => import('./src/group-grid.js'), m => { m.startGroupGrid(); }, 'drawer'],
    ['startIconTextMark', () => import('./src/icon-text.js'), m => { m.startIconTextMark(); }],
    ['startGutterWatch', () => import('./src/gutter.js'), m => { m.startGutterWatch(); }],
    ['startCardInk', () => import('./src/cardink.js'), m => { m.startCardInk(); }],
    ['startInlineTone', () => import('./src/tone.js'), m => { lazy.tone = m; m.startInlineTone(); }],
    ['startStreamFade', () => import('./src/streamfade.js'), m => { lazy.streamfade = m; m.startStreamFade(); }],
    ['classifyAll', () => import('./src/assets.js'), m => { m.classifyAll(); }],
];
// 테마 화면 켬과 상관없는 2층 — 가운데 서랍을 연 뒤 메시지 전부를 다시 계산하던 실리태번 :has() 규칙 고침
const BOOT_FRAME = [
    ['rebaseBodyHasRules', () => import('./src/st-has-anchor.js'), m => { afterBoot(() => m.rebaseBodyHasRules()); }],
];

jQuery(() => {
    // 6.9.5 첫 실행 안내 · 7.2.6 「쓰던 테마가 있어요」 (first-run.js — 조건이 맞을 때만 받아요)
    const later = (fn, ms) => { const go = () => setTimeout(fn, ms); try { const { eventSource, event_types } = SillyTavern.getContext(); if (document.getElementById('loader')) eventSource.once(event_types.APP_READY, go); else go(); } catch { go(); } };
    if (FRESH_SETTINGS) {
        later(() => import('./src/first-run.js').then(m => m.openFirstRunWhenFree()).catch(error => console.warn('[Blue Lemonade] 처음 설정 안내', error)), 900);
    }
    // 1층 — 서랍 · 메뉴 입구와 CSS 바로잡기(:has 미루기 · 메뉴 열림 표식)는 바로
    startSafe('loadCompatCss', () => { if (!loadCompatCss()) setTimeout(() => startSafe('loadCompatCss', loadCompatCss), 1500); });   // 1.0.0 다른 브라우저 · 폭 규칙은 조건이 맞을 때만 (src/compat-css.js)
    // 11-03: 3층 뒤 쉴 때 서랍 문 → 늦은 애드온 → 누름 문 → 남은 글꼴 조각(fonts.js) 차례로(처음 여는 서랍이 떠안던 것)
    const idleLater = fn => { if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 4000 }); else setTimeout(fn, 1500); };
    // 글꼴 조각(fonts.js loadRemainingFaces): 안 받은 조각이 남아 있으면 그 글꼴을 쓰는 글 전부가 「받는 중 대체」라, 다른 글꼴이 받힐 때마다(설정 서랍 첫 열기의 실리태번 고정폭 글꼴) 긴 채팅 전체를 다시 배치했어요 — 쉴 때 다 받아 두면 그 뒤엔 없어요
    const warmDrawers = () => { fireGate('drawer', { cascade: false }); idleLater(() => { loadRemainingFaces(); }); };
    startSafe('scheduleSplitCss', () => { scheduleSplitCss({ after: idleReady, then: warmDrawers }); });   // 11-03: 3층 뒤 쉴 때 둘째 장 → 서랍 문 모듈(처음 여는 서랍이 떠안던 것) // 9.0.1 --split 빌드면 첫 화면에 안 쓰는 CSS(src/style-lazy.gen.css)를 쉴 때 (lite.js · 기본 한 장 빌드면 할 일 없음)
    startSafe('deferPanelHasRules', () => { deferPanelHasRules(); }); // 서랍 · 팝업 전용 :has() 규칙은 서랍 · 팝업이 열려 있을 때만 (lite.js, 2.8.4)
    startSafe('startMenuOpenMark', () => { startMenuOpenMark(); }); // ··· 메뉴가 열린 메시지에 bl-menu-open (style.css 의 :has() 대신, lite.js)
    startSafe('startAnchorGate', () => { startAnchorGate(); });   // ≡ · ✦ 메뉴가 열려 있을 때만 입력판에 앵커 이름 (2.9.4, lite.js)
    startSafe('mountDrawer', () => { mountDrawer(); });
    // 확장 서랍 · ✦ 메뉴를 여는 순간 설정 창 코드 · 미리보기 CSS · 둘째 장 · 3층을 당겨요
    for (const id of ['extensions-settings-button', 'extensionsMenuButton']) for (const type of ['pointerdown', 'click']) document.getElementById(id)?.addEventListener(type, () => { loadPanel().catch(() => {}); preloadPreviewCss(); loadSplitCss(); kickIdle('서랍'); fireGate('drawer'); }, { capture: true, passive: true });
    // 상단 서랍 아이콘을 눌러도 둘째 장을 붙여요
    for (const type of ['pointerdown', 'click']) document.getElementById('top-settings-holder')?.addEventListener(type, e => { if (booting()) return; loadSplitCss(); kickIdle('서랍'); fireGate('drawer'); }, { capture: true, passive: true });   // 늦은 애드온(재작성 · 한글화 패널 · 모델 전환)도 처음 쓸 때
    startSafe('addMenuItem', () => { addMenuItem(); });
    afterFirstFrame(() => withReplay('2층', () => startLayer(2, BOOT_FRAME)));
    // 1.0.0 사용 모드 되살림: 확장만 · 테마 끔일 때의 판 불투명 · 테마 클래스 지킴이 · 실리태번 설정 되돌리기 알림 (src/theme-off.js — 시작 그래프 밖)
    whenIdle('테마 끔 보정', () => import('./src/theme-off.js').then(m => m.startThemeOff()).catch(error => console.warn('[Blue Lemonade] 테마 끔 보정', error)));
    let themeRuntimeStarted = false;
    const startThemeRuntime = () => {
        if (themeRuntimeStarted || !themeEnabled(getSettings())) return;
        themeRuntimeStarted = true;
        startSafe('startCompactLayout', () => { startCompactLayout(); });   // 1층: 입력판 · 서랍 · 퀵 리플라이 배치
        // 2층 다시 알림 창은 켜 둔 기능 모듈(features.js · apply.js 가 첫 프레임 뒤 받음)의 시작까지 덮어요
        afterFirstFrame(() => withReplay('테마 2층', async () => { await startLayer(2, FRAME_LAYER); await lateSettled(); }));
    };
    $(document).on('change', 'input[data-toggle="chat.toneInline"], input[data-toggle="chat.unifyInline"]', () => setTimeout(retoneAll, 50));
    startSafe('classifyOnChatChanged', () => {
        const { eventSource, eventTypes, event_types = eventTypes } = SillyTavern.getContext();   // event_types 는 실리태번이 옛 이름으로 표시해 둔 것 — 빠진 판이면 새 이름으로
        eventSource.on(event_types.CHAT_CHANGED, () => setTimeout(() => lazy.assets?.classifyAll(), 300));   // 그림 분류(assets.js)가 2층에 붙기 전이면 붙을 때 전체를 한 번 분류해요
    });
    startThemeRuntime();
    // 9.0.4: 테마가 아직 꺼져 있을 때만 body class 를 봐요(공용 감시 허브) — 한 번 시작하면 끊어요(예전엔 시작 뒤에도 class 가 바뀔 때마다 불렀어요)
    if (!themeRuntimeStarted) { const offStart = watchDom(document.body, { attributes: ['class'], name: '테마 켜기 기다림' }, () => { startThemeRuntime(); if (themeRuntimeStarted) offStart(); }); }
    // 5.7.5 실리태번 「모델 추론 요청」 · API · 공급자가 바뀌면 지난 추론 숨기기 클래스만 다시 (프리셋을 바꿀 때도 실리태번이 input 을 쏜다 — jQuery trigger 라 jQuery 로 받는다)
    $(document).on('input change', '#openai_show_thoughts, #main_api, #chat_completion_source', syncReasoningOff);
    try { const { eventSource, event_types } = SillyTavern.getContext(); if (event_types.SETTINGS_LOADED) eventSource.on(event_types.SETTINGS_LOADED, syncReasoningOff); } catch { /* 이벤트가 없으면 시작 때 applyAll 값 그대로 */ }
    // 실리태번 쪽 설정이 바뀌면 설정 점검을 다시
    let refreshTimer = null;
    $(document).on('change input', '#chat_display, #hideChatAvatarsEnabled, #customCSS, #stream_fade_in', (event) => {
        // 5.1.2: 커스텀 CSS 를 치는 동안(input)은 그 보고서가 보이는 화면(채팅 › 기타)일 때만 — 400ms 마다 설정 창 전체를 다시 그렸다. 다 치고 나면(change) 그대로
        if (event.type === 'input' && event.target.id === 'customCSS' && !panelApi?.panelShows('chat', 'etc')) return;
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(refreshPanels, 400);
    });
});

scheduleIdle();
