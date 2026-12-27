import { frameReady, trackLate } from './boot-layers.js';
// 선택 기능은 첫 프레임 뒤에 받아요. 끄면 모듈이 듣기와 화면을 정리해요.
// 겹치는 성능 기능은 설치된 다른 확장에 맡겨요.

const modules = {};
let hooks = { applyAll: null, refreshPanels: null };


/** index.js 가 채움 (apply.js · panel.js 를 여기서 불러오면 서로 물림) */
export function setFeatureHooks(next) {
    hooks = next;
}
// 첫 프레임 뒤에 받아요. 겹친 적용은 호출 순서대로 끝나 마지막 설정이 남아요.
const load = (name, url) => (modules[name] ??= trackLate(frameReady.then(() => import(url))).catch((error) => {
    delete modules[name];
    console.warn(`[Blue Lemonade] ${name} 기능을 불러오지 못했어요`, error);
    return null;
}));


/** apply.js applyAll 끝에서 부른다 */
export function syncFeatures(s) {
    const on = !!s.enabled;
    if (on || modules.appearance) load('appearance', './chat-appearance.js').then(m => {
        if (!m) return;
        m.syncAppearanceSheet(on); m.bindDeviceChanges(hooks);
        if (!modules.appearanceReady) { modules.appearanceReady = true; hooks.applyAll?.(); }
    });
    // 9.0.2 들여쓰기 · 대사 줄 · 에셋 줄바꿈(typography.js 와 대사 감싸기 묶음 약 50KB)은 채팅 본문용이라 2층으로
    if (on || modules.typography) load('typography', './typography.js').then(m => m?.syncTypography(on));
    const qx = on, q = s.quick || {};
    // 1.1.2 입력칸 높이 고정 · 자동 수정 밑줄 끄기 (input-box.js, 기본 꺼짐 — 스타일 · 속성뿐이라 제로에서도 받아요)
    const box = qx && s.inputBox || {}, boxOn = box.hold === true || box.noCorrect === true;
    if (boxOn || modules.inputbox) load('inputbox', './input-box.js').then(m => m?.syncInputBox(box));
    // 1.1.2 퀵 리플라이 줄 접기 (addons/qrtoggle, 기본 꺼짐)
    const qrFold = qx && q.qrFold === true;
    if (qrFold || modules.qrfold) load('qrfold', './addons/qrtoggle/index.js').then(m => m?.syncQrToggle(qrFold));
    // 6.6.5 다른 확장 · 실리태번의 두꺼운 알약 · 동그라미 글자 버튼을 얇은 둥근 네모로 (큰 알약이 무거워 보이던 것)
    const squared=on&&s.squareButtons!==false;
    if(squared||modules.squared)load('squared','./squared-buttons.js').then(m=>m?.syncSquaredButtons(squared));
    // 3.2.0 화이트 · 나이트 자동 (automode.js — 켤 때만 받아요 · 1.0.0 되살림)
    const auto = on && !!s.auto?.on;
    if (auto || modules.auto) load('auto', './automode.js').then(m => m?.syncAutoMode(auto, hooks));
    // 1.9.9 상태창 날씨 창구가 테마보다 늦게 서면(그 확장은 첫 화면 뒤 한가할 때 실려요) 「트래커 따라」가 끔으로 남지 않게 한 번 다시 적용해요
    const weatherChat = s.chat;
    const weather = on && !!weatherChat?.weather && weatherChat.weather !== 'off';
    if (weather || modules.weather) load('weather', './weather.js').then(m => m?.syncWeather(weather, weatherChat));
    // 6.6.9 글자색 대비 맞추기: 메시지에 적힌 글자색이 바탕에 묻히면 밝기만 옮겨 보여 준다 (ink-contrast.js — 끄면 덧씌운 표시를 모두 뗀다)
    const ink = on && s.chat?.inkContrast !== false;
    if (ink || modules.inkcontrast) load('inkcontrast', './ink-contrast.js').then(m => m?.syncInkContrast(ink));
    // 3.5.1 새로고침 첫 화면 파일 (user.css 에 줄이 있을 때만 씀 — splash.js · 1.0.0 되살림)
    load('splash', './splash.js').then(m => m?.syncSplash(s, () => hooks.refreshPanels?.()));
    // 캐릭터별 스타일: 이어 둔 캐릭터가 있을 때만. 입혀 둔 동안 바꾼 모습은 그 스타일에 적음
    const chars = Object.keys(s.charStyles || {}).length > 0 || !!s.activeStyle;
    if (on && (chars || modules.charstyle)) {
        load('charstyle', './charstyle.js').then((m) => {
            if (!m) return;
            m.startCharStyles(hooks.applyAll, hooks.refreshPanels);
            if (s.activeStyle) m.noteChange();
        });
    }
}
/** 설정 창이 캐릭터 연결을 바꾼 뒤: 모듈을 불러와 지금 채팅에 맞춤 */
export async function charStyleModule() {
    const m = await load('charstyle', './charstyle.js');
    m?.startCharStyles(hooks.applyAll, hooks.refreshPanels);
    return m;
}

/** 시험용: 불러온 모듈 */
export function featureModule(name) {
    return modules[name] ?? null;
}
