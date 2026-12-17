/**
 * Service worker registration — a classic script, deliberately outside the
 * ES module graph: even if the app itself fails to load, updates still flow.
 */
(function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;

  // A new version took over (not the very first install): reload to run it.
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController || reloading) return;
    reloading = true;
    location.reload();
  });

  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then(function (registration) {
      // Installed PWAs can stay open for days: check again when brought back.
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') registration.update().catch(function () {});
      });
    })
    .catch(function () {
      /* offline support is a bonus, never a blocker */
    });
})();
