#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var OLD_BLOCK =
  '  /* DRAG_DROP_HEROES_UI */\n' +
  '  var heroDrag = { unit: null, active: false, startClientX: 0, startClientY: 0, worldX: 0, worldY: 0 };\n' +
  '  var heroDragListenersBound = false;\n\n' +
  '  function clientToWorld(clientX, clientY, canvas, state) {\n' +
  '    var rect = canvas.getBoundingClientRect();\n' +
  '    var sx = clientX - rect.left;\n' +
  '    var sy = clientY - rect.top;\n' +
  '    var cam = state.camera;\n' +
  '    return {\n' +
  '      x: cam.x + (sx - rect.width * 0.5) / cam.zoom,\n' +
  '      y: cam.y + (sy - rect.height * 0.5) / cam.zoom\n' +
  '    };\n' +
  '  }\n\n' +
  '  function ensureHeroDragListeners() {\n' +
  '    if (heroDragListenersBound || typeof document === \'undefined\') return;\n' +
  '    heroDragListenersBound = true;\n' +
  '    document.addEventListener(\'pointerdown\', function (e) {\n' +
  '      if (!e.target || e.target.tagName !== \'CANVAS\') return;\n' +
  '      var st = RR.STATE && RR.STATE.current;\n' +
  '      if (!st || st.placingUnitKey || st.activeRuneMode) return;\n' +
  '      var wp = clientToWorld(e.clientX, e.clientY, e.target, st);\n' +
  '      var units = st.deployedUnits || [];\n' +
  '      var best = null, bestD = 32;\n' +
  '      for (var i = 0; i < units.length; i++) {\n' +
  '        var u = units[i];\n' +
  '        if (u.statueTimer > 0) continue;\n' +
  '        var d = RR.COMBAT.distance(wp.x, wp.y, u.x, u.y);\n' +
  '        if (d < bestD) { bestD = d; best = u; }\n' +
  '      }\n' +
  '      if (best) {\n' +
  '        heroDrag.unit = best;\n' +
  '        heroDrag.active = false;\n' +
  '        heroDrag.startClientX = e.clientX;\n' +
  '        heroDrag.startClientY = e.clientY;\n' +
  '        heroDrag.worldX = best.x;\n' +
  '        heroDrag.worldY = best.y;\n' +
  '      }\n' +
  '    }, true);\n' +
  '    document.addEventListener(\'pointermove\', function (e) {\n' +
  '      if (!heroDrag.unit) return;\n' +
  '      var st = RR.STATE && RR.STATE.current;\n' +
  '      var cvs = document.querySelector(\'canvas\');\n' +
  '      if (!st || !cvs) return;\n' +
  '      var dx = e.clientX - heroDrag.startClientX;\n' +
  '      var dy = e.clientY - heroDrag.startClientY;\n' +
  '      if (!heroDrag.active && Math.hypot(dx, dy) >= 10) {\n' +
  '        heroDrag.active = true;\n' +
  '      }\n' +
  '      if (heroDrag.active) {\n' +
  '        var wp = clientToWorld(e.clientX, e.clientY, cvs, st);\n' +
  '        heroDrag.worldX = wp.x;\n' +
  '        heroDrag.worldY = wp.y;\n' +
  '        e.stopImmediatePropagation();\n' +
  '        e.preventDefault();\n' +
  '      }\n' +
  '    }, true);\n' +
  '    window.addEventListener(\'pointerup\', function (e) {\n' +
  '      if (!heroDrag.unit) return;\n' +
  '      var st = RR.STATE && RR.STATE.current;\n' +
  '      if (heroDrag.active && st && RR.UNITS.relocate) {\n' +
  '        RR.UNITS.relocate(st, heroDrag.unit, heroDrag.worldX, heroDrag.worldY);\n' +
  '        e.stopImmediatePropagation();\n' +
  '        e.preventDefault();\n' +
  '      }\n' +
  '      heroDrag.unit = null;\n' +
  '      heroDrag.active = false;\n' +
  '    }, true);\n' +
  '  }\n\n' +
  '  function drawHeroDragPreview(g, state) {\n' +
  '    ensureHeroDragListeners();\n' +
  '    if (!heroDrag.active || !heroDrag.unit) return;\n' +
  '    var u = heroDrag.unit;\n' +
  '    var def = RR.DATA.UNITS && RR.DATA.UNITS[u.key];\n' +
  '    if (!def) return;\n' +
  '    var snapped = RR.UNITS.snapToTile ? RR.UNITS.snapToTile(heroDrag.worldX, heroDrag.worldY) : { x: heroDrag.worldX, y: heroDrag.worldY };\n' +
  '    var valid = RR.UNITS.canRelocateTo ? RR.UNITS.canRelocateTo(state, u, snapped.x, snapped.y) : false;\n' +
  '    var ts = (RR.DATA.WORLD && RR.DATA.WORLD.tileSize) || 80;\n' +
  '    var st = RR.UNITS.getStatsAtLevel(u.key, u.level || 1);\n' +
  '    g.save();\n' +
  '    // Dashed reposition guide line\n' +
  '    g.strokeStyle = valid ? \'#ebd07c\' : \'#d45a4c\';\n' +
  '    g.lineWidth = 2;\n' +
  '    g.setLineDash([6, 6]);\n' +
  '    g.beginPath(); g.moveTo(u.x, u.y); g.lineTo(snapped.x, snapped.y); g.stroke();\n' +
  '    g.setLineDash([]);\n' +
  '    // Target tile highlight\n' +
  '    g.fillStyle = valid ? \'rgba(217, 184, 112, 0.24)\' : \'rgba(184, 75, 62, 0.28)\';\n' +
  '    g.strokeStyle = valid ? \'#f0d890\' : \'#d45a4c\';\n' +
  '    g.lineWidth = 2.2;\n' +
  '    g.fillRect(snapped.x - ts * 0.5 + 2, snapped.y - ts * 0.5 + 2, ts - 4, ts - 4);\n' +
  '    g.strokeRect(snapped.x - ts * 0.5 + 2, snapped.y - ts * 0.5 + 2, ts - 4, ts - 4);\n' +
  '    // Range ring preview at target tile\n' +
  '    drawRangeCircle(g, snapped.x, snapped.y, st.range, valid ? def.rangeColour : \'#b84b3e\', false, true);\n' +
  '    g.restore();\n' +
  '  }';

