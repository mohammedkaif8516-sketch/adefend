#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'js/combat.js',
    marker: 'uTgt.regenDelay = 3.0;',
    edits: [
      {
        search:
          '            uTgt.hp = Math.max(0, uTgt.hp - pr.damage);\n' +
          '            uTgt.hurtFlash = 0.28;',
        replace:
          '            uTgt.hp = Math.max(0, uTgt.hp - pr.damage);\n' +
          '            uTgt.hurtFlash = 0.28;\n' +
          '            uTgt.regenDelay = 3.0;'
      }
    ]
  },
  {
    file: 'js/units.js',
    marker: '/* HERO_OUT_OF_COMBAT_REGEN */',
    edits: [
      {
        search:
          '      hurtFlash: 0,\n' +
          '      isActive: true',
        replace:
          '      hurtFlash: 0,\n' +
          '      regenDelay: 0,\n' +
          '      isActive: true'
      },
      {
        search: '      if (u.curseTimer > 0) u.curseTimer = Math.max(0, u.curseTimer - dt);',
        replace:
          '      /* HERO_OUT_OF_COMBAT_REGEN */\n' +
          '      if (u.regenDelay > 0) {\n' +
          '        u.regenDelay = Math.max(0, u.regenDelay - dt);\n' +
          '      } else if (u.hp > 0 && u.hp < u.maxHp) {\n' +
          '        var regenRate = Math.max(3, u.maxHp * 0.025);\n' +
          '        u.hp = Math.min(u.maxHp, u.hp + regenRate * dt);\n' +
          '      }\n' +
          '      if (u.curseTimer > 0) u.curseTimer = Math.max(0, u.curseTimer - dt);'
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
    console.log('\nHero regen patch is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nOut-of-combat hero HP recovery applied successfully.');
}

run();