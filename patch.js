#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'js/runes.js',
    marker: 'type: \'lightning_rune\'',
    edits: [
      {
        search:
          '      state.impactEffects.push({ x: x, y: y, r: 64, colour: cfg.colour, life: 0.28, maxLife: 0.28 });\n' +
          '      RR.AUDIO.playUiClick(620);\n' +
          '    } else if (type === \'triangle\') {',
        replace:
          '      state.activeRuneZones.push({\n' +
          '        type: \'lightning_rune\',\n' +
          '        x: x,\n' +
          '        y: y,\n' +
          '        radius: cfg.radius * 0.85,\n' +
          '        damage: Math.round(dmg * 0.45),\n' +
          '        tickTimer: 1.0,\n' +
          '        life: 4.5 * q,\n' +
          '        maxLife: 4.5 * q,\n' +
          '        colour: cfg.colour\n' +
          '      });\n' +
          '      state.impactEffects.push({ x: x, y: y, r: 64, colour: cfg.colour, life: 0.28, maxLife: 0.28 });\n' +
          '      RR.AUDIO.playUiClick(620);\n' +
          '    } else if (type === \'triangle\') {'
      },
      {
        search:
          '      state.impactEffects.push({ x: x, y: y, r: fRad, colour: cfg.colour, life: 0.38, maxLife: 0.38 });\n' +
          '      RR.AUDIO.playUiClick(240);\n' +
          '    } else if (type === \'line\') {',
        replace:
          '      state.activeRuneZones.push({\n' +
          '        type: \'fire_rune\',\n' +
          '        x: x,\n' +
          '        y: y,\n' +
          '        radius: fRad * 0.78,\n' +
          '        dps: Math.round(24 * q),\n' +
          '        tickTimer: 0.7,\n' +
          '        life: 5.0 * q,\n' +
          '        maxLife: 5.0 * q,\n' +
          '        colour: cfg.colour\n' +
          '      });\n' +
          '      state.impactEffects.push({ x: x, y: y, r: fRad, colour: cfg.colour, life: 0.38, maxLife: 0.38 });\n' +
          '      RR.AUDIO.playUiClick(240);\n' +
          '    } else if (type === \'line\') {'
      },
      {
        search:
          '      } else if (zone.type === \'ward\') {\n' +
          '        for (var w = 0; w < state.activeEnemies.length; w++) {\n' +
          '          var wf = state.activeEnemies[w];\n' +
          '          if (RR.COMBAT.distance(zone.x, zone.y, wf.x, wf.y) <= zone.radius) {\n' +
          '            wf.slowTimer = Math.max(wf.slowTimer || 0, 0.5);\n' +
          '          }\n' +
          '        }\n' +
          '      }\n' +
          '      alive.push(zone);',
        replace:
          '      } else if (zone.type === \'ward\') {\n' +
          '        for (var w = 0; w < state.activeEnemies.length; w++) {\n' +
          '          var wf = state.activeEnemies[w];\n' +
          '          if (RR.COMBAT.distance(zone.x, zone.y, wf.x, wf.y) <= zone.radius) {\n' +
          '            wf.slowTimer = Math.max(wf.slowTimer || 0, 0.6);\n' +
          '          }\n' +
          '        }\n' +
          '        zone.healTick = (typeof zone.healTick === \'number\' ? zone.healTick : 1.1) - dt;\n' +
          '        if (zone.healTick <= 0) {\n' +
          '          zone.healTick = 1.2;\n' +
          '          var allies = state.deployedUnits.concat(state.towers);\n' +
          '          for (var a = 0; a < allies.length; a++) {\n' +
          '            if (RR.COMBAT.distance(zone.x, zone.y, allies[a].x, allies[a].y) <= zone.radius) {\n' +
          '              if (allies[a].hp < allies[a].maxHp) allies[a].hp = Math.min(allies[a].maxHp, allies[a].hp + 12);\n' +
          '              allies[a].curseTimer = 0;\n' +
          '            }\n' +
          '          }\n' +
          '        }\n' +
          '      } else if (zone.type === \'lightning_rune\') {\n' +
          '        zone.tickTimer -= dt;\n' +
          '        if (zone.tickTimer <= 0) {\n' +
          '          zone.tickTimer = 1.1;\n' +
          '          var nearest = null;\n' +
          '          var bestD = zone.radius;\n' +
          '          for (var le = 0; le < state.activeEnemies.length; le++) {\n' +
          '            var lf = state.activeEnemies[le];\n' +
          '            if (lf.hp <= 0) continue;\n' +
          '            var ld = RR.COMBAT.distance(zone.x, zone.y, lf.x, lf.y);\n' +
          '            if (ld <= bestD) {\n' +
          '              bestD = ld;\n' +
          '              nearest = lf;\n' +
          '            }\n' +
          '          }\n' +
          '          if (nearest) {\n' +
          '            nearest.hp = Math.max(0, nearest.hp - zone.damage);\n' +
          '            nearest.hitFlash = 0.2;\n' +
          '            state.impactEffects.push({\n' +
          '              type: \'chain\', x: zone.x, y: zone.y, tx: nearest.x, ty: nearest.y - 8, colour: zone.colour, life: 0.25, maxLife: 0.25\n' +
          '            });\n' +
          '          }\n' +
          '        }\n' +
          '      } else if (zone.type === \'fire_rune\') {\n' +
          '        zone.tickTimer -= dt;\n' +
          '        if (zone.tickTimer <= 0) {\n' +
          '          zone.tickTimer = 0.75;\n' +
          '          var burnedAny = false;\n' +
          '          for (var fe = 0; fe < state.activeEnemies.length; fe++) {\n' +
          '            var ff = state.activeEnemies[fe];\n' +
          '            if (ff.hp <= 0) continue;\n' +
          '            if (RR.COMBAT.distance(zone.x, zone.y, ff.x, ff.y) <= zone.radius) {\n' +
          '              ff.hp = Math.max(0, ff.hp - Math.round(zone.dps * 0.75));\n' +
          '              ff.burnTimer = Math.max(ff.burnTimer || 0, 2.5);\n' +
          '              ff.hitFlash = 0.16;\n' +
          '              burnedAny = true;\n' +
          '            }\n' +
          '          }\n' +
          '          if (burnedAny) {\n' +
          '            state.impactEffects.push({ x: zone.x, y: zone.y, r: zone.radius, colour: zone.colour, life: 0.28, maxLife: 0.28 });\n' +
          '          }\n' +
          '        }\n' +
          '      }\n' +
          '      alive.push(zone);'
      }
    ]
  },
  {
    file: 'js/renderer.js',
    marker: 'function drawRuneLabel(g, x, y, text, colour)',
    edits: [
      {
        search:
          '  function drawRuneZonesAndStroke(g, state) {\n' +
          '    // Active Ward rings and Frost Walls\n' +
          '    if (state.activeRuneZones && state.activeRuneZones.length) {\n' +
          '      for (var i = 0; i < state.activeRuneZones.length; i++) {\n' +
          '        var z = state.activeRuneZones[i];\n' +
          '        var alpha = Math.min(1, z.life / Math.min(1.5, z.maxLife));\n' +
          '        g.save();\n' +
          '        g.globalAlpha = alpha * 0.78;\n' +
          '        if (z.type === \'ward\') {\n' +
          '          g.fillStyle = \'rgba(209, 178, 98, 0.14)\';\n' +
          '          g.beginPath();\n' +
          '          g.arc(z.x, z.y, z.radius, 0, Math.PI * 2);\n' +
          '          g.fill();\n' +
          '          g.strokeStyle = z.colour;\n' +
          '          g.lineWidth = 2.6;\n' +
          '          g.stroke();\n' +
          '        } else if (z.type === \'frost_wall\') {\n' +
          '          g.strokeStyle = \'#345869\';\n' +
          '          g.lineWidth = 14;\n' +
          '          g.lineCap = \'round\';\n' +
          '          g.beginPath();\n' +
          '          g.moveTo(z.ax, z.ay);\n' +
          '          g.lineTo(z.bx, z.by);\n' +
          '          g.stroke();\n' +
          '          g.strokeStyle = \'#9bc6d9\';\n' +
          '          g.lineWidth = 7;\n' +
          '          g.stroke();\n' +
          '        }\n' +
          '        g.restore();\n' +
          '      }\n' +
          '    }',
        replace:
          '  function drawRuneLabel(g, x, y, text, colour) {\n' +
          '    g.save();\n' +
          '    g.font = \'700 10px "Trebuchet MS", sans-serif\';\n' +
          '    g.textAlign = \'center\';\n' +
          '    var tw = g.measureText(text).width + 12;\n' +
          '    g.fillStyle = \'rgba(28, 24, 20, 0.84)\';\n' +
          '    g.fillRect(x - tw * 0.5, y - 9, tw, 15);\n' +
          '    g.strokeStyle = colour;\n' +
          '    g.lineWidth = 1.2;\n' +
          '    g.strokeRect(x - tw * 0.5, y - 9, tw, 15);\n' +
          '    g.fillStyle = \'#f2e5c9\';\n' +
          '    g.fillText(text, x, y + 2);\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawRuneZonesAndStroke(g, state) {\n' +
          '    var isHigh = state.graphics === \'high\';\n' +
          '    var pulse = isHigh ? 0.5 + 0.5 * Math.sin(state.elapsed * 4.2) : 0.5;\n' +
          '    // Inscribed ground runes showing their active area & effect\n' +
          '    if (state.activeRuneZones && state.activeRuneZones.length) {\n' +
          '      for (var i = 0; i < state.activeRuneZones.length; i++) {\n' +
          '        var z = state.activeRuneZones[i];\n' +
          '        var pct = z.maxLife > 0 ? Math.max(0, Math.min(1, z.life / z.maxLife)) : 0;\n' +
          '        var alpha = Math.min(1, z.life / Math.min(1.2, z.maxLife));\n' +
          '        g.save();\n' +
          '        g.globalAlpha = alpha * 0.88;\n' +
          '        if (z.type === \'ward\') {\n' +
          '          // Inscribed golden Ward circle + inner shield cross + duration arc\n' +
          '          g.fillStyle = \'rgba(209, 178, 98, 0.14)\';\n' +
          '          g.beginPath(); g.arc(z.x, z.y, z.radius, 0, Math.PI * 2); g.fill();\n' +
          '          g.strokeStyle = \'rgba(209, 178, 98, 0.45)\';\n' +
          '          g.lineWidth = 1.6;\n' +
          '          g.beginPath(); g.arc(z.x, z.y, z.radius * 0.78, 0, Math.PI * 2); g.stroke();\n' +
          '          g.strokeStyle = z.colour;\n' +
          '          g.lineWidth = 3;\n' +
          '          g.beginPath(); g.arc(z.x, z.y, z.radius, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2); g.stroke();\n' +
          '          // Center heal cross\n' +
          '          g.strokeStyle = \'#ebd38a\';\n' +
          '          g.lineWidth = 2.6;\n' +
          '          g.beginPath();\n' +
          '          g.moveTo(z.x - 9, z.y); g.lineTo(z.x + 9, z.y);\n' +
          '          g.moveTo(z.x, z.y - 9); g.lineTo(z.x, z.y + 9);\n' +
          '          g.stroke();\n' +
          '          drawRuneLabel(g, z.x, z.y + 24, \'WARD · Heal & Slow\', z.colour);\n' +
          '        } else if (z.type === \'lightning_rune\') {\n' +
          '          // Inscribed storm-blue Zigzag rune on the ground\n' +
          '          g.fillStyle = \'rgba(139, 180, 212, 0.11)\';\n' +
          '          g.beginPath(); g.arc(z.x, z.y, z.radius, 0, Math.PI * 2); g.fill();\n' +
          '          g.strokeStyle = z.colour;\n' +
          '          g.lineWidth = 2.4;\n' +
          '          g.setLineDash([7, 5]);\n' +
          '          g.beginPath(); g.arc(z.x, z.y, z.radius, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2); g.stroke();\n' +
          '          g.setLineDash([]);\n' +
          '          // Carved lightning bolt sigil\n' +
          '          g.strokeStyle = \'#b5d7f0\';\n' +
          '          g.lineWidth = 3.2;\n' +
          '          g.lineJoin = \'miter\';\n' +
          '          g.beginPath();\n' +
          '          g.moveTo(z.x - 14, z.y - 16);\n' +
          '          g.lineTo(z.x + 6, z.y - 3);\n' +
          '          g.lineTo(z.x - 6, z.y + 3);\n' +
          '          g.lineTo(z.x + 14, z.y + 16);\n' +
          '          g.stroke();\n' +
          '          drawRuneLabel(g, z.x, z.y + 28, \'LIGHTNING · Zaps Foes\', z.colour);\n' +
          '        } else if (z.type === \'fire_rune\') {\n' +
          '          // Inscribed ember Triangle rune on the ground\n' +
          '          g.fillStyle = \'rgba(201, 98, 52, \' + (0.14 + pulse * 0.06).toFixed(2) + \')\';\n' +
          '          g.beginPath(); g.arc(z.x, z.y, z.radius, 0, Math.PI * 2); g.fill();\n' +
          '          g.strokeStyle = z.colour;\n' +
          '          g.lineWidth = 2.6;\n' +
          '          g.beginPath(); g.arc(z.x, z.y, z.radius, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2); g.stroke();\n' +
          '          // Carved equilateral fire triangle\n' +
          '          var tr = 22;\n' +
          '          g.strokeStyle = \'#e68c57\';\n' +
          '          g.lineWidth = 3;\n' +
          '          g.beginPath();\n' +
          '          g.moveTo(z.x, z.y - tr);\n' +
          '          g.lineTo(z.x + tr * 0.88, z.y + tr * 0.65);\n' +
          '          g.lineTo(z.x - tr * 0.88, z.y + tr * 0.65);\n' +
          '          g.closePath();\n' +
          '          g.stroke();\n' +
          '          drawRuneLabel(g, z.x, z.y + 28, \'FIRE · Burns Area\', z.colour);\n' +
          '        } else if (z.type === \'frost_wall\') {\n' +
          '          // Crystalline Frost Wall barrier + ice spikes along the drawn line\n' +
          '          g.strokeStyle = \'#2f5061\';\n' +
          '          g.lineWidth = 16;\n' +
          '          g.lineCap = \'round\';\n' +
          '          g.beginPath(); g.moveTo(z.ax, z.ay); g.lineTo(z.bx, z.by); g.stroke();\n' +
          '          g.strokeStyle = \'#9bc6d9\';\n' +
          '          g.lineWidth = 8;\n' +
          '          g.stroke();\n' +
          '          // Faceted ice crystals along the wall\n' +
          '          var mx = (z.ax + z.bx) * 0.5;\n' +
          '          var my = (z.ay + z.by) * 0.5;\n' +
          '          g.fillStyle = \'#cde6f0\';\n' +
          '          for (var c = 0; c <= 4; c++) {\n' +
          '            var frac = c / 4;\n' +
          '            var cx = z.ax + (z.bx - z.ax) * frac;\n' +
          '            var cy = z.ay + (z.by - z.ay) * frac;\n' +
          '            g.beginPath();\n' +
          '            g.moveTo(cx, cy - 11);\n' +
          '            g.lineTo(cx + 5, cy);\n' +
          '            g.lineTo(cx, cy + 7);\n' +
          '            g.lineTo(cx - 5, cy);\n' +
          '            g.closePath();\n' +
          '            g.fill();\n' +
          '          }\n' +
          '          drawRuneLabel(g, mx, my + 24, \'FROST WALL · Chills\', z.colour);\n' +
          '        }\n' +
          '        g.restore();\n' +
          '      }\n' +
          '    }'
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
    console.log('\nRune visual patch is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nGround rune visuals applied successfully.');
}

run();