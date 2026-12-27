// 이 확장의 판 번호 — 설정 창 제목 · 진단이 써요
let version = '';
let loading = null;

/** 실리태번이 시작할 때 읽어 둔 이 확장의 manifest (getExtensionManifest 가 없는 옛 판 · 못 찾으면 null) */
function knownManifest() {
    try {
        const folder = decodeURIComponent(new URL('..', import.meta.url).pathname.split('/').filter(Boolean).at(-1) || '');
        const manifest = globalThis.SillyTavern?.getContext?.()?.getExtensionManifest?.(folder);
        return manifest?.version ? manifest : null;
    } catch { return null; }
}

/** manifest.json 의 버전 (한 번만 읽는다). 7.7.4: 실리태번이 이미 읽어 둔 manifest 가 있으면 그 판 — 시작할 때 같은 파일을 한 번 더 받지 않는다 */
export function loadVersion() {
    const read = () => {
        const known = knownManifest();
        if (known) return Promise.resolve(known);
        return fetch(new URL('../manifest.json', import.meta.url), { cache: 'no-store' })
            .then(res => { if (!res.ok) throw new Error('manifest unavailable'); return res.json(); });
    };
    loading ??= read()
        .then((manifest) => { version = String(manifest?.version || ''); return version; })
        .catch(() => { loading = null; return ''; });
    return loading;
}

/** 화면에 적는 판 글자('1.0.0') */
export function currentVersion() {
    return version || String(knownManifest()?.version || '');
}
