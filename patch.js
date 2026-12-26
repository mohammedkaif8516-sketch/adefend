#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'index.html',
    marker: 'id="rotate-overlay"',
    edits: [
      {
        search: '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">',
        replace: '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">'
      },
      {
        search: '        <!-- === ANCHOR: HTML_TOP_CONTROLS_END === -->',
        replace:
          '        <button id="btn-pause-toggle" class="iron-btn" type="button" aria-pressed="false" title="Pause / Resume">\n' +
          '          <span class="btn-icon" aria-hidden="true">\n' +
          '            <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor">\n' +
          '              <rect x="5" y="4" width="3.5" height="12" rx="1"/>\n' +
          '              <rect x="11.5" y="4" width="3.5" height="12" rx="1"/>\n' +
          '            </svg>\n' +
          '          </span>\n' +
          '          <span id="label-pause" class="btn-label">Pause</span>\n' +
          '        </button>\n' +
          '        <button id="btn-fullscreen-toggle" class="iron-btn" type="button" title="Play Fullscreen (Landscape)">\n' +
          '          <span class="btn-icon" aria-hidden="true">\n' +
          '            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7">\n' +
          '              <path d="M3.5 7.5V3.5h4M12.5 3.5h4v4M16.5 12.5v4h-4M7.5 16.5h-4v-4"/>\n' +
          '            </svg>\n' +
          '          </span>\n' +
          '          <span class="btn-label">Fullscreen</span>\n' +
          '        </button>\n' +
          '        <!-- === ANCHOR: HTML_TOP_CONTROLS_END === -->'
      },
      {
        search:
          '      <div class="dock-head">\n' +
          '        <span class="dock-title">Defenders</span>\n' +
          '        <span id="dock-hint" class="dock-hint">Tap a hero, then tap meadow to deploy</span>\n' +
          '      </div>',
        replace:
          '      <div class="dock-head">\n' +
          '        <span class="dock-title">Defenders</span>\n' +
          '        <span id="dock-hint" class="dock-hint">Tap a hero, then tap meadow to deploy</span>\n' +
          '        <button id="btn-dock-collapse" class="iron-btn dock-collapse-btn" type="button" aria-expanded="true" title="Collapse / Expand Defenders Bar">▾</button>\n' +
          '      </div>'
      },
      {
        search: '    <!-- === ANCHOR: HTML_HUD_OVERLAYS === -->',
        replace:
          '    <!-- Portrait Rotate Overlay (Phones & Tablets Only) -->\n' +
          '    <div id="rotate-overlay" class="rotate-overlay hidden" role="dialog" aria-modal="true" aria-label="Rotate Device">\n' +
          '      <div class="rotate-card parchment-panel">\n' +
          '        <svg class="rotate-icon" viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2.4">\n' +
          '          <rect x="14" y="6" width="20" height="34" rx="4"/>\n' +
          '          <line x1="21" y1="35" x2="27" y2="35"/>\n' +
          '          <path d="M38 18a14 14 0 0 1 0 12"/>\n' +
          '          <polyline points="35,27 38,30 41,27"/>\n' +
          '        </svg>\n' +
          '        <h2>Rotate your device to play</h2>\n' +
          '        <p>Runes &amp; Ramparts is crafted for landscape view. Your progress is paused safely until you rotate.</p>\n' +
          '        <button id="btn-rotate-fullscreen" class="iron-btn wave-btn" type="button">Play fullscreen</button>\n' +
          '      </div>\n' +
          '    </div>\n' +
          '    <!-- === ANCHOR: HTML_HUD_OVERLAYS === -->'
      }
    ]
  },
  {
    file: 'styles.css',
    marker: '/* MOBILE_LANDSCAPE_OPT */',
    edits: [
      {
        search:
          'html,\n' +
          'body {\n' +
          '  margin: 0;\n' +
          '  padding: 0;\n' +
          '  width: 100%;\n' +
          '  height: 100%;\n' +
          '  overflow: hidden;\n' +
          '  background: var(--bg-deep);\n' +
          '  color: var(--ink-dark);\n' +
          '  font-family: var(--font-sans);\n' +
          '  user-select: none;\n' +
          '  touch-action: none;\n' +
          '}\n\n' +
          '#game-shell {\n' +
          '  position: relative;\n' +
          '  width: 100vw;\n' +
          '  height: 100vh;\n' +
          '  overflow: hidden;\n' +
          '}',
        replace:
          'html,\n' +
          'body {\n' +
          '  margin: 0;\n' +
          '  padding: 0;\n' +
          '  width: 100%;\n' +
          '  height: 100%;\n' +
          '  height: 100dvh;\n' +
          '  overflow: hidden;\n' +
          '  overscroll-behavior: none;\n' +
          '  background: var(--bg-deep);\n' +
          '  color: var(--ink-dark);\n' +
          '  font-family: var(--font-sans);\n' +
          '  user-select: none;\n' +
          '  -webkit-user-select: none;\n' +
          '  -webkit-touch-callout: none;\n' +
          '  touch-action: none;\n' +
          '}\n\n' +
          '#game-shell {\n' +
          '  position: relative;\n' +
          '  width: 100vw;\n' +
          '  height: 100vh;\n' +
          '  height: 100dvh;\n' +
          '  overflow: hidden;\n' +
          '}'
      },
      {
        search: '/* === ANCHOR: CSS_RESPONSIVE === */',
        replace:
          '/* MOBILE_LANDSCAPE_OPT */\n' +
          '.dock-collapse-btn {\n' +
          '  min-width: 40px;\n' +
          '  min-height: 40px;\n' +
          '  padding: 0 8px;\n' +
          '  margin-left: auto;\n' +
          '  font-size: 16px;\n' +
          '}\n\n' +
          '#unit-dock.collapsed .dock-list,\n' +
          '#unit-dock.collapsed .dock-hint {\n' +
          '  display: none;\n' +
          '}\n\n' +
          '#unit-dock.collapsed .dock-head {\n' +
          '  margin-bottom: 0;\n' +
          '}\n\n' +
          '.rotate-overlay {\n' +
          '  position: fixed;\n' +
          '  inset: 0;\n' +
          '  display: flex;\n' +
          '  align-items: center;\n' +
          '  justify-content: center;\n' +
          '  padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));\n' +
          '  background: rgba(18, 22, 19, 0.94);\n' +
          '  z-index: 60;\n' +
          '}\n\n' +
          '.rotate-card {\n' +
          '  position: static;\n' +
          '  width: min(340px, 100%);\n' +
          '  padding: 20px 18px;\n' +
          '  text-align: center;\n' +
          '  display: flex;\n' +
          '  flex-direction: column;\n' +
          '  align-items: center;\n' +
          '  gap: 10px;\n' +
          '}\n\n' +
          '.rotate-icon {\n' +
          '  color: #4f3a23;\n' +
          '}\n\n' +
          '.rotate-card h2 {\n' +
          '  margin: 0;\n' +
          '  font-family: var(--font-serif);\n' +
          '  font-size: 19px;\n' +
          '}\n\n' +
          '.rotate-card p {\n' +
          '  margin: 0;\n' +
          '  font-size: 13px;\n' +
          '  line-height: 1.4;\n' +
          '  color: var(--ink-muted);\n' +
          '}\n\n' +
          '/* Mobile Landscape Optimization (667x375, 844x390, 932x430) */\n' +
          '@media (max-height: 500px) and (orientation: landscape) {\n' +
          '  .iron-bar {\n' +
          '    top: max(4px, env(safe-area-inset-top));\n' +
          '    left: max(6px, env(safe-area-inset-left));\n' +
          '    right: max(6px, env(safe-area-inset-right));\n' +
          '    padding: 3px 6px;\n' +
          '    gap: 4px;\n' +
          '    flex-wrap: nowrap;\n' +
          '    overflow-x: auto;\n' +
          '    -webkit-overflow-scrolling: touch;\n' +
          '  }\n\n' +
          '  .brand-group {\n' +
          '    display: none;\n' +
          '  }\n\n' +
          '  .btn-label {\n' +
          '    display: none;\n' +
          '  }\n\n' +
          '  .res-pill {\n' +
          '    min-height: 32px;\n' +
          '    padding: 2px 7px;\n' +
          '    font-size: 12px;\n' +
          '    flex-shrink: 0;\n' +
          '  }\n\n' +
          '  .iron-btn {\n' +
          '    min-width: 40px;\n' +
          '    min-height: 40px;\n' +
          '    padding: 4px 7px;\n' +
          '    flex-shrink: 0;\n' +
          '  }\n\n' +
          '  .iron-btn.icon-only {\n' +
          '    width: 40px;\n' +
          '    height: 40px;\n' +
          '  }\n\n' +
          '  #rune-bar {\n' +
          '    top: calc(52px + env(safe-area-inset-top));\n' +
          '    left: max(6px, env(safe-area-inset-left));\n' +
          '    padding: 4px 6px;\n' +
          '  }\n\n' +
          '  .rune-bar-head {\n' +
          '    display: none;\n' +
          '  }\n\n' +
          '  .iron-btn.rune-btn {\n' +
          '    min-width: 44px;\n' +
          '    min-height: 40px;\n' +
          '    padding: 2px 5px;\n' +
          '  }\n\n' +
          '  #unit-dock {\n' +
          '    left: max(6px, env(safe-area-inset-left));\n' +
          '    right: calc(54px + env(safe-area-inset-right));\n' +
          '    bottom: max(4px, env(safe-area-inset-bottom));\n' +
          '    padding: 4px 7px;\n' +
          '  }\n\n' +
          '  .dock-head {\n' +
          '    margin-bottom: 3px;\n' +
          '  }\n\n' +
          '  .dock-hint {\n' +
          '    display: none;\n' +
          '  }\n\n' +
          '  .dock-list {\n' +
          '    -webkit-overflow-scrolling: touch;\n' +
          '    touch-action: pan-x;\n' +
          '  }\n\n' +
          '  .unit-card {\n' +
          '    min-width: 84px;\n' +
          '    min-height: 42px;\n' +
          '    padding: 4px 7px;\n' +
          '  }\n\n' +
          '  #camera-controls {\n' +
          '    right: max(6px, env(safe-area-inset-right));\n' +
          '    bottom: max(4px, env(safe-area-inset-bottom));\n' +
          '    gap: 4px;\n' +
          '  }\n\n' +
          '  #perf-badge {\n' +
          '    display: none;\n' +
          '  }\n\n' +
          '  #inspector-card,\n' +
          '  #build-bar {\n' +
          '    top: calc(52px + env(safe-area-inset-top));\n' +
          '    right: calc(54px + env(safe-area-inset-right));\n' +
          '    left: auto;\n' +
          '    bottom: auto;\n' +
          '    transform: none;\n' +
          '    width: min(295px, calc(100vw - 70px));\n' +
          '    max-height: calc(100dvh - 122px - env(safe-area-inset-top) - env(safe-area-inset-bottom));\n' +
          '    overflow-y: auto;\n' +
          '    -webkit-overflow-scrolling: touch;\n' +
          '    touch-action: pan-y;\n' +
          '    padding: 8px 10px;\n' +
          '  }\n\n' +
          '  #showcase-panel,\n' +
          '  #grimoire-panel {\n' +
          '    top: calc(52px + env(safe-area-inset-top));\n' +
          '    right: calc(54px + env(safe-area-inset-right));\n' +
          '    left: auto;\n' +
          '    bottom: auto;\n' +
          '    width: min(270px, calc(100vw - 70px));\n' +
          '    max-height: calc(100dvh - 122px - env(safe-area-inset-top) - env(safe-area-inset-bottom));\n' +
          '    touch-action: pan-y;\n' +
          '  }\n\n' +
          '  #wave-toast {\n' +
          '    top: calc(52px + env(safe-area-inset-top));\n' +
          '    font-size: 12px;\n' +
          '    padding: 4px 10px;\n' +
          '  }\n' +
          '}\n\n' +
          '/* === ANCHOR: CSS_RESPONSIVE === */'
      }
    ]
  },
  {
    file: 'js/state.js',
    marker: 'dockCollapsed: false,',
    edits: [
      {
        search: '      paused: false,',
        replace:
          '      paused: false,\n' +
          '      manualPaused: false,\n' +
          '      rotatePaused: false,\n' +
          '      dockCollapsed: false,'
      },
      {
        search:
          '      var raw = localStorage.getItem(RR.DATA.WORLD.saveKey);\n' +
          '      if (!raw) return;',
        replace:
          '      var raw = localStorage.getItem(RR.DATA.WORLD.saveKey);\n' +
          '      if (!raw) {\n' +
          '        // Default phones to Low graphics on first visit for smooth battery-friendly play\n' +
          '        var isPhone = (navigator.maxTouchPoints > 0 || \'ontouchstart\' in window) &&\n' +
          '          Math.min(window.screen.width || window.innerWidth, window.screen.height || window.innerHeight) <= 500;\n' +
          '        if (isPhone) state.graphics = \'low\';\n' +
          '        return;\n' +
          '      }'
      }
    ]
  },
  {
    file: 'js/audio.js',
    marker: 'function suspend()',
    edits: [
      {
        search:
          '  RR.AUDIO = {\n' +
          '    playUiClick: playUiClick,\n' +
          '    setMuted: function (v) { muted = !!v; },\n' +
          '    isMuted: function () { return muted; }\n' +
          '  };',
        replace:
          '  function suspend() {\n' +
          '    if (ctx && ctx.state === \'running\') {\n' +
          '      ctx.suspend().catch(function () {});\n' +
          '    }\n' +
          '  }\n\n' +
          '  function resume() {\n' +
          '    if (!muted && ctx && ctx.state === \'suspended\') {\n' +
          '      ctx.resume().catch(function () {});\n' +
          '    }\n' +
          '  }\n\n' +
          '  RR.AUDIO = {\n' +
          '    playUiClick: playUiClick,\n' +
          '    suspend: suspend,\n' +
          '    resume: resume,\n' +
          '    setMuted: function (v) { muted = !!v; },\n' +
          '    isMuted: function () { return muted; }\n' +
          '  };'
      }
    ]
  },
  {
    file: 'js/renderer.js',
    marker: 'state.graphics === \'low\' ? 1 : Math.min(2,',
    edits: [
      {
        search: '    var dpr = window.devicePixelRatio || 1;',
        replace: '    var dpr = state.graphics === \'low\' ? 1 : Math.min(2, window.devicePixelRatio || 1);'
      }
    ]
  },
  {
    file: 'js/ui.js',
    marker: 'rotateOverlay:',
    edits: [
      {
        search: '      grimoireHint: document.getElementById(\'grimoire-hint\')',
        replace:
          '      grimoireHint: document.getElementById(\'grimoire-hint\'),\n' +
          '      btnPause: document.getElementById(\'btn-pause-toggle\'),\n' +
          '      labelPause: document.getElementById(\'label-pause\'),\n' +
          '      btnFullscreen: document.getElementById(\'btn-fullscreen-toggle\'),\n' +
          '      btnDockCollapse: document.getElementById(\'btn-dock-collapse\'),\n' +
          '      unitDock: document.getElementById(\'unit-dock\'),\n' +
          '      rotateOverlay: document.getElementById(\'rotate-overlay\'),\n' +
          '      btnRotateFullscreen: document.getElementById(\'btn-rotate-fullscreen\')'
      },
      {
        search:
          '    els.btnGrimoireClose.addEventListener(\'click\', function () {\n' +
          '      RR.AUDIO.playUiClick(300);\n' +
          '      handlers.onToggleGrimoire();\n' +
          '    });',
        replace:
          '    els.btnGrimoireClose.addEventListener(\'click\', function () {\n' +
          '      RR.AUDIO.playUiClick(300);\n' +
          '      handlers.onToggleGrimoire();\n' +
          '    });\n' +
          '    els.btnPause.addEventListener(\'click\', function () {\n' +
          '      RR.AUDIO.playUiClick(330);\n' +
          '      handlers.onTogglePause();\n' +
          '    });\n' +
          '    els.btnFullscreen.addEventListener(\'click\', function () {\n' +
          '      RR.AUDIO.playUiClick(380);\n' +
          '      handlers.onRequestFullscreen();\n' +
          '    });\n' +
          '    els.btnRotateFullscreen.addEventListener(\'click\', function () {\n' +
          '      handlers.onRequestFullscreen();\n' +
          '    });\n' +
          '    els.btnDockCollapse.addEventListener(\'click\', function () {\n' +
          '      RR.AUDIO.playUiClick(340);\n' +
          '      handlers.onToggleDockCollapse();\n' +
          '    });'
      },
      {
        search: '    els.pauseBanner.classList.toggle(\'hidden\', !state.paused);',
        replace:
          '    els.rotateOverlay.classList.toggle(\'hidden\', !state.rotatePaused);\n' +
          '    els.pauseBanner.classList.toggle(\'hidden\', !state.paused || state.rotatePaused);\n' +
          '    els.btnPause.setAttribute(\'aria-pressed\', state.manualPaused ? \'true\' : \'false\');\n' +
          '    els.labelPause.textContent = state.manualPaused ? \'Resume\' : \'Pause\';\n' +
          '    els.unitDock.classList.toggle(\'collapsed\', !!state.dockCollapsed);\n' +
          '    els.btnDockCollapse.setAttribute(\'aria-expanded\', state.dockCollapsed ? \'false\' : \'true\');\n' +
          '    els.btnDockCollapse.textContent = state.dockCollapsed ? \'▴\' : \'▾\';'
      }
    ]
  },
  {
    file: 'js/main.js',
    marker: 'function isTouchMobileOrTablet()',
    edits: [
      {
        search:
          '  function resizeCanvas() {\n' +
          '    var dpr = window.devicePixelRatio || 1;\n' +
          '    canvas.width = Math.floor(window.innerWidth * dpr);\n' +
          '    canvas.height = Math.floor(window.innerHeight * dpr);\n' +
          '    clampCamera();\n' +
          '  }',
        replace:
          '  function getEffectiveDpr() {\n' +
          '    return state.graphics === \'low\' ? 1 : Math.min(2, window.devicePixelRatio || 1);\n' +
          '  }\n\n' +
          '  function isTouchMobileOrTablet() {\n' +
          '    var hasTouch = (navigator.maxTouchPoints > 0) || (\'ontouchstart\' in window);\n' +
          '    var coarse = window.matchMedia && window.matchMedia(\'(pointer: coarse)\').matches;\n' +
          '    return hasTouch && coarse;\n' +
          '  }\n\n' +
          '  function syncPauseState() {\n' +
          '    var shouldPause = document.hidden || state.manualPaused || state.rotatePaused;\n' +
          '    if (shouldPause !== state.paused) {\n' +
          '      state.paused = shouldPause;\n' +
          '      if (state.paused) {\n' +
          '        RR.AUDIO.suspend();\n' +
          '      } else {\n' +
          '        lastFrameTime = performance.now();\n' +
          '        lastLowRender = lastFrameTime;\n' +
          '        RR.AUDIO.resume();\n' +
          '      }\n' +
          '    }\n' +
          '    RR.UI.sync(state);\n' +
          '  }\n\n' +
          '  function updateOrientationGuard() {\n' +
          '    state.rotatePaused = isTouchMobileOrTablet() && window.innerHeight > window.innerWidth;\n' +
          '    syncPauseState();\n' +
          '  }\n\n' +
          '  function requestFullscreenLandscape() {\n' +
          '    var el = document.documentElement;\n' +
          '    var req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;\n' +
          '    try {\n' +
          '      var p = req ? req.call(el) : null;\n' +
          '      if (p && typeof p.then === \'function\') {\n' +
          '        p.then(function () {\n' +
          '          if (screen.orientation && typeof screen.orientation.lock === \'function\') {\n' +
          '            screen.orientation.lock(\'landscape\').catch(function () {});\n' +
          '          }\n' +
          '        }).catch(function () {});\n' +
          '      } else if (screen.orientation && typeof screen.orientation.lock === \'function\') {\n' +
          '        screen.orientation.lock(\'landscape\').catch(function () {});\n' +
          '      }\n' +
          '    } catch (err) {\n' +
          '      // Gracefully ignore on browsers without fullscreen/orientation lock (e.g. iOS Safari)\n' +
          '    }\n' +
          '  }\n\n' +
          '  function resizeCanvas() {\n' +
          '    var dpr = getEffectiveDpr();\n' +
          '    canvas.width = Math.floor(window.innerWidth * dpr);\n' +
          '    canvas.height = Math.floor(window.innerHeight * dpr);\n' +
          '    clampCamera();\n' +
          '    updateOrientationGuard();\n' +
          '  }'
      },
      {
        search:
          '    window.addEventListener(\'resize\', resizeCanvas);\n\n' +
          '    // Pause cleanly when browser tab is hidden\n' +
          '    document.addEventListener(\'visibilitychange\', function () {\n' +
          '      state.paused = document.hidden;\n' +
          '      if (!state.paused) {\n' +
          '        lastFrameTime = performance.now();\n' +
          '        lastLowRender = lastFrameTime;\n' +
          '      }\n' +
          '      RR.UI.sync(state);\n' +
          '    });',
        replace:
          '    window.addEventListener(\'resize\', resizeCanvas);\n' +
          '    window.addEventListener(\'orientationchange\', function () {\n' +
          '      setTimeout(resizeCanvas, 120);\n' +
          '    });\n\n' +
          '    // Prevent long-press context menu on battlefield canvas\n' +
          '    canvas.addEventListener(\'contextmenu\', function (ev) {\n' +
          '      ev.preventDefault();\n' +
          '    });\n\n' +
          '    // Pause cleanly when browser tab is hidden\n' +
          '    document.addEventListener(\'visibilitychange\', syncPauseState);'
      },
      {
        search:
          '      onToggleGraphics: function () {\n' +
          '        state.graphics = state.graphics === \'high\' ? \'low\' : \'high\';\n' +
          '        RR.STATE.savePreferences(state);\n' +
          '        RR.UI.sync(state);\n' +
          '      },',
        replace:
          '      onToggleGraphics: function () {\n' +
          '        state.graphics = state.graphics === \'high\' ? \'low\' : \'high\';\n' +
          '        RR.STATE.savePreferences(state);\n' +
          '        resizeCanvas();\n' +
          '        RR.UI.sync(state);\n' +
          '      },'
      },
      {
        search:
          '      onSelectGrimoireCard: function (cardUid) {\n' +
          '        RR.GRIMOIRE.selectOrCastCard(state, cardUid);\n' +
          '      }',
        replace:
          '      onSelectGrimoireCard: function (cardUid) {\n' +
          '        RR.GRIMOIRE.selectOrCastCard(state, cardUid);\n' +
          '      },\n' +
          '      onTogglePause: function () {\n' +
          '        state.manualPaused = !state.manualPaused;\n' +
          '        syncPauseState();\n' +
          '      },\n' +
          '      onRequestFullscreen: requestFullscreenLandscape,\n' +
          '      onToggleDockCollapse: function () {\n' +
          '        state.dockCollapsed = !state.dockCollapsed;\n' +
          '        RR.UI.sync(state);\n' +
          '      }'
      },
      {
        search:
          '    resizeCanvas();\n' +
          '    bindInput();',
        replace:
          '    bindInput();\n' +
          '    var dprBoot = getEffectiveDpr();\n' +
          '    canvas.width = Math.floor(window.innerWidth * dprBoot);\n' +
          '    canvas.height = Math.floor(window.innerHeight * dprBoot);\n' +
          '    clampCamera();'
      },
      {
        search:
          '    requestAnimationFrame(tick);\n' +
          '  }\n\n' +
          '  boot();',
        replace:
          '    updateOrientationGuard();\n' +
          '    requestAnimationFrame(tick);\n' +
          '  }\n\n' +
          '  boot();'
      }
    ]
  }
];

