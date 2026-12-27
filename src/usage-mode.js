// 이 판은 「테마 + QR」 하나만 있어요 — 내장 확장 · 도구 · 다른 사용 모드는 코드째 걷어냈어요.
export const USAGE_MODE = 'look';
export const themeEnabled = s => s.enabled !== false;
/** 그리는 값: 걷어낸 기능의 저장값이 남아 있어도 꺼진 것으로 봐요(저장값은 그대로 둬요) */
export function lookView(s) {
    const off = (o, key = 'on') => ({ ...(o || {}), [key]: false });
    return { ...s, deus: off(s.deus), fruitTypography: off(s.fruitTypography),
        chat: { ...(s.chat || {}), weather: s.chat?.weather === 'tracker' ? 'off' : s.chat?.weather, demSkin: false, demInk: false, triangleFold: false, mesPins: [] } };
}
/** 걷어낸 기능의 설정 경로인가 — 설정 찾기 · 변경한 설정에서 빼요 */
const GONE = ['addons', 'addonUI', 'wordTools', 'captureTools', 'deus', 'sceneSound', 'reader', 'onehand', 'replyNotify', 'bgWindow', 'searchAi', 'logCopy', 'multiAvatar', 'usageMode', 'updateCheck',
    'syncWatch', 'longpressHelp', 'koUi', 'headSwitchRows', 'fruitTypography', 'promptFolders', 'chatOrganizer', 'promptSaves', 'presetFolders', 'apiStatus', 'promptLink', 'fonts.mb', 'lookV',
    'chat.demSkin', 'chat.demFold', 'chat.demInk', 'chat.demInkMode', 'chat.demGlow', 'chat.unifyRegex', 'chat.regexIcons', 'chat.markerTone', 'chat.triangleFold', 'chat.mesPins', 'chat.selectPop', 'chat.colorPop', 'chat.numComma',
    'chat.webSearchMarks', 'chat.showMoreAuto', 'chat.lazyAvatars', 'chat.searchIme', 'chat.codePlain', 'chat.worldInfoLight', 'chat.chatLight', 'chat.personaDefer', 'chat.glossFold', 'chat.noteCarry', 'chat.backClose',
    'chat.solaStyle', 'chat.emptyGuard', 'chat.replyTop', 'chat.sentTokens', 'chat.dialogueOnly', 'chat.weatherTrackerSkip'];
export const gonePath = path => { const p = String(path || ''); return p.startsWith('chat.mb') || p.startsWith('@mb:') || (p.startsWith('quick') && p !== 'quick.qrFold') || GONE.some(head => p === head || p.startsWith(head + '.')); };
// 7.7.4 볼록 단추 표식(7.8.6 볼록 두께는 걷어냄 — 지금은 css/90-press.css · 91-switch-knob · 전개 지시 끌기 그림자가 이 표식을 씀): 테마가 켜져 있으면(확장만 모드 포함) <html data-bl-puffy> 의 값 light | dark — 두께 색을 고르는 데만 쓴다.
//   테마를 끄면 null(속성 없음 = 규칙 0). 시험 tools/tests/press-flat.mjs. 예전에 저장된 puffyButtons 값은 읽지 않는다
export const puffyMode = (s, mode) => s.enabled !== false ? (mode === 'dark' ? 'dark' : 'light') : null;

// Only owned checkbox colors are exposed outside the theme; host controls never use these names.
export function checkboxTokens(vars, enabled) {
    if (!enabled) return {};
    // 7.7.9 체크박스 A3 는 선(line) · 포인트 면(accent) · 꺽쇠(ink) 세 색만 쓴다 (면 · 그림자 · 비활성 면 없음)
    return Object.fromEntries([
        ['line', 'line'], ['accent', 'accent'], ['ink', 'on-accent'],
    ].map(([name, source]) => [`--bl-checkbox-${name}`, vars[`--salty-${source}`]]));
}
