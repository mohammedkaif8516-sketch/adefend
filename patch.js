#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'styles.css',
    marker: '/* BUILD_CARD_DESC */',
    edits: [
      {
        search: '/* === ANCHOR: CSS_RESPONSIVE === */',
        replace:
          '/* BUILD_CARD_DESC */\n' +
          '.build-card-desc {\n' +
          '  display: block;\n' +
          '  margin-top: 2px;\n' +
          '  font-size: 11px;\n' +
          '  line-height: 1.25;\n' +
          '  color: var(--ink-muted);\n' +
          '  font-weight: 400;\n' +
          '}\n\n' +
          '@media (max-height: 500px) and (orientation: landscape) {\n' +
          '  .build-card-desc {\n' +
          '    font-size: 10px;\n' +
          '  }\n' +
          '}\n\n' +
          '/* === ANCHOR: CSS_RESPONSIVE === */'
      }
    ]
  },
  {
    file: 'js/ui.js',
    marker: 'var towerDescs = {',
    edits: [
      {
        search:
          '    els.btnDebug.textContent = state.debugMode ? \'Debug: On (FPS & Send Foe)\' : \'Debug: Off (FPS & Send Foe)\';',
        replace:
          '    els.btnDebug.textContent = state.debugMode ? \'Debug: On (FPS & Send Foe)\' : \'Debug: Off (FPS & Send Foe)\';\n' +
          '    var buildOpts = document.getElementById(\'build-options\');\n' +
          '    if (buildOpts) {\n' +
          '      var towerDescs = {\n' +
          '        watchtower: \'Ground & air · Swift arrows\',\n' +
          '        arcane_spire: \'Magic bolts · Pierces armour\',\n' +
          '        ember_brazier: \'Splash fire · Burns crowds\'\n' +
          '      };\n' +
          '      var cards = buildOpts.querySelectorAll(\'.build-card[data-tower-key]\');\n' +
          '      for (var bc = 0; bc < cards.length; bc++) {\n' +
          '        if (cards[bc].querySelector(\'.build-card-desc\')) continue;\n' +
          '        var descText = towerDescs[cards[bc].dataset.towerKey];\n' +
          '        if (descText) {\n' +
          '          var span = document.createElement(\'span\');\n' +
          '          span.className = \'build-card-desc\';\n' +
          '          span.textContent = descText;\n' +
          '          cards[bc].appendChild(span);\n' +
          '        }\n' +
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
    console.log('\nBuild menu descriptions patch is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nBuild menu descriptions applied successfully.');
}

run();