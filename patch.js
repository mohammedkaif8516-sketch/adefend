#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'index.html',
    marker: 'id="insp-ability"',
    edits: [
      {
        search: '<span id="phase-subtitle" class="game-subtitle">Phase 6 · Flying Units</span>',
        replace: '<span id="phase-subtitle" class="game-subtitle">Phase 7 · Enemy Abilities</span>'
      },
      {
        search: '      <p id="insp-role" class="insp-role"></p>',
        replace:
          '      <p id="insp-role" class="insp-role"></p>\n' +
          '      <p id="insp-ability" class="insp-ability hidden"></p>'
      }
    ]
  },
  {
    file: 'styles.css',
    marker: '.insp-ability {',
    edits: [
      {
        search: '/* === ANCHOR: CSS_RESPONSIVE === */',
        replace:
          '.insp-ability {\n' +
          '  margin: -2px 0 8px;\n' +
          '  padding: 5px 8px;\n' +
          '  background: rgba(83, 49, 75, 0.12);\n' +
          '  border-left: 3px solid #6e3f63;\n' +
          '  border-radius: 3px;\n' +
          '  font-size: 11.5px;\n' +
          '  line-height: 1.35;\n' +
          '  color: #3d2437;\n' +
          '}\n\n' +
          '/* === ANCHOR: CSS_RESPONSIVE === */'
      }
    ]
  },
  {
    file: 'js/data.js',
    marker: 'key: \'gargoyle\'',
    edits: [
      {
        search:
          '        { key: \'harpy\', count: 4, path: \'air\', interval: 1.1 },\n' +
          '        { key: \'goblin\', count: 5, path: \'main\', interval: 0.8 }',
        replace:
          '        { key: \'harpy\', count: 4, path: \'air\', interval: 1.1 },\n' +
          '        { key: \'gargoyle\', count: 2, path: \'air\', interval: 2.1 },\n' +
          '        { key: \'goblin\', count: 5, path: \'main\', interval: 0.8 }'
      },
      {
        search:
          '        { key: \'wraith\', count: 4, path: \'air\', interval: 1.25 },\n' +
          '        { key: \'skeleton\', count: 6, path: \'main\', interval: 0.85 }',
        replace:
          '        { key: \'wraith\', count: 4, path: \'air\', interval: 1.25 },\n' +
          '        { key: \'necromancer\', count: 1, path: \'main\', interval: 1.8 },\n' +
          '        { key: \'skeleton\', count: 6, path: \'main\', interval: 0.85 }'
      },
      {
        search:
          '        { key: \'harpy\', count: 3, path: \'air\', interval: 0.95 },\n' +
          '        { key: \'warlock\', count: 1, path: \'main\', interval: 1.0 }',
        replace:
          '        { key: \'harpy\', count: 3, path: \'air\', interval: 0.95 },\n' +
          '        { key: \'gargoyle\', count: 2, path: \'air\', interval: 1.8 },\n' +
          '        { key: \'necromancer\', count: 1, path: \'north\', interval: 1.5 },\n' +
          '        { key: \'warlock\', count: 1, path: \'main\', interval: 1.0 }'
      }
    ]
  },
  {
    file: 'js/state.js',
    marker: 'phase: 7,',
    edits: [
      {
        search: '      phase: 6,',
        replace: '      phase: 7,'
      }
    ]
  },
  {
    file: 'js/enemies.js',
    marker: 'foe.stoneTimer',
    edits: [
      {
        search:
          '      villageDamage: key === \'warlock\' || key === \'elder_dragon\' ? 3 : 1,\n' +
          '      isActive: true\n' +
          '    };',
        replace:
          '      villageDamage: key === \'warlock\' || key === \'elder_dragon\' ? 3 : 1,\n' +
          '      abilityCooldown: 3.5,\n' +
          '      reassembled: false,\n' +
          '      stoneUsed: false,\n' +
          '      stoneTimer: 0,\n' +
          '      isActive: true\n' +
          '    };'
      },
      {
        search: '    var roster = [\'goblin\', \'bat_swarm\', \'golem\', \'harpy\', \'wraith\', \'warlock\'];',
        replace: '    var roster = [\'skeleton\', \'troll\', \'gargoyle\', \'necromancer\', \'warlock\', \'goblin\'];'
      },
      {
        search:
          '      if (foe.slowTimer > 0) foe.slowTimer = Math.max(0, foe.slowTimer - dt);\n' +
          '      if (foe.burnTimer > 0) foe.burnTimer = Math.max(0, foe.burnTimer - dt);\n' +
          '      if (foe.frostTimer > 0) foe.frostTimer = Math.max(0, foe.frostTimer - dt);\n' +
          '      var effSpeed = foe.slowTimer > 0 ? foe.speed * 0.55 : foe.speed;\n' +
          '      var step = effSpeed * dt;',
        replace:
          '      if (foe.slowTimer > 0) foe.slowTimer = Math.max(0, foe.slowTimer - dt);\n' +
          '      if (foe.burnTimer > 0) foe.burnTimer = Math.max(0, foe.burnTimer - dt);\n' +
          '      if (foe.frostTimer > 0) foe.frostTimer = Math.max(0, foe.frostTimer - dt);\n' +
          '      // Troll: Regenerate unless burning\n' +
          '      if (foe.key === \'troll\' && foe.hp > 0 && foe.hp < foe.maxHp && !(foe.burnTimer > 0)) {\n' +
          '        foe.hp = Math.min(foe.maxHp, foe.hp + 9 * dt);\n' +
          '      }\n' +
          '      // Gargoyle: Turn to Stone once below 45% HP\n' +
          '      if (foe.key === \'gargoyle\' && !foe.stoneUsed && foe.hp > 0 && foe.hp < foe.maxHp * 0.45) {\n' +
          '        foe.stoneUsed = true;\n' +
          '        foe.stoneTimer = 3.2;\n' +
          '        state.floatingTexts.push({\n' +
          '          x: foe.x, y: foe.y - 34, text: \'Stone Form!\', colour: \'#c2c0cc\', life: 1.0, maxLife: 1.0\n' +
          '        });\n' +
          '      }\n' +
          '      if (foe.stoneTimer > 0) {\n' +
          '        foe.stoneTimer = Math.max(0, foe.stoneTimer - dt);\n' +
          '        foe.hp = Math.min(foe.maxHp, foe.hp + foe.maxHp * 0.08 * dt);\n' +
          '      }\n' +
          '      // Necromancer: Raise Fallen skeleton on its path\n' +
          '      if (foe.key === \'necromancer\' && foe.hp > 0) {\n' +
          '        foe.abilityCooldown -= dt;\n' +
          '        if (foe.abilityCooldown <= 0) {\n' +
          '          foe.abilityCooldown = 6.5;\n' +
          '          var raised = spawn(state, \'skeleton\', foe.pathId);\n' +
          '          if (raised) {\n' +
          '            raised.x = foe.x - 18;\n' +
          '            raised.y = foe.y + 4;\n' +
          '            raised.waypointIndex = foe.waypointIndex;\n' +
          '            raised.reassembled = true;\n' +
          '          }\n' +
          '          state.floatingTexts.push({\n' +
          '            x: foe.x, y: foe.y - 34, text: \'Raise Fallen!\', colour: \'#a9c49e\', life: 1.1, maxLife: 1.1\n' +
          '          });\n' +
          '          RR.AUDIO.playUiClick(210);\n' +
          '        }\n' +
          '      }\n' +
          '      // Warlock: Hex Curse slows nearby defenders & towers\n' +
          '      if (foe.key === \'warlock\' && foe.hp > 0) {\n' +
          '        foe.abilityCooldown -= dt;\n' +
          '        if (foe.abilityCooldown <= 0) {\n' +
          '          foe.abilityCooldown = 5.0;\n' +
          '          var wDef = getDefinition(\'warlock\');\n' +
          '          var cursedAny = false;\n' +
          '          var allies = state.towers.concat(state.deployedUnits);\n' +
          '          for (var a = 0; a < allies.length; a++) {\n' +
          '            if (RR.COMBAT.distance(foe.x, foe.y, allies[a].x, allies[a].y) <= wDef.stats.range) {\n' +
          '              allies[a].curseTimer = 4.0;\n' +
          '              cursedAny = true;\n' +
          '            }\n' +
          '          }\n' +
          '          if (cursedAny) {\n' +
          '            state.floatingTexts.push({\n' +
          '              x: foe.x, y: foe.y - 36, text: \'Hex Curse!\', colour: \'#c78bb8\', life: 1.1, maxLife: 1.1\n' +
          '            });\n' +
          '            RR.AUDIO.playUiClick(175);\n' +
          '          }\n' +
          '        }\n' +
          '      }\n' +
          '      var effSpeed = foe.stoneTimer > 0 ? 0 : (foe.slowTimer > 0 ? foe.speed * 0.55 : foe.speed);\n' +
          '      var step = effSpeed * dt;'
      }
    ]
  },
  {
    file: 'js/combat.js',
    marker: 'Reassemble!',
    edits: [
      {
        search:
          '    // Wraiths resist physical (non-armour-piercing) attacks\n' +
          '    if (foe.key === \'wraith\' && !pierceArmour) {\n' +
          '      mitigated = Math.max(2, Math.round(mitigated * 0.5));\n' +
          '    }',
        replace:
          '    // Wraiths resist physical (non-armour-piercing) attacks\n' +
          '    if (foe.key === \'wraith\' && !pierceArmour) {\n' +
          '      mitigated = Math.max(2, Math.round(mitigated * 0.5));\n' +
          '    }\n' +
          '    // Petrified Gargoyles shrug off 75% of incoming damage\n' +
          '    if (foe.stoneTimer > 0) {\n' +
          '      mitigated = Math.max(1, Math.round(mitigated * 0.25));\n' +
          '    }'
      },
      {
        search:
          '      if (tw.cooldown > 0) tw.cooldown -= dt;\n' +
          '      if (tw.recoil > 0) tw.recoil = Math.max(0, tw.recoil - dt * 4);',
        replace:
          '      if (tw.curseTimer > 0) tw.curseTimer = Math.max(0, tw.curseTimer - dt);\n' +
          '      if (tw.cooldown > 0) tw.cooldown -= dt * (tw.curseTimer > 0 ? 0.55 : 1);\n' +
          '      if (tw.recoil > 0) tw.recoil = Math.max(0, tw.recoil - dt * 4);'
      },
      {
        search:
          '      if (en.hp > 0) {\n' +
          '        survivors.push(en);\n' +
          '      } else {',
        replace:
          '      if (en.hp > 0) {\n' +
          '        survivors.push(en);\n' +
          '      } else if (en.key === \'skeleton\' && !en.reassembled && !(en.burnTimer > 0)) {\n' +
          '        en.reassembled = true;\n' +
          '        en.hp = Math.round(en.maxHp * 0.45);\n' +
          '        en.slowTimer = 0.8;\n' +
          '        state.floatingTexts.push({\n' +
          '          x: en.x, y: en.y - 30, text: \'Reassemble!\', colour: \'#dfd7c3\', life: 1.0, maxLife: 1.0\n' +
          '        });\n' +
          '        RR.AUDIO.playUiClick(260);\n' +
          '        survivors.push(en);\n' +
          '      } else {'
      }
    ]
  },
  {
    file: 'js/units.js',
    marker: 'u.curseTimer',
    edits: [
      {
        search:
          '      if (u.cooldown > 0) u.cooldown -= dt;\n' +
          '      if (u.attackFlash > 0) u.attackFlash = Math.max(0, u.attackFlash - dt * 4);',
        replace:
          '      if (u.curseTimer > 0) u.curseTimer = Math.max(0, u.curseTimer - dt);\n' +
          '      if (u.cooldown > 0) u.cooldown -= dt * (u.curseTimer > 0 ? 0.55 : 1);\n' +
          '      if (u.attackFlash > 0) u.attackFlash = Math.max(0, u.attackFlash - dt * 4);'
      }
    ]
  },
  {
    file: 'js/renderer.js',
    marker: 'function drawNecromancer(g, t)',
    edits: [
      {
        search:
          '    } else if (key === \'bat_swarm\') {\n' +
          '      drawBatSwarm(g, animPhase);\n' +
          '    } else {\n' +
          '      drawArchmage(g, animPhase);\n' +
          '    }',
        replace:
          '    } else if (key === \'bat_swarm\') {\n' +
          '      drawBatSwarm(g, animPhase);\n' +
          '    } else if (key === \'necromancer\') {\n' +
          '      drawNecromancer(g, animPhase);\n' +
          '    } else if (key === \'gargoyle\') {\n' +
          '      drawGargoyle(g, animPhase);\n' +
          '    } else {\n' +
          '      drawArchmage(g, animPhase);\n' +
          '    }'
      },
      {
        search:
          '      // Overhead enemy HP bar\n' +
          '      var ratio = foe.maxHp > 0 ? foe.hp / foe.maxHp : 0;\n' +
          '      g.save();\n' +
          '      g.fillStyle = \'rgba(24, 20, 18, 0.8)\';\n' +
          '      g.fillRect(foe.x - 19, foe.y - 38, 38, 6);\n' +
          '      g.fillStyle = \'#b84b3e\';\n' +
          '      g.fillRect(foe.x - 18, foe.y - 37, Math.max(0, 36 * ratio), 4);\n' +
          '      g.restore();',
        replace:
          '      // Stone Form / Burn / Frost subtle status cues\n' +
          '      if (foe.stoneTimer > 0) {\n' +
          '        g.save();\n' +
          '        g.strokeStyle = \'#9fa2ab\';\n' +
          '        g.lineWidth = 2.6;\n' +
          '        g.beginPath();\n' +
          '        g.arc(foe.x, foe.y - 8, 22, 0, Math.PI * 2);\n' +
          '        g.stroke();\n' +
          '        g.restore();\n' +
          '      }\n' +
          '      // Overhead enemy HP bar\n' +
          '      var ratio = foe.maxHp > 0 ? foe.hp / foe.maxHp : 0;\n' +
          '      g.save();\n' +
          '      g.fillStyle = \'rgba(24, 20, 18, 0.8)\';\n' +
          '      g.fillRect(foe.x - 19, foe.y - 38, 38, 6);\n' +
          '      g.fillStyle = foe.stoneTimer > 0 ? \'#8e929c\' : \'#b84b3e\';\n' +
          '      g.fillRect(foe.x - 18, foe.y - 37, Math.max(0, 36 * ratio), 4);\n' +
          '      g.restore();'
      },
      {
        search: '      drawTowerArt(g, tw);',
        replace:
          '      drawTowerArt(g, tw);\n' +
          '      if (tw.curseTimer > 0) {\n' +
          '        g.save();\n' +
          '        g.strokeStyle = \'#9e5c8e\';\n' +
          '        g.lineWidth = 2;\n' +
          '        g.setLineDash([5, 4]);\n' +
          '        g.beginPath();\n' +
          '        g.arc(tw.x, tw.y - 10, 26, 0, Math.PI * 2);\n' +
          '        g.stroke();\n' +
          '        g.restore();\n' +
          '      }'
      },
      {
        search: '  /* === ANCHOR: RENDERER_EXPORTS === */',
        replace:
          '  function drawNecromancer(g, t) {\n' +
          '    // Tattered moss-black robe\n' +
          '    g.fillStyle = \'#2c332d\';\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(-13, 17);\n' +
          '    g.lineTo(-9, -12);\n' +
          '    g.lineTo(9, -12);\n' +
          '    g.lineTo(13, 17);\n' +
          '    g.closePath();\n' +
          '    g.fill();\n' +
          '    g.strokeStyle = \'#181c19\';\n' +
          '    g.lineWidth = 1.6;\n' +
          '    g.stroke();\n' +
          '    // Bone shoulder mantle\n' +
          '    g.strokeStyle = \'#cfc8b4\';\n' +
          '    g.lineWidth = 2;\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(-10, -8);\n' +
          '    g.lineTo(10, -8);\n' +
          '    g.stroke();\n' +
          '    // Deep hood & pale eyes\n' +
          '    g.fillStyle = \'#242b25\';\n' +
          '    g.beginPath();\n' +
          '    g.arc(0, -15, 7, 0, Math.PI * 2);\n' +
          '    g.fill();\n' +
          '    g.fillStyle = \'#8eb882\';\n' +
          '    g.fillRect(-2.5, -16, 2, 1.8);\n' +
          '    g.fillRect(1.5, -16, 2, 1.8);\n' +
          '    // Skull-topped staff\n' +
          '    var bob = Math.sin(t * 2.6) * 1.2;\n' +
          '    g.strokeStyle = \'#4a3b2c\';\n' +
          '    g.lineWidth = 2.6;\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(13, 16);\n' +
          '    g.lineTo(14, -20 + bob);\n' +
          '    g.stroke();\n' +
          '    g.fillStyle = \'#d4ccb8\';\n' +
          '    g.beginPath();\n' +
          '    g.arc(14, -22 + bob, 4, 0, Math.PI * 2);\n' +
          '    g.fill();\n' +
          '  }\n\n' +
          '  function drawGargoyle(g, t) {\n' +
          '    var flap = Math.sin(t * 4.8) * 8;\n' +
          '    // Chiseled slate wings\n' +
          '    g.fillStyle = \'#5b5866\';\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(-3, -4);\n' +
          '    g.lineTo(-22, -18 + flap);\n' +
          '    g.lineTo(-14, 4 + flap * 0.4);\n' +
          '    g.closePath();\n' +
          '    g.fill();\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(3, -4);\n' +
          '    g.lineTo(22, -18 - flap);\n' +
          '    g.lineTo(14, 4 - flap * 0.4);\n' +
          '    g.closePath();\n' +
          '    g.fill();\n' +
          '    // Compact granite torso & horned head\n' +
          '    g.fillStyle = \'#6e6a78\';\n' +
          '    g.beginPath();\n' +
          '    g.ellipse(0, 1, 9.5, 11, 0, 0, Math.PI * 2);\n' +
          '    g.fill();\n' +
          '    g.strokeStyle = \'#383540\';\n' +
          '    g.lineWidth = 1.6;\n' +
          '    g.stroke();\n' +
          '    g.beginPath();\n' +
          '    g.arc(0, -11, 6, 0, Math.PI * 2);\n' +
          '    g.fill();\n' +
          '    // Stone horns\n' +
          '    g.strokeStyle = \'#928e9c\';\n' +
          '    g.lineWidth = 1.8;\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(-4, -15);\n' +
          '    g.lineTo(-8, -21);\n' +
          '    g.moveTo(4, -15);\n' +
          '    g.lineTo(8, -21);\n' +
          '    g.stroke();\n' +
          '  }\n\n' +
          '  /* === ANCHOR: RENDERER_EXPORTS === */'
      }
    ]
  },
  {
    file: 'js/ui.js',
    marker: 'inspAbility:',
    edits: [
      {
        search: '      inspRole: document.getElementById(\'insp-role\'),',
        replace:
          '      inspRole: document.getElementById(\'insp-role\'),\n' +
          '      inspAbility: document.getElementById(\'insp-ability\'),'
      },
      {
        search: '    els.inspRole.textContent = def.role;',
        replace:
          '    els.inspRole.textContent = def.role;\n' +
          '    if (def.ability) {\n' +
          '      els.inspAbility.classList.remove(\'hidden\');\n' +
          '      els.inspAbility.textContent = \'Ability: \' + def.ability + (def.counter ? \' · Counter: \' + def.counter : \'\');\n' +
          '    } else {\n' +
          '      els.inspAbility.classList.add(\'hidden\');\n' +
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
    console.log('\nPhase 7 is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nPhase 7 applied successfully.');
}

run();