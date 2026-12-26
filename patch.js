#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'index.html',
    marker: 'id="context-menu"',
    edits: [
      {
        search: '    <!-- === ANCHOR: HTML_HUD_OVERLAYS === -->',
        replace:
          '    <!-- Right-Click / Long-Press Context Menu -->\n' +
          '    <div id="context-menu" class="parchment-panel hidden" role="menu" aria-label="Context Menu"></div>\n' +
          '    <!-- === ANCHOR: HTML_HUD_OVERLAYS === -->'
      }
    ]
  },
  {
    file: 'styles.css',
    marker: '/* CONTEXT_MENU */',
    edits: [
      {
        search: '/* === ANCHOR: CSS_RESPONSIVE === */',
        replace:
          '/* CONTEXT_MENU */\n' +
          '#context-menu {\n' +
          '  position: fixed;\n' +
          '  min-width: 210px;\n' +
          '  max-width: min(260px, calc(100vw - 20px));\n' +
          '  padding: 8px 9px;\n' +
          '  display: flex;\n' +
          '  flex-direction: column;\n' +
          '  gap: 5px;\n' +
          '  z-index: 52;\n' +
          '}\n\n' +
          '.ctx-head {\n' +
          '  display: flex;\n' +
          '  align-items: center;\n' +
          '  justify-content: space-between;\n' +
          '  gap: 6px;\n' +
          '  padding-bottom: 5px;\n' +
          '  border-bottom: 1px solid rgba(87, 70, 54, 0.35);\n' +
          '}\n\n' +
          '.ctx-title {\n' +
          '  font-family: var(--font-serif);\n' +
          '  font-size: 13.5px;\n' +
          '  font-weight: 700;\n' +
          '  color: var(--ink-dark);\n' +
          '}\n\n' +
          '.ctx-sub {\n' +
          '  font-size: 11px;\n' +
          '  font-weight: 700;\n' +
          '  color: var(--ink-muted);\n' +
          '}\n\n' +
          '.ctx-info-box {\n' +
          '  padding: 5px 7px;\n' +
          '  border-radius: 5px;\n' +
          '  background: rgba(255, 249, 236, 0.65);\n' +
          '  border: 1px solid rgba(92, 74, 54, 0.32);\n' +
          '  font-size: 11.5px;\n' +
          '  line-height: 1.35;\n' +
          '  color: var(--ink-dark);\n' +
          '}\n\n' +
          '.ctx-btn {\n' +
          '  width: 100%;\n' +
          '  min-height: 40px;\n' +
          '  justify-content: space-between;\n' +
          '  padding: 6px 10px;\n' +
          '  font-size: 12px;\n' +
          '}\n\n' +
          '.ctx-pri-row {\n' +
          '  display: grid;\n' +
          '  grid-template-columns: repeat(3, 1fr);\n' +
          '  gap: 4px;\n' +
          '}\n\n' +
          '.ctx-pri-row .iron-btn {\n' +
          '  min-height: 40px;\n' +
          '  min-width: 0;\n' +
          '  padding: 4px 4px;\n' +
          '  font-size: 11px;\n' +
          '}\n\n' +
          '/* === ANCHOR: CSS_RESPONSIVE === */'
      }
    ]
  },
  {
    file: 'js/ui.js',
    marker: 'function openContextMenu(',
    edits: [
      {
        search: '      btnDebug: document.getElementById(\'btn-debug-toggle\')',
        replace:
          '      btnDebug: document.getElementById(\'btn-debug-toggle\'),\n' +
          '      contextMenu: document.getElementById(\'context-menu\')'
      },
      {
        search:
          '  RR.UI = {\n' +
          '    init: init,\n' +
          '    sync: sync,\n' +
          '    syncPerf: syncPerf\n' +
          '  };',
        replace:
          '  var ctxState = { open: false, target: null, confirmSell: false, handlers: null, state: null };\n\n' +
          '  function closeContextMenu() {\n' +
          '    ctxState.open = false;\n' +
          '    ctxState.target = null;\n' +
          '    ctxState.confirmSell = false;\n' +
          '    if (els.contextMenu) {\n' +
          '      els.contextMenu.classList.add(\'hidden\');\n' +
          '      els.contextMenu.innerHTML = \'\';\n' +
          '    }\n' +
          '  }\n\n' +
          '  function positionContextMenu(clientX, clientY) {\n' +
          '    var m = els.contextMenu;\n' +
          '    m.style.left = \'0px\';\n' +
          '    m.style.top = \'0px\';\n' +
          '    m.classList.remove(\'hidden\');\n' +
          '    var rect = m.getBoundingClientRect();\n' +
          '    var pad = 10;\n' +
          '    var left = Math.max(pad, Math.min(window.innerWidth - rect.width - pad, clientX));\n' +
          '    var top = Math.max(pad, Math.min(window.innerHeight - rect.height - pad, clientY));\n' +
          '    m.style.left = Math.round(left) + \'px\';\n' +
          '    m.style.top = Math.round(top) + \'px\';\n' +
          '  }\n\n' +
          '  function renderContextMenu(clientX, clientY) {\n' +
          '    var t = ctxState.target;\n' +
          '    var st = ctxState.state;\n' +
          '    var m = els.contextMenu;\n' +
          '    if (!t || !st || !m) return;\n' +
          '    m.innerHTML = \'\';\n\n' +
          '    if (t.kind === \'unit\' || t.kind === \'tower\') {\n' +
          '      var ent = t.ref;\n' +
          '      var def = RR.STATE.getEntityDef(ent);\n' +
          '      if (!def) { closeContextMenu(); return; }\n' +
          '      var isUnit = t.kind === \'unit\';\n' +
          '      var lv = isUnit ? (ent.level || 1) : 1;\n' +
          '      var baseGold = isUnit ? (ent.totalGoldSpent || def.cost.gold || 0) : (def.cost.gold || 0);\n' +
          '      var refund = Math.round(baseGold * 0.7);\n\n' +
          '      var head = document.createElement(\'div\');\n' +
          '      head.className = \'ctx-head\';\n' +
          '      head.innerHTML = \'<span class="ctx-title">\' + def.name + \'</span>\' +\n' +
          '        \'<span class="ctx-sub">\' + (isUnit ? \'Lv \' + lv + \'/8\' : \'Tower\') + \'</span>\';\n' +
          '      m.appendChild(head);\n\n' +
          '      // Info\n' +
          '      var btnInfo = document.createElement(\'button\');\n' +
          '      btnInfo.type = \'button\';\n' +
          '      btnInfo.className = \'iron-btn ctx-btn\';\n' +
          '      btnInfo.textContent = \'Info & Stats\';\n' +
          '      btnInfo.addEventListener(\'click\', function () {\n' +
          '        st.selectedUid = ent.uid;\n' +
          '        st.selectedPadId = null;\n' +
          '        RR.AUDIO.playUiClick(400);\n' +
          '        closeContextMenu();\n' +
          '        sync(st);\n' +
          '      });\n' +
          '      m.appendChild(btnInfo);\n\n' +
          '      // Upgrade (for units)\n' +
          '      if (isUnit) {\n' +
          '        var btnUpg = document.createElement(\'button\');\n' +
          '        btnUpg.type = \'button\';\n' +
          '        btnUpg.className = \'iron-btn upgrade-btn ctx-btn\';\n' +
          '        if (lv >= RR.DATA.UPGRADES.maxLevel) {\n' +
          '          btnUpg.textContent = \'Ascended (Max Lv 8)\';\n' +
          '          btnUpg.disabled = true;\n' +
          '        } else {\n' +
          '          var cost = RR.UNITS.getUpgradeCost(ent.key, lv + 1);\n' +
          '          var cp = [];\n' +
          '          if (cost.gold) cp.push(cost.gold + \'g\');\n' +
          '          if (cost.nectar) cp.push(cost.nectar + \'n\');\n' +
          '          if (cost.diamonds) cp.push(cost.diamonds + \'◆\');\n' +
          '          btnUpg.textContent = \'Upgrade Lv \' + (lv + 1) + \' (\' + cp.join(\' · \') + \')\';\n' +
          '          btnUpg.disabled = !RR.ECONOMY.canAfford(st, cost);\n' +
          '          btnUpg.addEventListener(\'click\', function () {\n' +
          '            if (RR.UNITS.upgrade(st, ent.uid)) {\n' +
          '              RR.STATE.savePreferences(st);\n' +
          '              closeContextMenu();\n' +
          '              sync(st);\n' +
          '            }\n' +
          '          });\n' +
          '        }\n' +
          '        m.appendChild(btnUpg);\n' +
          '      }\n\n' +
          '      // Target Priority\n' +
          '      var priRow = document.createElement(\'div\');\n' +
          '      priRow.className = \'ctx-pri-row\';\n' +
          '      var pris = [[\'first\', \'First\'], [\'strongest\', \'Strong\'], [\'closest\', \'Close\']];\n' +
          '      for (var p = 0; p < pris.length; p++) {\n' +
          '        (function (pair) {\n' +
          '          var pb = document.createElement(\'button\');\n' +
          '          pb.type = \'button\';\n' +
          '          pb.className = \'iron-btn\';\n' +
          '          pb.textContent = pair[1];\n' +
          '          pb.setAttribute(\'aria-pressed\', ent.priority === pair[0] ? \'true\' : \'false\');\n' +
          '          pb.addEventListener(\'click\', function () {\n' +
          '            ent.priority = pair[0];\n' +
          '            RR.AUDIO.playUiClick(370);\n' +
          '            closeContextMenu();\n' +
          '            sync(st);\n' +
          '          });\n' +
          '          priRow.appendChild(pb);\n' +
          '        })(pris[p]);\n' +
          '      }\n' +
          '      m.appendChild(priRow);\n\n' +
          '      // Show Range\n' +
          '      var btnRng = document.createElement(\'button\');\n' +
          '      btnRng.type = \'button\';\n' +
          '      btnRng.className = \'iron-btn ctx-btn\';\n' +
          '      btnRng.textContent = st.selectedUid === ent.uid ? \'Hide Range\' : \'Show Range\';\n' +
          '      btnRng.addEventListener(\'click\', function () {\n' +
          '        st.selectedUid = st.selectedUid === ent.uid ? null : ent.uid;\n' +
          '        RR.AUDIO.playUiClick(390);\n' +
          '        closeContextMenu();\n' +
          '        sync(st);\n' +
          '      });\n' +
          '      m.appendChild(btnRng);\n\n' +
          '      // Sell / Dismiss with confirmation\n' +
          '      var btnSell = document.createElement(\'button\');\n' +
          '      btnSell.type = \'button\';\n' +
          '      btnSell.className = \'iron-btn danger-btn ctx-btn\';\n' +
          '      btnSell.textContent = ctxState.confirmSell\n' +
          '        ? \'Confirm Sell (+\' + refund + \'g)?\'\n' +
          '        : \'Sell (+\' + refund + \'g)\';\n' +
          '      btnSell.addEventListener(\'click\', function () {\n' +
          '        if (!ctxState.confirmSell) {\n' +
          '          ctxState.confirmSell = true;\n' +
          '          RR.AUDIO.playUiClick(300);\n' +
          '          renderContextMenu(clientX, clientY);\n' +
          '          return;\n' +
          '        }\n' +
          '        if (t.kind === \'tower\') RR.COMBAT.sellTower(st, ent.uid);\n' +
          '        else RR.UNITS.dismiss(st, ent.uid);\n' +
          '        closeContextMenu();\n' +
          '        sync(st);\n' +
          '      });\n' +
          '      m.appendChild(btnSell);\n' +
          '    } else {\n' +
          '      // Summons (Spirit Wolf), Runic Traps, and Ground Rune Effects\n' +
          '      var lifeLeft = Math.max(0, t.ref.life || 0).toFixed(1) + \'s left\';\n' +
          '      var head2 = document.createElement(\'div\');\n' +
          '      head2.className = \'ctx-head\';\n' +
          '      head2.innerHTML = \'<span class="ctx-title">\' + t.title + \'</span>\' +\n' +
          '        \'<span class="ctx-sub">\' + lifeLeft + \'</span>\';\n' +
          '      m.appendChild(head2);\n\n' +
          '      var infoBox = document.createElement(\'div\');\n' +
          '      infoBox.className = \'ctx-info-box\';\n' +
          '      infoBox.textContent = t.desc;\n' +
          '      m.appendChild(infoBox);\n\n' +
          '      var btnDismiss = document.createElement(\'button\');\n' +
          '      btnDismiss.type = \'button\';\n' +
          '      btnDismiss.className = \'iron-btn danger-btn ctx-btn\';\n' +
          '      btnDismiss.textContent = \'Dismiss\';\n' +
          '      btnDismiss.addEventListener(\'click\', function () {\n' +
          '        if (t.kind === \'trap\') {\n' +
          '          var idxT = st.runicTraps.indexOf(t.ref);\n' +
          '          if (idxT !== -1) st.runicTraps.splice(idxT, 1);\n' +
          '        } else if (t.kind === \'wolf\') {\n' +
          '          var idxW = st.spiritWolves.indexOf(t.ref);\n' +
          '          if (idxW !== -1) st.spiritWolves.splice(idxW, 1);\n' +
          '        } else if (t.kind === \'rune\') {\n' +
          '          var idxR = st.activeRuneZones.indexOf(t.ref);\n' +
          '          if (idxR !== -1) st.activeRuneZones.splice(idxR, 1);\n' +
          '        }\n' +
          '        RR.AUDIO.playUiClick(240);\n' +
          '        closeContextMenu();\n' +
          '        sync(st);\n' +
          '      });\n' +
          '      m.appendChild(btnDismiss);\n' +
          '    }\n' +
          '    positionContextMenu(clientX, clientY);\n' +
          '  }\n\n' +
          '  function openContextMenu(state, target, clientX, clientY) {\n' +
          '    ctxState.open = true;\n' +
          '    ctxState.state = state;\n' +
          '    ctxState.target = target;\n' +
          '    ctxState.confirmSell = false;\n' +
          '    RR.AUDIO.playUiClick(410);\n' +
          '    renderContextMenu(clientX, clientY);\n' +
          '  }\n\n' +
          '  RR.UI = {\n' +
          '    init: init,\n' +
          '    sync: sync,\n' +
          '    syncPerf: syncPerf,\n' +
          '    openContextMenu: openContextMenu,\n' +
          '    closeContextMenu: closeContextMenu,\n' +
          '    isContextMenuOpen: function () { return ctxState.open; }\n' +
          '  };'
      }
    ]
  },
  {
    file: 'js/main.js',
    marker: 'function findContextTarget(wx, wy)',
    edits: [
      {
        search: '  var didMovePointer = false;',
        replace:
          '  var didMovePointer = false;\n' +
          '  var longPressTimer = null;\n' +
          '  var longPressTriggered = false;\n' +
          '  var longPressOrigin = null;'
      },
      {
        search: '  function handleCanvasTap(clientX, clientY) {',
        replace:
          '  function cancelLongPress() {\n' +
          '    if (longPressTimer) {\n' +
          '      clearTimeout(longPressTimer);\n' +
          '      longPressTimer = null;\n' +
          '    }\n' +
          '    longPressOrigin = null;\n' +
          '  }\n\n' +
          '  function distToSegment(px, py, ax, ay, bx, by) {\n' +
          '    var dx = bx - ax;\n' +
          '    var dy = by - ay;\n' +
          '    var lenSq = dx * dx + dy * dy;\n' +
          '    if (lenSq < 1) return RR.COMBAT.distance(px, py, ax, ay);\n' +
          '    var t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));\n' +
          '    return RR.COMBAT.distance(px, py, ax + t * dx, ay + t * dy);\n' +
          '  }\n\n' +
          '  function findContextTarget(wx, wy) {\n' +
          '    for (var u = 0; u < state.deployedUnits.length; u++) {\n' +
          '      if (RR.COMBAT.distance(wx, wy, state.deployedUnits[u].x, state.deployedUnits[u].y) <= 32) {\n' +
          '        return { kind: \'unit\', ref: state.deployedUnits[u] };\n' +
          '      }\n' +
          '    }\n' +
          '    for (var t = 0; t < state.towers.length; t++) {\n' +
          '      if (RR.COMBAT.distance(wx, wy, state.towers[t].x, state.towers[t].y) <= 32) {\n' +
          '        return { kind: \'tower\', ref: state.towers[t] };\n' +
          '      }\n' +
          '    }\n' +
          '    for (var w = 0; w < state.spiritWolves.length; w++) {\n' +
          '      if (RR.COMBAT.distance(wx, wy, state.spiritWolves[w].x, state.spiritWolves[w].y) <= 26) {\n' +
          '        return { kind: \'wolf\', ref: state.spiritWolves[w], title: \'Spirit Wolf\', desc: \'Summoned companion prowling and biting nearby ground foes.\' };\n' +
          '      }\n' +
          '    }\n' +
          '    for (var tr = 0; tr < state.runicTraps.length; tr++) {\n' +
          '      if (RR.COMBAT.distance(wx, wy, state.runicTraps[tr].x, state.runicTraps[tr].y) <= 24) {\n' +
          '        return { kind: \'trap\', ref: state.runicTraps[tr], title: \'Runic Trap\', desc: \'Detonates on ground foes and triggers Shatter on frosted targets.\' };\n' +
          '      }\n' +
          '    }\n' +
          '    for (var r = 0; r < state.activeRuneZones.length; r++) {\n' +
          '      var z = state.activeRuneZones[r];\n' +
          '      if (z.type === \'frost_wall\') {\n' +
          '        if (distToSegment(wx, wy, z.ax, z.ay, z.bx, z.by) <= 26) {\n' +
          '          return { kind: \'rune\', ref: z, title: \'Frost Wall\', desc: \'Chills, slows, and damages enemies crossing the ice barrier.\' };\n' +
          '        }\n' +
          '      } else if (RR.COMBAT.distance(wx, wy, z.x, z.y) <= Math.min(54, z.radius)) {\n' +
          '        var infoMap = {\n' +
          '          ward: [\'Ward Rune\', \'Heals and cleanses allies while slowing enemies inside.\'],\n' +
          '          lightning_rune: [\'Lightning Rune\', \'Periodically zaps nearby enemies with chain lightning.\'],\n' +
          '          fire_rune: [\'Fire Rune\', \'Pulses ember heat that burns and damages foes in range.\']\n' +
          '        };\n' +
          '        var meta = infoMap[z.type] || [\'Rune Effect\', \'Active ground rune spell.\'];\n' +
          '        return { kind: \'rune\', ref: z, title: meta[0], desc: meta[1] };\n' +
          '      }\n' +
          '    }\n' +
          '    return null;\n' +
          '  }\n\n' +
          '  function handleCanvasTap(clientX, clientY) {'
      },
      {
        search:
          '    canvas.addEventListener(\'pointerdown\', function (ev) {\n' +
          '      canvas.setPointerCapture(ev.pointerId);\n' +
          '      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };\n' +
          '      var ids = Object.keys(pointers);',
        replace:
          '    document.addEventListener(\'pointerdown\', function (ev) {\n' +
          '      if (RR.UI.isContextMenuOpen() && !ev.target.closest(\'#context-menu\')) {\n' +
          '        RR.UI.closeContextMenu();\n' +
          '      }\n' +
          '    });\n\n' +
          '    canvas.addEventListener(\'pointerdown\', function (ev) {\n' +
          '      if (ev.button === 2) return;\n' +
          '      canvas.setPointerCapture(ev.pointerId);\n' +
          '      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };\n' +
          '      var ids = Object.keys(pointers);\n' +
          '      longPressTriggered = false;\n' +
          '      cancelLongPress();\n' +
          '      if (ids.length === 1) {\n' +
          '        longPressOrigin = { x: ev.clientX, y: ev.clientY };\n' +
          '        longPressTimer = setTimeout(function () {\n' +
          '          longPressTimer = null;\n' +
          '          if (Object.keys(pointers).length !== 1) return;\n' +
          '          var wpLp = screenToWorld(ev.clientX, ev.clientY);\n' +
          '          var hit = findContextTarget(wpLp.x, wpLp.y);\n' +
          '          if (hit) {\n' +
          '            longPressTriggered = true;\n' +
          '            didMovePointer = true;\n' +
          '            dragStart = null;\n' +
          '            state.runeStroke = [];\n' +
          '            RR.UI.openContextMenu(state, hit, ev.clientX, ev.clientY);\n' +
          '          }\n' +
          '        }, 500);\n' +
          '      }'
      },
      {
        search:
          '      if (ids.length === 2 && pinchStartDist > 0) {',
        replace:
          '      if (ids.length > 1) cancelLongPress();\n' +
          '      if (longPressOrigin && RR.COMBAT.distance(longPressOrigin.x, longPressOrigin.y, ev.clientX, ev.clientY) > 8) {\n' +
          '        cancelLongPress();\n' +
          '      }\n' +
          '      if (longPressTriggered) return;\n' +
          '      if (ids.length === 2 && pinchStartDist > 0) {'
      },
      {
        search:
          '    function releasePointer(ev) {\n' +
          '      if (state.runeMode && state.runeStroke.length > 0) {',
        replace:
          '    function releasePointer(ev) {\n' +
          '      cancelLongPress();\n' +
          '      if (longPressTriggered) {\n' +
          '        delete pointers[ev.pointerId];\n' +
          '        if (Object.keys(pointers).length === 0) {\n' +
          '          longPressTriggered = false;\n' +
          '          dragStart = null;\n' +
          '          canvas.classList.remove(\'dragging\');\n' +
          '        }\n' +
          '        return;\n' +
          '      }\n' +
          '      if (state.runeMode && state.runeStroke.length > 0) {'
      },
      {
        search:
          '    // Prevent long-press context menu on battlefield canvas\n' +
          '    canvas.addEventListener(\'contextmenu\', function (ev) {\n' +
          '      ev.preventDefault();\n' +
          '    });',
        replace:
          '    // Desktop right-click opens context menu on units, towers, traps, wolves, or runes\n' +
          '    canvas.addEventListener(\'contextmenu\', function (ev) {\n' +
          '      ev.preventDefault();\n' +
          '      var wp = screenToWorld(ev.clientX, ev.clientY);\n' +
          '      var hit = findContextTarget(wp.x, wp.y);\n' +
          '      if (hit) {\n' +
          '        RR.UI.openContextMenu(state, hit, ev.clientX, ev.clientY);\n' +
          '      } else {\n' +
          '        RR.UI.closeContextMenu();\n' +
          '      }\n' +
          '    });'
      },
      {
        search:
          '        state.codex.open = false;\n' +
          '        state.menuOpen = false;\n' +
          '        RR.UI.sync(state);',
        replace:
          '        state.codex.open = false;\n' +
          '        state.menuOpen = false;\n' +
          '        RR.UI.closeContextMenu();\n' +
          '        RR.UI.sync(state);'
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
    console.log('\nPart B (Context Menu) is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nPart B (Context Menu) applied successfully.');
}

run();