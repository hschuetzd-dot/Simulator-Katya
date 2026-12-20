let app,
  active = false;
function supports(v) {
  return !!app && typeof app.isVersionAtLeast === 'function' && app.isVersionAtLeast(v);
}
export function telegram(back, resize) {
  function init() {
    const t = window.Telegram?.WebApp;
    if (!t || t.platform === 'unknown' || app) return;
    app = t;
    try {
      app.ready?.();
      app.expand?.();
      if (supports('6.1')) app.BackButton?.onClick?.(back);
      const safe = () => {
        if (supports('8.0'))
          for (const k of ['top', 'bottom', 'left', 'right']) {
            const n = (app.safeAreaInset?.[k] || 0) + (app.contentSafeAreaInset?.[k] || 0);
            document.documentElement.style.setProperty('--' + k[0], `max(env(safe-area-inset-${k}), ${n}px)`);
          }
        resize();
      };
      app.onEvent?.('viewportChanged', safe);
      if (supports('8.0')) {
        app.onEvent?.('safeAreaChanged', safe);
        app.onEvent?.('contentSafeAreaChanged', safe);
      }
      safe();
      playing(active);
    } catch {}
  }
  init();
  document.querySelector('#tgsdk').addEventListener('load', init, { once: true });
}
export function playing(value) {
  active = value;
  try {
    if (supports('6.1')) value ? app.BackButton?.show?.() : app.BackButton?.hide?.();
    if (supports('7.7')) value ? app.disableVerticalSwipes?.() : app.enableVerticalSwipes?.();
  } catch {}
}
export function vibrate() {
  try {
    if (supports('6.1')) app.HapticFeedback?.impactOccurred?.('light');
    else navigator.vibrate?.(9);
  } catch {}
}
export async function full() {
  try {
    if (supports('8.0') && app.requestFullscreen)
      app.isFullscreen ? app.exitFullscreen?.() : app.requestFullscreen();
    else if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    return true;
  } catch {
    return false;
  }
}
