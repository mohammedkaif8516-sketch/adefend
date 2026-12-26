#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'index.html',
    marker: 'id="btn-speed-toggle"',
    edits: [
      {
        search: '<span id="phase-subtitle" class="game-subtitle">Phase 19 · Codex &amp; Quests</span>',
        replace: '<span id="phase-subtitle" class="game-subtitle">Storybook Strategy · v1.0</span>'
      },
      {
        search: '        <!-- === ANCHOR: HTML_TOP_CONTROLS_END === -->',
        replace:
          '        <button id="btn-speed-toggle" class="iron-btn" type="button" aria-pressed="false" title="Toggle 1x / 2x Battle Speed">\n' +
          '          <span id="label-speed" class="btn-label" style="display:inline">1&times;</span>\n' +
          '        </button>\n' +
          '        <!-- === ANCHOR: HTML_TOP_CONTROLS_END === -->'
      }
    ]
  },
  {
    file: 'js/state.js',
    marker: 'gameSpeed: 1,',
    edits: [
      {
        search: '      phase: 19,',
        replace: '      phase: 20,'
      },
      {
        search: '      /* === ANCHOR: STATE_EXTRA_FIELDS === */\n      particles: []',
        replace:
          '      gameSpeed: 1,\n' +
          '      /* === ANCHOR: STATE_EXTRA_FIELDS === */\n' +
          '      particles: []'
      }
    ]
  },
  {
    file: 'js/enemies.js',
    marker: 'state.runicTraps = [];',
    edits: [
      {
        search:
          '    state.activeEnemies = [];\n' +
          '    state.projectiles = [];\n' +
          '    state.impactEffects = [];',
        replace:
          '    state.activeEnemies = [];\n' +
          '    state.projectiles = [];\n' +
          '    state.impactEffects = [];\n' +
          '    state.deathEffects = [];\n' +
          '    state.runicTraps = [];\n' +
          '    state.spiritWolves = [];\n' +
          '    state.activeRuneZones = [];\n' +
          '    state.grimoireDrops = [];'
      }
    ]
  },
  {
    file: 'js/combat.js',
    marker: 'if (aliveFx.length > 24)',
    edits: [
      {
        search: '    state.floatingTexts = aliveTxt;',
        replace:
          '    if (aliveTxt.length > 18) aliveTxt = aliveTxt.slice(aliveTxt.length - 18);\n' +
          '    state.floatingTexts = aliveTxt;'
      },
      {
        search: '    state.impactEffects = aliveFx;',
        replace:
          '    if (aliveFx.length > 24) aliveFx = aliveFx.slice(aliveFx.length - 24);\n' +
          '    state.impactEffects = aliveFx;'
      }
    ]
  },
  {
    file: 'js/ui.js',
    marker: 'btnSpeed:',
    edits: [
      {
        search: '      codexBody: document.getElementById(\'codex-body\')',
        replace:
          '      codexBody: document.getElementById(\'codex-body\'),\n' +
          '      btnSpeed: document.getElementById(\'btn-speed-toggle\'),\n' +
          '      labelSpeed: document.getElementById(\'label-speed\')'
      },
      {
        search:
          '    els.btnCodexClose.addEventListener(\'click\', function () {\n' +
          '      RR.AUDIO.playUiClick(300);\n' +
          '      handlers.onToggleCodex();\n' +
          '    });',
        replace:
          '    els.btnCodexClose.addEventListener(\'click\', function () {\n' +
          '      RR.AUDIO.playUiClick(300);\n' +
          '      handlers.onToggleCodex();\n' +
          '    });\n' +
          '    els.btnSpeed.addEventListener(\'click\', function () {\n' +
          '      RR.AUDIO.playUiClick(410);\n' +
          '      handlers.onToggleSpeed();\n' +
          '    });'
      },
      {
        search: '    els.labelPause.textContent = state.manualPaused ? \'Resume\' : \'Pause\';',
        replace:
          '    els.labelPause.textContent = state.manualPaused ? \'Resume\' : \'Pause\';\n' +
          '    els.btnSpeed.setAttribute(\'aria-pressed\', state.gameSpeed > 1 ? \'true\' : \'false\');\n' +
          '    els.labelSpeed.textContent = state.gameSpeed + \'×\';'
      }
    ]
  },
  {
    file: 'js/main.js',
    marker: 'onToggleSpeed:',
    edits: [
      {
        search:
          '      } else if (ev.key === \'0\') {\n' +
          '        resetCamera();\n' +
          '      }',
        replace:
          '      } else if (ev.key === \'0\') {\n' +
          '        resetCamera();\n' +
          '      } else if (ev.key === \'Escape\') {\n' +
          '        state.placingUnitKey = null;\n' +
          '        state.runeMode = false;\n' +
          '        state.runeTapCast = null;\n' +
          '        state.activeGrimoireCardId = null;\n' +
          '        state.selectedPadId = null;\n' +
          '        state.selectedUid = null;\n' +
          '        state.showcaseOpen = false;\n' +
          '        state.grimoireOpen = false;\n' +
          '        state.campaign.open = false;\n' +
          '        state.codex.open = false;\n' +
          '        RR.UI.sync(state);\n' +
          '      }'
      },
      {
        search:
          '    var dt = Math.min(0.05, (now - lastFrameTime) / 1000);\n' +
          '    lastFrameTime = now;\n\n' +
          '    state.elapsed += dt;\n' +
          '    updateCamera(dt);\n' +
          '    RR.RENDERER.updateParticles(state, dt);\n' +
          '    RR.ECONOMY.update(state, dt);\n' +
          '    RR.UNITS.update(state, dt);\n' +
          '    RR.ENEMIES.update(state, dt);\n' +
          '    RR.COMBAT.update(state, dt);\n' +
          '    RR.GRIMOIRE.update(state, dt);\n' +
          '    RR.RUNES.update(state, dt);',
        replace:
          '    var rawDt = Math.min(0.05, (now - lastFrameTime) / 1000);\n' +
          '    lastFrameTime = now;\n' +
          '    var dt = rawDt;\n' +
          '    var simDt = rawDt * (state.gameSpeed || 1);\n\n' +
          '    state.elapsed += simDt;\n' +
          '    updateCamera(rawDt);\n' +
          '    RR.RENDERER.updateParticles(state, simDt);\n' +
          '    RR.ECONOMY.update(state, simDt);\n' +
          '    RR.UNITS.update(state, simDt);\n' +
          '    RR.ENEMIES.update(state, simDt);\n' +
          '    RR.COMBAT.update(state, simDt);\n' +
          '    RR.GRIMOIRE.update(state, simDt);\n' +
          '    RR.RUNES.update(state, simDt);'
      },
      {
        search:
          '      onSelectCodexTab: function (tab) {\n' +
          '        state.codex.tab = tab;\n' +
          '        RR.UI.sync(state);\n' +
          '      },',
        replace:
          '      onSelectCodexTab: function (tab) {\n' +
          '        state.codex.tab = tab;\n' +
          '        RR.UI.sync(state);\n' +
          '      },\n' +
          '      onToggleSpeed: function () {\n' +
          '        state.gameSpeed = state.gameSpeed === 1 ? 2 : 1;\n' +
          '        RR.UI.sync(state);\n' +
          '      },'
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
    console.log('\nPhase 20 is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nPhase 20 applied successfully. Runes & Ramparts v1.0 is complete!');
}

run();