// 자동화 입구(window.Salty.module) — 검사 도구가 테마 모듈을 「같은 인스턴스」로 받는 길. 사용자 화면은 안 써요.
const LIVE_MODULES = {
    'settings': () => import('./settings.js'),
    'settings-search': () => import('./settings-search.js'),
    'settings-differences': () => import('./settings-differences.js'),
    'settings-editor': () => import('./settings-editor.js'),
    'palettes': () => import('./palettes.js'),
    'fonts': () => import('./fonts.js'),
    'usage-mode': () => import('./usage-mode.js'),
    'first-run': () => import('./first-run.js'),
    'qrfind': () => import('./qrfind.js'),
    'qr-shelf': () => import('./qr-shelf.js'),
    'colorpick': () => import('./colorpick.js'),
    'custompalette': () => import('./custompalette.js'),
};
export const liveModuleNames = () => Object.keys(LIVE_MODULES);
export function liveModule(name) {
    const key = String(name ?? '').replace(/^src\//, '').replace(/\.js$/, '');
    const load = LIVE_MODULES[key];
    return load ? load() : Promise.reject(Error(`[Blue Lemonade] 살아 있는 입구에 없는 모듈: ${key}`));
}