function countOccurrences(haystack, needle) {
  var count = 0;
  var pos = 0;
  while ((pos = haystack.indexOf(needle, pos)) !== -1) {
    count++;
    pos += needle.length;
  }
  return count;
}

function run() {
  var plans = [];
  var errors = [];
  var alreadyApplied = 0;

  for (var i = 0; i < PATCHES.length; i++) {
    var p = PATCHES[i];
    var fullPath = path.join(ROOT, p.file);
    if (!fs.existsSync(fullPath)) {
      errors.push('Missing file: ' + p.file);
      continue;
    }
    var raw = fs.readFileSync(fullPath, 'utf8');
    var eol = raw.indexOf('\r\n') !== -1 ? '\r\n' : '\n';
    var normalized = raw.replace(/\r\n/g, '\n');

    if (normalized.indexOf(p.marker) !== -1) {
      alreadyApplied++;
      console.log('[SKIP] Already applied: ' + p.file);
      continue;
    }

    var updated = normalized;
    for (var j = 0; j < p.edits.length; j++) {
      var ed = p.edits[j];
      var matches = countOccurrences(updated, ed.search);
      if (matches !== 1) {
        errors.push(
          p.file + ' edit #' + (j + 1) + ': expected 1 match, found ' + matches +
          ' for snippet "' + ed.search.slice(0, 60).replace(/\n/g, '\\n') + '"'
        );
      } else {
        updated = updated.replace(ed.search, ed.replace);
      }
    }

    plans.push({
      file: p.file,
      fullPath: fullPath,
      output: eol === '\r\n' ? updated.replace(/\n/g, '\r\n') : updated
    });
  }

  if (errors.length) {
    console.error('\nPatch aborted (0 files written):');
    for (var e = 0; e < errors.length; e++) {
      console.error('  - ' + errors[e]);
    }
    process.exit(1);
  }

  if (!plans.length) {
    console.log('\nMobile patch is already applied (' + alreadyApplied + ' files).');
    return;
  }

  if (!APPLY) {
    console.log('\n[DRY RUN] Verified ' + plans.length + ' file(s) ready to patch:');
    for (var k = 0; k < plans.length; k++) {
      console.log('  - ' + plans[k].file);
    }
    console.log('Run with --apply to write changes.');
    return;
  }

  for (var w = 0; w < plans.length; w++) {
    fs.writeFileSync(plans[w].fullPath, plans[w].output, 'utf8');
    console.log('[WROTE] ' + plans[w].file);
  }
  console.log('\nMobile patch applied successfully.');
}

run();