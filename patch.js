#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var FAVICON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">\n' +
  '  <rect width="64" height="64" rx="14" fill="#232924"/>\n' +
  '  <path d="M32 10l18 7v15c0 12.2-7.6 19.8-18 24-10.4-4.2-18-11.8-18-24V17l18-7z" fill="#4f4335" stroke="#d1b262" stroke-width="3"/>\n' +
  '  <circle cx="32" cy="33" r="9" fill="none" stroke="#e8cf8a" stroke-width="2.6"/>\n' +
  '  <path d="M32 21v24M24 33h16" stroke="#d1b262" stroke-width="2.2" stroke-linecap="round"/>\n' +
  '</svg>\n';

var PATCHES = [
  {
    file: 'index.html',
    marker: 'rel="icon" type="image/svg+xml" href="favicon.svg"',
    edits: [
      {
        search: '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">',
        replace:
          '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">\n' +
          '  <link rel="icon" type="image/svg+xml" href="favicon.svg">'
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
  var faviconPath = path.join(ROOT, 'favicon.svg');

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

  var needFavicon = !fs.existsSync(faviconPath);

  if (!plans.length && !needFavicon) {
    console.log('\nFavicon is already applied.');
    return;
  }

  if (!APPLY) {
    console.log('\n[DRY RUN] Ready to write:');
    if (needFavicon) console.log('  - favicon.svg');
    for (var k = 0; k < plans.length; k++) {
      console.log('  - ' + plans[k].file);
    }
    console.log('Run with --apply to write changes.');
    return;
  }

  if (needFavicon) {
    fs.writeFileSync(faviconPath, FAVICON_SVG, 'utf8');
    console.log('[WROTE] favicon.svg');
  }
  for (var w = 0; w < plans.length; w++) {
    fs.writeFileSync(plans[w].fullPath, plans[w].output, 'utf8');
    console.log('[WROTE] ' + plans[w].file);
  }
  console.log('\nFavicon applied successfully.');
}

run();