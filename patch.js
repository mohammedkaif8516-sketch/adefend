#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'styles.css',
    marker: '/* MOBILE_SLIM_BARS */',
    edits: [
      {
        search: '/* === ANCHOR: CSS_RESPONSIVE === */',
        replace:
          '/* MOBILE_SLIM_BARS */\n' +
          '@media (max-height: 500px) and (orientation: landscape) {\n' +
          '  .iron-bar {\n' +
          '    top: max(2px, env(safe-area-inset-top));\n' +
          '    left: max(4px, env(safe-area-inset-left));\n' +
          '    right: max(4px, env(safe-area-inset-right));\n' +
          '    padding: 2px 5px;\n' +
          '    gap: 4px;\n' +
          '  }\n\n' +
          '  .res-pill {\n' +
          '    min-height: 26px;\n' +
          '    padding: 1px 6px;\n' +
          '    font-size: 11px;\n' +
          '    gap: 3px;\n' +
          '  }\n\n' +
          '  .iron-bar .iron-btn {\n' +
          '    min-width: 34px;\n' +
          '    min-height: 32px;\n' +
          '    padding: 2px 6px;\n' +
          '  }\n\n' +
          '  #rune-bar {\n' +
          '    top: calc(40px + env(safe-area-inset-top));\n' +
          '    left: max(4px, env(safe-area-inset-left));\n' +
          '    padding: 3px 4px;\n' +
          '  }\n\n' +
          '  .rune-btn-row {\n' +
          '    gap: 4px;\n' +
          '  }\n\n' +
          '  .iron-btn.rune-btn {\n' +
          '    min-width: 38px;\n' +
          '    min-height: 32px;\n' +
          '    padding: 2px 4px;\n' +
          '    font-size: 10px;\n' +
          '  }\n\n' +
          '  .rune-sym {\n' +
          '    font-size: 12px;\n' +
          '  }\n\n' +
          '  /* Single-row compact Defenders dock */\n' +
          '  #unit-dock {\n' +
          '    display: flex;\n' +
          '    flex-direction: row;\n' +
          '    align-items: center;\n' +
          '    gap: 5px;\n' +
          '    left: max(4px, env(safe-area-inset-left));\n' +
          '    right: calc(44px + env(safe-area-inset-right));\n' +
          '    bottom: max(2px, env(safe-area-inset-bottom));\n' +
          '    padding: 3px 5px;\n' +
          '  }\n\n' +
          '  #unit-dock.collapsed {\n' +
          '    right: auto;\n' +
          '    width: auto;\n' +
          '  }\n\n' +
          '  #unit-dock .dock-head {\n' +
          '    margin-bottom: 0;\n' +
          '    flex-shrink: 0;\n' +
          '    gap: 4px;\n' +
          '  }\n\n' +
          '  #unit-dock:not(.collapsed) .dock-title {\n' +
          '    display: none;\n' +
          '  }\n\n' +
          '  #unit-dock.collapsed .dock-title {\n' +
          '    display: inline;\n' +
          '    font-size: 11px;\n' +
          '    padding-left: 3px;\n' +
          '  }\n\n' +
          '  .dock-collapse-btn {\n' +
          '    min-width: 32px;\n' +
          '    min-height: 34px;\n' +
          '    padding: 0 6px;\n' +
          '    font-size: 14px;\n' +
          '  }\n\n' +
          '  #unit-dock .dock-list {\n' +
          '    flex: 1;\n' +
          '    min-width: 0;\n' +
          '    gap: 5px;\n' +
          '  }\n\n' +
          '  .unit-card {\n' +
          '    min-width: 92px;\n' +
          '    min-height: 36px;\n' +
          '    padding: 2px 6px 2px 4px;\n' +
          '    gap: 5px;\n' +
          '  }\n\n' +
          '  .unit-portrait {\n' +
          '    width: 24px;\n' +
          '    height: 24px;\n' +
          '  }\n\n' +
          '  .unit-card-name {\n' +
          '    font-size: 11px;\n' +
          '  }\n\n' +
          '  .unit-card-cost {\n' +
          '    font-size: 10px;\n' +
          '  }\n\n' +
          '  #camera-controls {\n' +
          '    right: max(4px, env(safe-area-inset-right));\n' +
          '    bottom: max(2px, env(safe-area-inset-bottom));\n' +
          '    gap: 3px;\n' +
          '  }\n\n' +
          '  #camera-controls .iron-btn.icon-only {\n' +
          '    width: 34px;\n' +
          '    height: 34px;\n' +
          '    min-width: 34px;\n' +
          '    min-height: 34px;\n' +
          '  }\n\n' +
          '  #inspector-card,\n' +
          '  #build-bar,\n' +
          '  #showcase-panel,\n' +
          '  #grimoire-panel,\n' +
          '  #campaign-panel,\n' +
          '  #codex-panel,\n' +
          '  #game-menu-drawer {\n' +
          '    top: calc(40px + env(safe-area-inset-top));\n' +
          '    right: calc(44px + env(safe-area-inset-right));\n' +
          '    max-height: calc(100dvh - 90px - env(safe-area-inset-top) - env(safe-area-inset-bottom));\n' +
          '  }\n\n' +
          '  #tutorial-card {\n' +
          '    top: calc(40px + env(safe-area-inset-top));\n' +
          '    max-height: calc(100dvh - 90px - env(safe-area-inset-top) - env(safe-area-inset-bottom));\n' +
          '  }\n' +
          '}\n\n' +
          '/* === ANCHOR: CSS_RESPONSIVE === */'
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
    console.log('\nMobile slim bars patch is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nMobile slim bars applied successfully.');
}

run();