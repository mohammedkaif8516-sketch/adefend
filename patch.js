#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'js/renderer.js',
    marker: '/* YOUNG_DISTINCT_HEROES */',
    edits: [
      {
        search:
          '    // Realistic head, face, brow & layered silver beard\n' +
          '    var headNod = isPortrait ? 0 : Math.sin(t * 1.4) * 0.5;\n' +
          '    g.fillStyle = \'#dbb696\';\n' +
          '    g.beginPath(); g.arc(0.5, -14.2 + headNod, 5.8, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'rgba(94, 62, 42, 0.22)\';\n' +
          '    g.beginPath(); g.arc(2.5, -13.8 + headNod, 4.6, -Math.PI * 0.4, Math.PI * 0.5); g.fill();\n' +
          '    // Eyes glancing toward floating spellbook\n' +
          '    g.fillStyle = \'#241c17\';\n' +
          '    g.fillRect(-0.8, -15.2 + headNod, 1.4, 1.4);\n' +
          '    g.fillRect(2.6, -15.2 + headNod, 1.4, 1.4);\n' +
          '    // Layered silver beard\n' +
          '    g.fillStyle = \'#d9d4c9\';\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(-4.6, -12.2 + headNod);\n' +
          '    g.lineTo(5.2, -12.2 + headNod);\n' +
          '    g.quadraticCurveTo(3.2 + clothSway * 0.3, -4.5, 0.6 + clothSway * 0.4, -1.5);\n' +
          '    g.quadraticCurveTo(-3.2, -4.8, -4.6, -12.2 + headNod);\n' +
          '    g.closePath();\n' +
          '    g.fill();',
        replace:
          '    /* YOUNG_DISTINCT_HEROES */\n' +
          '    // Youthful scholar scarf with gold clasp\n' +
          '    g.fillStyle = \'#b88939\';\n' +
          '    g.beginPath(); g.ellipse(0.4, -9.2, 7.6, 2.8, 0, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#e8c468\';\n' +
          '    g.beginPath(); g.arc(0.4, -8.8, 1.8, 0, Math.PI * 2); g.fill();\n\n' +
          '    // Youthful face, bright eyes & chestnut bangs\n' +
          '    var headNod = isPortrait ? 0 : Math.sin(t * 1.4) * 0.5;\n' +
          '    g.fillStyle = \'#e6c2a2\';\n' +
          '    g.beginPath(); g.arc(0.5, -14.2 + headNod, 5.8, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'rgba(217, 128, 114, 0.28)\';\n' +
          '    g.beginPath(); g.arc(-2.4, -12.6 + headNod, 1.3, 0, Math.PI * 2); g.arc(3.4, -12.6 + headNod, 1.3, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\';\n' +
          '    g.fillRect(-1.0, -15.3 + headNod, 1.5, 1.8);\n' +
          '    g.fillRect(2.5, -15.3 + headNod, 1.5, 1.8);\n' +
          '    g.fillStyle = \'#ffffff\';\n' +
          '    g.fillRect(-0.8, -15.1 + headNod, 0.6, 0.6);\n' +
          '    g.fillRect(2.7, -15.1 + headNod, 0.6, 0.6);\n' +
          '    // Chestnut bangs peeking under hat\n' +
          '    g.fillStyle = \'#6b4428\';\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(-5.2, -16.8 + headNod); g.lineTo(-2.5, -14.8 + headNod); g.lineTo(0.2, -16.4 + headNod);\n' +
          '    g.lineTo(2.8, -14.6 + headNod); g.lineTo(5.6, -16.8 + headNod); g.lineTo(5.2, -18.6 + headNod); g.lineTo(-5.2, -18.6 + headNod); g.closePath();\n' +
          '    g.fill();'
      },
      {
        search:
          '    // Face, brown beard, hood & branching antlers\n' +
          '    g.fillStyle = \'#dbb696\'; g.beginPath(); g.arc(0.3, -14, 5.6, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'rgba(94, 62, 42, 0.22)\'; g.beginPath(); g.arc(2.3, -13.6, 4.4, -Math.PI * 0.4, Math.PI * 0.5); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.2, -15, 1.3, 1.3); g.fillRect(2.1, -15, 1.3, 1.3);\n' +
          '    g.fillStyle = \'#634730\'; g.beginPath(); g.moveTo(-4, -12); g.lineTo(4.5, -12); g.lineTo(0.4, -5.5); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#446b46\'; g.beginPath(); g.arc(0, -15.5, 7.2, Math.PI * 0.9, Math.PI * 2.1); g.fill();',
        replace:
          '    // Youthful face, tousled hair & woven leaf-and-flower circlet\n' +
          '    g.fillStyle = \'#e6c2a2\'; g.beginPath(); g.arc(0.3, -14, 5.6, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'rgba(217, 128, 114, 0.28)\';\n' +
          '    g.beginPath(); g.arc(-2.3, -12.5, 1.2, 0, Math.PI * 2); g.arc(2.9, -12.5, 1.2, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.4, -15.1, 1.5, 1.7); g.fillRect(1.9, -15.1, 1.5, 1.7);\n' +
          '    g.fillStyle = \'#6e4d2e\'; g.beginPath(); g.arc(0, -16, 6.4, Math.PI * 0.92, Math.PI * 2.08); g.fill();\n' +
          '    // Woven green leaf circlet with yellow blossom\n' +
          '    g.strokeStyle = \'#6ea858\'; g.lineWidth = 2.2;\n' +
          '    g.beginPath(); g.moveTo(-6, -17.2); g.quadraticCurveTo(0, -19.2, 6, -17.2); g.stroke();\n' +
          '    g.fillStyle = \'#f2d56b\'; g.beginPath(); g.arc(-3.5, -18, 1.6, 0, Math.PI * 2); g.arc(3.5, -18, 1.6, 0, Math.PI * 2); g.fill();'
      },
      {
        search:
          '    // Face, hair & deep cowl\n' +
          '    g.fillStyle = \'#dbb696\'; g.beginPath(); g.arc(0, -14, 5.6, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.6, -15, 1.3, 1.3); g.fillRect(1.8, -15, 1.3, 1.3);\n' +
          '    g.fillStyle = \'#52352c\'; g.beginPath(); g.arc(0, -15.5, 7.2, Math.PI * 0.88, Math.PI * 2.12); g.fill();',
        replace:
          '    // Two-tone fire & frost scarf\n' +
          '    g.fillStyle = \'#d97c38\'; g.fillRect(-7, -10, 7, 3);\n' +
          '    g.fillStyle = \'#7cb8cf\'; g.fillRect(0, -10, 7, 3);\n' +
          '    // Youthful face, swept dark hair & split-gem headband\n' +
          '    g.fillStyle = \'#e6c2a2\'; g.beginPath(); g.arc(0, -14.2, 5.6, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.7, -15.2, 1.5, 1.7); g.fillRect(1.7, -15.2, 1.5, 1.7);\n' +
          '    g.fillStyle = \'#2b2226\'; g.beginPath(); g.arc(0, -16.2, 6.6, Math.PI * 0.88, Math.PI * 2.12); g.fill();\n' +
          '    g.strokeStyle = \'#d4ab53\'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-6, -17); g.lineTo(6, -17); g.stroke();\n' +
          '    g.fillStyle = \'#e88a3c\'; g.beginPath(); g.arc(-1.4, -17.2, 1.6, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#8ad0eb\'; g.beginPath(); g.arc(1.4, -17.2, 1.6, 0, Math.PI * 2); g.fill();'
      },
      {
        search:
          '    // Head, tousled hair & brass goggles\n' +
          '    g.fillStyle = \'#dbb696\'; g.beginPath(); g.arc(0, -14, 5.8, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#593f2b\'; g.beginPath(); g.arc(0, -16, 6.2, Math.PI * 0.95, Math.PI * 2.05); g.fill();\n' +
          '    g.fillStyle = \'#c49945\'; g.fillRect(-5.4, -16.2, 4.8, 3.4); g.fillRect(0.6, -16.2, 4.8, 3.4);\n' +
          '    g.fillStyle = \'#a4cf67\'; g.fillRect(-4.4, -15.3, 2.8, 1.7); g.fillRect(1.6, -15.3, 2.8, 1.7);',
        replace:
          '    // Chest bandolier of glowing potion vials\n' +
          '    g.strokeStyle = \'#47311e\'; g.lineWidth = 2; g.beginPath(); g.moveTo(-7, -8); g.lineTo(7, 2); g.stroke();\n' +
          '    g.fillStyle = \'#96bd4d\'; g.fillRect(-4.5, -6, 2.4, 4); g.fillStyle = \'#6eb8d4\'; g.fillRect(0, -3.5, 2.4, 4);\n' +
          '    // Youthful face, apothecary beret & oversized brass-and-lime goggles\n' +
          '    g.fillStyle = \'#e6c2a2\'; g.beginPath(); g.arc(0, -14, 5.8, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#4a5c38\'; g.beginPath(); g.ellipse(-1, -19.2, 8.2, 3.4, -0.14, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#c49945\'; g.fillRect(-5.5, -16.2, 4.9, 3.6); g.fillRect(0.6, -16.2, 4.9, 3.6);\n' +
          '    g.fillStyle = \'#b5e36f\'; g.fillRect(-4.5, -15.3, 2.9, 1.8); g.fillRect(1.6, -15.3, 2.9, 1.8);'
      },
      {
        search:
          '    // Face & cap (steel helm at Lv 3+)\n' +
          '    g.fillStyle = \'#dbb696\'; g.beginPath(); g.arc(0, -13.2, 5.5, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.4, -14.2, 1.3, 1.3); g.fillRect(1.8, -14.2, 1.3, 1.3);\n' +
          '    g.fillStyle = lv >= 3 ? \'#727982\' : \'#7d6549\';\n' +
          '    g.beginPath(); g.arc(0, -15, 6.4, Math.PI, Math.PI * 2); g.fill();\n' +
          '    g.strokeStyle = \'#332b24\'; g.lineWidth = 1.1; g.stroke();',
        replace:
          '    // Red scout neckerchief\n' +
          '    g.fillStyle = \'#a84238\';\n' +
          '    g.beginPath(); g.moveTo(-6, -8.5); g.lineTo(6, -8.5); g.lineTo(0, -3.5); g.closePath(); g.fill();\n' +
          '    // Youthful face & straw sun-hat (plumed kettle helm at Lv 3+)\n' +
          '    g.fillStyle = \'#e6c2a2\'; g.beginPath(); g.arc(0, -13.2, 5.5, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.5, -14.3, 1.4, 1.6); g.fillRect(1.7, -14.3, 1.4, 1.6);\n' +
          '    if (lv >= 3) {\n' +
          '      g.fillStyle = \'#78808a\'; g.beginPath(); g.ellipse(0, -16.2, 9.2, 2.4, 0, 0, Math.PI * 2); g.fill();\n' +
          '      g.beginPath(); g.arc(0, -16.2, 6.2, Math.PI, Math.PI * 2); g.fill();\n' +
          '      g.fillStyle = \'#c94d3e\'; g.beginPath(); g.ellipse(-1, -23, 2.5, 3.6, -0.3, 0, Math.PI * 2); g.fill();\n' +
          '    } else {\n' +
          '      g.fillStyle = \'#d4b26a\'; g.beginPath(); g.ellipse(0, -16.4, 10.2, 2.6, -0.05, 0, Math.PI * 2); g.fill();\n' +
          '      g.beginPath(); g.arc(0, -16.6, 5.8, Math.PI, Math.PI * 2); g.fill();\n' +
          '      g.strokeStyle = \'#8c6b35\'; g.lineWidth = 1.1; g.stroke();\n' +
          '    }'
      },
      {
        search:
          '    // Face, thick braided beard & banded smith cap\n' +
          '    g.fillStyle = \'#dbb696\'; g.beginPath(); g.arc(0, -13.5, 5.8, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.5, -14.5, 1.3, 1.3); g.fillRect(1.8, -14.5, 1.3, 1.3);\n' +
          '    g.fillStyle = \'#784c2e\'; g.beginPath(); g.moveTo(-5, -11.5); g.lineTo(5, -11.5); g.lineTo(3, -3); g.lineTo(-3, -3); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#4a525c\'; g.beginPath(); g.arc(0, -15.5, 6.4, Math.PI, Math.PI * 2); g.fill();',
        replace:
          '    // Youthful face, spiky auburn hair & brass forge-goggles pushed up on forehead\n' +
          '    g.fillStyle = \'#e6c2a2\'; g.beginPath(); g.arc(0, -13.5, 5.8, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.6, -14.5, 1.5, 1.7); g.fillRect(1.7, -14.5, 1.5, 1.7);\n' +
          '    g.fillStyle = \'#9c4e28\';\n' +
          '    g.beginPath(); g.moveTo(-6, -16); g.lineTo(-5, -22.5); g.lineTo(-1.5, -19.5); g.lineTo(0.5, -23.5); g.lineTo(3, -19.5); g.lineTo(6, -22); g.lineTo(6, -16); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#c49945\'; g.fillRect(-5.2, -18.8, 4.4, 2.8); g.fillRect(0.8, -18.8, 4.4, 2.8);\n' +
          '    g.fillStyle = \'#75cfd6\'; g.fillRect(-4.3, -18.2, 2.6, 1.5); g.fillRect(1.7, -18.2, 2.6, 1.5);'
      },
      {
        search:
          '    // Veiled hood & serene face\n' +
          '    g.fillStyle = \'#dbb696\'; g.beginPath(); g.arc(0, -14, 5.4, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.4, -14.8, 1.2, 1.2); g.fillRect(1.8, -14.8, 1.2, 1.2);\n' +
          '    g.fillStyle = \'#ded8ca\'; g.beginPath(); g.arc(0, -15.5, 7, Math.PI * 0.9, Math.PI * 2.1); g.fill();',
        replace:
          '    // Silver-white bob hair, youthful face & golden third-eye circlet\n' +
          '    g.fillStyle = \'#e6e1d6\'; g.beginPath(); g.ellipse(0, -13, 7.6, 7.2, 0, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#e8c6a8\'; g.beginPath(); g.arc(0, -14, 5.3, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.5, -14.8, 1.3, 1.5); g.fillRect(1.7, -14.8, 1.3, 1.5);\n' +
          '    g.strokeStyle = \'#d9b459\'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-5.5, -16.8); g.lineTo(5.5, -16.8); g.stroke();\n' +
          '    g.fillStyle = \'#7cb8cf\'; g.beginPath(); g.arc(0, -17, 1.6, 0, Math.PI * 2); g.fill();'
      },
      {
        search:
          '    // Face & hood\n' +
          '    g.fillStyle = \'#dbb696\'; g.beginPath(); g.arc(0, -14, 5.4, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.4, -14.8, 1.2, 1.2); g.fillRect(1.8, -14.8, 1.2, 1.2);\n' +
          '    g.fillStyle = \'#3d382e\'; g.beginPath(); g.arc(0, -15.5, 6.8, Math.PI * 0.9, Math.PI * 2.1); g.fill();',
        replace:
          '    // Youthful face & wide-brimmed pale-gold hunter hat\n' +
          '    g.fillStyle = \'#e6c2a2\'; g.beginPath(); g.arc(0, -14, 5.4, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.5, -14.8, 1.3, 1.5); g.fillRect(1.7, -14.8, 1.3, 1.5);\n' +
          '    g.fillStyle = \'#3b352c\'; g.beginPath(); g.ellipse(0, -17.2, 11.2, 2.8, 0, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillRect(-5.5, -23, 11, 5.8);\n' +
          '    g.fillStyle = \'#e6db8c\'; g.fillRect(-5.5, -18.4, 11, 1.6);'
      },
      {
        search:
          '    // Face & deep violet hood\n' +
          '    g.fillStyle = \'#dbb696\'; g.beginPath(); g.arc(0, -14.5, 5.4, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.4, -15.3, 1.2, 1.2); g.fillRect(1.8, -15.3, 1.2, 1.2);\n' +
          '    g.fillStyle = \'#473461\'; g.beginPath(); g.arc(0, -16, 7, Math.PI * 0.88, Math.PI * 2.12); g.fill();',
        replace:
          '    // Fur-trimmed shoulder collar\n' +
          '    g.fillStyle = \'#d4cedb\'; g.beginPath(); g.ellipse(0, -9.2, 8.8, 2.8, 0, 0, Math.PI * 2); g.fill();\n' +
          '    // Youthful face, dark hair & carved white-wolf mask resting on side of head\n' +
          '    g.fillStyle = \'#e6c2a2\'; g.beginPath(); g.arc(0, -14.5, 5.4, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#241c17\'; g.fillRect(-1.5, -15.3, 1.4, 1.6); g.fillRect(1.7, -15.3, 1.4, 1.6);\n' +
          '    g.fillStyle = \'#2a2038\'; g.beginPath(); g.arc(0, -16.2, 6.4, Math.PI * 0.9, Math.PI * 2.1); g.fill();\n' +
          '    // Carved white-wolf mask worn tilted on left temple\n' +
          '    g.fillStyle = \'#ede8f2\';\n' +
          '    g.beginPath(); g.moveTo(-8, -19.5); g.lineTo(-6.5, -24.5); g.lineTo(-3.5, -20.5); g.lineTo(-1, -24); g.lineTo(-1.5, -17.5); g.lineTo(-6.5, -16.5); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#7c56b3\'; g.fillRect(-6, -19.5, 1.6, 1.2);'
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
    console.log('\nYoung distinct heroes patch is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nAll heroes updated with youthful looks and distinct wearable items.');
}

run();