var NEW_BLOCK =
  '  /* DRAG_DROP_HEROES_V2 */\n' +
  '  var heroDragStateRef = null;\n' +
  '  var heroDrag = {\n' +
  '    unit: null, active: false, isTouch: false, holding: false,\n' +
  '    holdStartMs: 0, holdTimer: null,\n' +
  '    startClientX: 0, startClientY: 0, camX: 0, camY: 0,\n' +
  '    worldX: 0, worldY: 0\n' +
  '  };\n' +
  '  var heroDragListenersBound = false;\n\n' +
  '  function cancelHeroHold() {\n' +
  '    if (heroDrag.holdTimer) { clearTimeout(heroDrag.holdTimer); heroDrag.holdTimer = null; }\n' +
  '    heroDrag.holding = false;\n' +
  '  }\n\n' +
  '  function clientToWorld(clientX, clientY, canvas, state) {\n' +
  '    var rect = canvas.getBoundingClientRect();\n' +
  '    var sx = clientX - rect.left;\n' +
  '    var sy = clientY - rect.top;\n' +
  '    var cam = state.camera;\n' +
  '    return {\n' +
  '      x: cam.x + (sx - rect.width * 0.5) / cam.zoom,\n' +
  '      y: cam.y + (sy - rect.height * 0.5) / cam.zoom\n' +
  '    };\n' +
  '  }\n\n' +
  '  function ensureHeroDragListeners() {\n' +
  '    if (heroDragListenersBound || typeof document === \'undefined\') return;\n' +
  '    heroDragListenersBound = true;\n' +
  '    document.addEventListener(\'pointerdown\', function (e) {\n' +
  '      if (!e.target || e.target.tagName !== \'CANVAS\') return;\n' +
  '      var st = heroDragStateRef;\n' +
  '      if (!st || st.placingUnitKey || st.activeRuneMode) return;\n' +
  '      var wp = clientToWorld(e.clientX, e.clientY, e.target, st);\n' +
  '      var units = st.deployedUnits || [];\n' +
  '      var best = null, bestD = 42;\n' +
  '      for (var i = 0; i < units.length; i++) {\n' +
  '        var u = units[i];\n' +
  '        if (u.statueTimer > 0) continue;\n' +
  '        var d = RR.COMBAT.distance(wp.x, wp.y, u.x, u.y);\n' +
  '        if (d < bestD) { bestD = d; best = u; }\n' +
  '      }\n' +
  '      if (best) {\n' +
  '        cancelHeroHold();\n' +
  '        heroDrag.unit = best;\n' +
  '        heroDrag.active = false;\n' +
  '        heroDrag.isTouch = e.pointerType === \'touch\';\n' +
  '        heroDrag.startClientX = e.clientX;\n' +
  '        heroDrag.startClientY = e.clientY;\n' +
  '        heroDrag.camX = st.camera.x;\n' +
  '        heroDrag.camY = st.camera.y;\n' +
  '        heroDrag.worldX = best.x;\n' +
  '        heroDrag.worldY = best.y;\n' +
  '        if (heroDrag.isTouch) {\n' +
  '          heroDrag.holding = true;\n' +
  '          heroDrag.holdStartMs = Date.now();\n' +
  '          heroDrag.holdTimer = setTimeout(function () {\n' +
  '            if (!heroDrag.unit || !heroDrag.holding) return;\n' +
  '            heroDrag.holding = false;\n' +
  '            heroDrag.active = true;\n' +
  '            if (heroDragStateRef) {\n' +
  '              heroDrag.camX = heroDragStateRef.camera.x;\n' +
  '              heroDrag.camY = heroDragStateRef.camera.y;\n' +
  '            }\n' +
  '            if (RR.AUDIO && RR.AUDIO.playUiClick) RR.AUDIO.playUiClick(620);\n' +
  '          }, 1500);\n' +
  '        }\n' +
  '      }\n' +
  '    }, true);\n' +
  '    document.addEventListener(\'pointermove\', function (e) {\n' +
  '      if (!heroDrag.unit) return;\n' +
  '      var st = heroDragStateRef;\n' +
  '      var cvs = document.querySelector(\'canvas\');\n' +
  '      if (!st || !cvs) return;\n' +
  '      var dx = e.clientX - heroDrag.startClientX;\n' +
  '      var dy = e.clientY - heroDrag.startClientY;\n' +
  '      var moved = Math.hypot(dx, dy);\n' +
  '      if (heroDrag.isTouch) {\n' +
  '        if (heroDrag.holding && moved > 14) {\n' +
  '          cancelHeroHold();\n' +
  '          heroDrag.unit = null;\n' +
  '          return;\n' +
  '        }\n' +
  '      } else if (!heroDrag.active && moved >= 8) {\n' +
  '        heroDrag.active = true;\n' +
  '      }\n' +
  '      if (heroDrag.active) {\n' +
  '        st.camera.x = heroDrag.camX;\n' +
  '        st.camera.y = heroDrag.camY;\n' +
  '        var wp = clientToWorld(e.clientX, e.clientY, cvs, st);\n' +
  '        heroDrag.worldX = wp.x;\n' +
  '        heroDrag.worldY = wp.y;\n' +
  '        e.stopImmediatePropagation();\n' +
  '        e.preventDefault();\n' +
  '      }\n' +
  '    }, true);\n' +
  '    window.addEventListener(\'pointerup\', function (e) {\n' +
  '      if (!heroDrag.unit) return;\n' +
  '      cancelHeroHold();\n' +
  '      var st = heroDragStateRef;\n' +
  '      if (heroDrag.active && st && RR.UNITS.relocate) {\n' +
  '        st.camera.x = heroDrag.camX;\n' +
  '        st.camera.y = heroDrag.camY;\n' +
  '        RR.UNITS.relocate(st, heroDrag.unit, heroDrag.worldX, heroDrag.worldY);\n' +
  '        e.stopImmediatePropagation();\n' +
  '        e.preventDefault();\n' +
  '      }\n' +
  '      heroDrag.unit = null;\n' +
  '      heroDrag.active = false;\n' +
  '    }, true);\n' +
  '    window.addEventListener(\'pointercancel\', function () {\n' +
  '      cancelHeroHold();\n' +
  '      heroDrag.unit = null;\n' +
  '      heroDrag.active = false;\n' +
  '    }, true);\n' +
  '  }\n\n' +
  '  function drawHeroDragPreview(g, state) {\n' +
  '    heroDragStateRef = state;\n' +
  '    ensureHeroDragListeners();\n' +
  '    if (!heroDrag.unit) return;\n' +
  '    var u = heroDrag.unit;\n' +
  '    // Mobile 1.5s hold-to-lift charging ring\n' +
  '    if (heroDrag.holding) {\n' +
  '      var prog = Math.min(1, (Date.now() - heroDrag.holdStartMs) / 1500);\n' +
  '      g.save();\n' +
  '      g.strokeStyle = \'rgba(240, 216, 144, 0.35)\';\n' +
  '      g.lineWidth = 3;\n' +
  '      g.beginPath(); g.arc(u.x, u.y - 4, 28, 0, Math.PI * 2); g.stroke();\n' +
  '      g.strokeStyle = \'#f5d782\';\n' +
  '      g.lineWidth = 3.5;\n' +
  '      g.beginPath(); g.arc(u.x, u.y - 4, 28, -Math.PI * 0.5, -Math.PI * 0.5 + prog * Math.PI * 2); g.stroke();\n' +
  '      g.restore();\n' +
  '      return;\n' +
  '    }\n' +
  '    if (!heroDrag.active) return;\n' +
  '    var def = RR.DATA.UNITS && RR.DATA.UNITS[u.key];\n' +
  '    if (!def) return;\n' +
  '    var snapped = RR.UNITS.snapToTile ? RR.UNITS.snapToTile(heroDrag.worldX, heroDrag.worldY) : { x: heroDrag.worldX, y: heroDrag.worldY };\n' +
  '    var valid = RR.UNITS.canRelocateTo ? RR.UNITS.canRelocateTo(state, u, snapped.x, snapped.y) : false;\n' +
  '    var ts = (RR.DATA.WORLD && RR.DATA.WORLD.tileSize) || 80;\n' +
  '    var st = RR.UNITS.getStatsAtLevel(u.key, u.level || 1);\n' +
  '    g.save();\n' +
  '    // Lifted golden halo around dragged hero\n' +
  '    g.strokeStyle = \'#f5d782\';\n' +
  '    g.lineWidth = 2.6;\n' +
  '    g.beginPath(); g.arc(heroDrag.worldX, heroDrag.worldY - 12, 22, 0, Math.PI * 2); g.stroke();\n' +
  '    g.fillStyle = \'rgba(245, 215, 130, 0.22)\';\n' +
  '    g.fill();\n' +
  '    // Dashed reposition guide line\n' +
  '    g.strokeStyle = valid ? \'#ebd07c\' : \'#d45a4c\';\n' +
  '    g.lineWidth = 2;\n' +
  '    g.setLineDash([6, 6]);\n' +
  '    g.beginPath(); g.moveTo(u.x, u.y); g.lineTo(snapped.x, snapped.y); g.stroke();\n' +
  '    g.setLineDash([]);\n' +
  '    // Target tile highlight\n' +
  '    g.fillStyle = valid ? \'rgba(217, 184, 112, 0.24)\' : \'rgba(184, 75, 62, 0.28)\';\n' +
  '    g.strokeStyle = valid ? \'#f0d890\' : \'#d45a4c\';\n' +
  '    g.lineWidth = 2.2;\n' +
  '    g.fillRect(snapped.x - ts * 0.5 + 2, snapped.y - ts * 0.5 + 2, ts - 4, ts - 4);\n' +
  '    g.strokeRect(snapped.x - ts * 0.5 + 2, snapped.y - ts * 0.5 + 2, ts - 4, ts - 4);\n' +
  '    // Range ring preview at target tile\n' +
  '    drawRangeCircle(g, snapped.x, snapped.y, st.range, valid ? def.rangeColour : \'#b84b3e\', false, true);\n' +
  '    g.restore();\n' +
  '  }';

var PATCHES = [
  {
    file: 'js/renderer.js',
    marker: '/* DRAG_DROP_HEROES_V2 */',
    edits: [
      {
        search: OLD_BLOCK,
        replace: NEW_BLOCK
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
    console.log('\nDrag & drop fix is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nDrag & drop fix applied successfully!');
}

run();