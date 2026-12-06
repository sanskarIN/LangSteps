"use strict";
/** Resolve the worker relative to its script, supporting nested and root pages. */
(() => {
    if (!('serviceWorker' in navigator) || !window.isSecureContext)
        return;
    const script = document.currentScript;
    if (!(script instanceof HTMLScriptElement))
        return;
    const worker = new URL('../sw.js', script.src);
    const scope = new URL('./', worker);
    window.addEventListener('load', () => {
        void navigator.serviceWorker.register(worker.href, { scope: scope.href }).catch(() => {
            // Learning remains available online if registration is denied.
        });
    });
})();
