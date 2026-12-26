#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'js/renderer.js',
    marker: '/* ART_STAGE5_SPELLS */',
    edits: [
      {
        search:
          '      if (pr.style === \'watchtower\' || pr.style === \'villager\') {\n' +
          '        // Fletched wooden arrow / dart\n' +
          '        g.strokeStyle = \'#5c3e26\';\n' +
          '        g.lineWidth = 2;\n' +
          '        g.beginPath(); g.moveTo(-7, 0); g.lineTo(6, 0); g.stroke();\n' +
          '        g.fillStyle = \'#b5b9bd\';\n' +
          '        g.beginPath(); g.moveTo(8, 0); g.lineTo(3, -2.5); g.lineTo(3, 2.5); g.closePath(); g.fill();\n' +
          '      } else if (pr.style === \'ember_brazier\' || pr.style === \'alchemist\' || pr.style === \'young_dragon\') {\n' +
          '        // Lobbed ember / potion flask orb\n' +
          '        g.fillStyle = pr.colour;\n' +
          '        g.strokeStyle = \'#2b221c\';\n' +
          '        g.lineWidth = 1.3;\n' +
          '        g.beginPath(); g.arc(0, 0, pr.style === \'ember_brazier\' ? 5.2 : 4.2, 0, Math.PI * 2); g.fill(); g.stroke();\n' +
          '      } else {\n' +
          '        // Faceted arcane bolt\n' +
          '        g.fillStyle = pr.colour;\n' +
          '        g.strokeStyle = \'#241f1b\';\n' +
          '        g.lineWidth = 1.1;\n' +
          '        g.beginPath(); g.moveTo(7, 0); g.lineTo(0, -3.2); g.lineTo(-5, 0); g.lineTo(0, 3.2); g.closePath(); g.fill(); g.stroke();\n' +
          '      }',
        replace:
          '      /* ART_STAGE5_SPELLS */\n' +
          '      if (pr.style === \'watchtower\' || pr.style === \'villager\') {\n' +
          '        // Fletched wooden arrow / spear dart\n' +
          '        g.strokeStyle = \'#5c3e26\'; g.lineWidth = 2;\n' +
          '        g.beginPath(); g.moveTo(-8, 0); g.lineTo(6, 0); g.stroke();\n' +
          '        g.strokeStyle = \'#d9cfb8\'; g.lineWidth = 1.2;\n' +
          '        g.beginPath(); g.moveTo(-7, 0); g.lineTo(-9.5, -2.2); g.moveTo(-7, 0); g.lineTo(-9.5, 2.2); g.stroke();\n' +
          '        g.fillStyle = \'#bfc4c9\';\n' +
          '        g.beginPath(); g.moveTo(9, 0); g.lineTo(3.5, -2.6); g.lineTo(3.5, 2.6); g.closePath(); g.fill();\n' +
          '      } else if (pr.style === \'archmage\') {\n' +
          '        // Gold arcane orb with tiny core highlight\n' +
          '        g.fillStyle = pr.colour; g.strokeStyle = \'#473314\'; g.lineWidth = 1.1;\n' +
          '        g.beginPath(); g.arc(0, 0, 4.4, 0, Math.PI * 2); g.fill(); g.stroke();\n' +
          '        g.fillStyle = \'#fff2c4\'; g.beginPath(); g.arc(-1, -1, 1.6, 0, Math.PI * 2); g.fill();\n' +
          '      } else if (pr.style === \'alchemist\') {\n' +
          '        // Arcing lime potion flask\n' +
          '        g.fillStyle = \'#8eb548\'; g.strokeStyle = \'#2b3617\'; g.lineWidth = 1.2;\n' +
          '        g.beginPath(); g.arc(0, 0, 4.3, 0, Math.PI * 2); g.fill(); g.stroke();\n' +
          '        g.fillStyle = \'#d6e0cf\'; g.fillRect(-1.5, -6, 3, 2.5);\n' +
          '      } else if (pr.style === \'ember_brazier\' || pr.style === \'young_dragon\') {\n' +
          '        // Burning ember / dragonfire core\n' +
          '        g.fillStyle = pr.colour; g.strokeStyle = \'#3b1c12\'; g.lineWidth = 1.2;\n' +
          '        g.beginPath(); g.ellipse(0, 0, 6.2, 4.2, 0, 0, Math.PI * 2); g.fill(); g.stroke();\n' +
          '        g.fillStyle = \'#fae09e\'; g.beginPath(); g.arc(1.5, 0, 2.1, 0, Math.PI * 2); g.fill();\n' +
          '      } else if (pr.style === \'druid\') {\n' +
          '        // Briar thorn dart\n' +
          '        g.fillStyle = \'#4e7a48\'; g.strokeStyle = \'#223620\'; g.lineWidth = 1.1;\n' +
          '        g.beginPath(); g.moveTo(8, 0); g.lineTo(-4, -3.2); g.lineTo(-2, 0); g.lineTo(-4, 3.2); g.closePath(); g.fill(); g.stroke();\n' +
          '      } else if (pr.style === \'enchantress\') {\n' +
          '        // Rose charm petal wave\n' +
          '        g.fillStyle = \'#e696b4\'; g.strokeStyle = \'#6b2c45\'; g.lineWidth = 1;\n' +
          '        g.beginPath(); g.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2); g.fill(); g.stroke();\n' +
          '      } else if (pr.style === \'seer\' || pr.style === \'exorcist\') {\n' +
          '        // Moon-white sight beam / pale-yellow holy seal\n' +
          '        g.strokeStyle = pr.colour; g.lineWidth = 2.6;\n' +
          '        g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.stroke();\n' +
          '        g.fillStyle = \'#fff9e6\'; g.beginPath(); g.arc(3, 0, 2.2, 0, Math.PI * 2); g.fill();\n' +
          '      } else {\n' +
          '        // Faceted arcane / elemental / rune / spirit shard\n' +
          '        g.fillStyle = pr.colour; g.strokeStyle = \'#241f1b\'; g.lineWidth = 1.1;\n' +
          '        g.beginPath(); g.moveTo(7.5, 0); g.lineTo(0, -3.4); g.lineTo(-5.5, 0); g.lineTo(0, 3.4); g.closePath(); g.fill(); g.stroke();\n' +
          '      }'
      },
      {
        search:
          '      if (fx.type === \'chain\') {\n' +
          '        g.globalAlpha = (1 - t) * 0.85;\n' +
          '        g.strokeStyle = fx.colour;\n' +
          '        g.lineWidth = 2.4;\n' +
          '        g.beginPath();\n' +
          '        g.moveTo(fx.x, fx.y);\n' +
          '        g.lineTo((fx.x + fx.tx) * 0.5, (fx.y + fx.ty) * 0.5 - 8);\n' +
          '        g.lineTo(fx.tx, fx.ty);\n' +
          '        g.stroke();\n' +
          '      } else {\n' +
          '        g.globalAlpha = (1 - t) * 0.55;\n' +
          '        g.strokeStyle = fx.colour;\n' +
          '        g.lineWidth = 2;\n' +
          '        g.beginPath();\n' +
          '        g.arc(fx.x, fx.y, fx.r * (0.35 + t * 0.65), 0, Math.PI * 2);\n' +
          '        g.stroke();\n' +
          '      }',
        replace:
          '      if (fx.type === \'chain\') {\n' +
          '        var mx1 = fx.x + (fx.tx - fx.x) * 0.35;\n' +
          '        var my1 = fx.y + (fx.ty - fx.y) * 0.35 - 7;\n' +
          '        var mx2 = fx.x + (fx.tx - fx.x) * 0.68;\n' +
          '        var my2 = fx.y + (fx.ty - fx.y) * 0.68 + 5;\n' +
          '        g.globalAlpha = (1 - t) * 0.88;\n' +
          '        g.strokeStyle = fx.colour;\n' +
          '        g.lineWidth = 2.4;\n' +
          '        g.beginPath(); g.moveTo(fx.x, fx.y); g.lineTo(mx1, my1); g.lineTo(mx2, my2); g.lineTo(fx.tx, fx.ty); g.stroke();\n' +
          '        if (isHigh) drawSmallGlint(g, fx.tx, fx.ty, 4.5, (1 - t) * 0.75, \'#f0f7ff\');\n' +
          '      } else {\n' +
          '        g.globalAlpha = (1 - t) * 0.58;\n' +
          '        g.strokeStyle = fx.colour;\n' +
          '        g.lineWidth = 2;\n' +
          '        g.beginPath(); g.arc(fx.x, fx.y, fx.r * (0.35 + t * 0.65), 0, Math.PI * 2); g.stroke();\n' +
          '        if (isHigh && t < 0.7) {\n' +
          '          drawSmallGlint(g, fx.x, fx.y, 4.2, (1 - t) * 0.65, fx.colour);\n' +
          '        }\n' +
          '      }'
      },
      {
        search:
          '      g.moveTo(-4, 2);\n' +
          '      g.lineTo(3, 2);\n' +
          '      g.stroke();\n' +
          '      g.restore();\n' +
          '    }\n' +
          '  }',
        replace:
          '      g.moveTo(-4, 2);\n' +
          '      g.lineTo(3, 2);\n' +
          '      g.stroke();\n' +
          '      // Crimson wax seal & subtle High-mode glint\n' +
          '      g.fillStyle = \'#9e3a32\';\n' +
          '      g.beginPath(); g.arc(3.5, 5.5, 2.4, 0, Math.PI * 2); g.fill();\n' +
          '      if (state.graphics === \'high\') {\n' +
          '        drawSmallGlint(g, -4, -6, 3.4, 0.35 + 0.25 * Math.sin(d.life * 5), \'#faecc0\');\n' +
          '      }\n' +
          '      g.restore();\n' +
          '    }\n' +
          '  }'
      }
    ]
  },
  {
    file: 'styles.css',
    marker: '/* ART_STAGE5_UI */',
    edits: [
      {
        search: '/* === ANCHOR: CSS_RESPONSIVE === */',
        replace:
          '/* ART_STAGE5_UI */\n' +
          '.parchment-panel {\n' +
          '  box-shadow: inset 0 0 0 1px rgba(255, 245, 218, 0.55), 0 8px 20px rgba(12, 10, 8, 0.42);\n' +
          '}\n\n' +
          '.iron-bar {\n' +
          '  box-shadow: inset 0 1px 0 rgba(217, 184, 112, 0.22), 0 4px 14px rgba(10, 9, 8, 0.46);\n' +
          '}\n\n' +
          '.unit-portrait {\n' +
          '  box-shadow: inset 0 0 0 1px rgba(217, 184, 112, 0.35);\n' +
          '  background: radial-gradient(circle at 35% 30%, rgba(235, 220, 188, 0.28), rgba(32, 42, 34, 0.28));\n' +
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
    console.log('\nStage 5 (patch-art5.js) is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nStage 5 (Spells, Grimoire & Ornamented UI) applied successfully!');
}

run();