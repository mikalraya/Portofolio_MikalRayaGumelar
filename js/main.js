/* =========================================================================
   BOOT — apps first (the router needs project data), then the OS.
   Each step is isolated so one failure can't take the rest down.
   ========================================================================= */
(function () {
  'use strict';
  const PF = window.PF;
  const steps = [
    ['spinners', () => PF.ui.initSpinners()],
    ['i18n', () => PF.ui.applyI18n()],
    ['apps', () => PF.apps.init()],
    ['os', () => PF.os.init()],
  ];
  steps.forEach(([name, fn]) => {
    try { fn(); } catch (err) { console.error(`[portfolio] ${name} failed:`, err); }
  });
})();
