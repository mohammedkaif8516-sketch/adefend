(function (RR) {
  'use strict';

  /* === ANCHOR: RENDERER_CACHE_STATE === */
  /* ART_STAGE1_SAMPLE */
  var mapCache = null;
  var staticSpriteCache = {};
  var lowFrameSpriteCache = {};
  var lastArtElapsed = 0;
  var artDt = 0;
  var treePositions = [];
  var lanternPositions = [
    { x: 245, y: 400 },
    { x: 350, y: 515 },
    { x: 430, y: 375 },
    { x: 755, y: 468 },
    { x: 1320, y: 395 },
    { x: 1385, y: 540 }
  ];

  // Deterministic PRNG for rich, repeatable storybook terrain textures
  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /* === ANCHOR: RENDERER_TERRAIN_BUILD === */
  function buildMapCache() {
    var W = RR.DATA.WORLD.width;
    var H = RR.DATA.WORLD.height;
    var P = RR.DATA.PALETTE;
    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var g = c.getContext('2d');
    var rand = makeRng(42071);

    /* ART_STAGE2_WORLD */
    // 1. Warm golden village blending smoothly into cool violet lair
    var baseGrad = g.createLinearGradient(0, 0, W, H * 0.65);
    baseGrad.addColorStop(0, '#53663d');
    baseGrad.addColorStop(0.32, '#485e3c');
    baseGrad.addColorStop(0.62, '#3d4d3e');
    baseGrad.addColorStop(0.84, '#353445');
    baseGrad.addColorStop(1, '#292238');
    g.fillStyle = baseGrad;
    g.fillRect(0, 0, W, H);
    // Soft golden-hour warmth over the western village
    var warmWash = g.createRadialGradient(260, 460, 40, 260, 460, 520);
    warmWash.addColorStop(0, 'rgba(209, 168, 86, 0.16)');
    warmWash.addColorStop(1, 'rgba(209, 168, 86, 0)');
    g.fillStyle = warmWash;
    g.fillRect(0, 0, W, H);

    /* FIX7_CLEAN_MAP */
    // 2. Very subtle painterly meadow variation (no specks or dots)
    for (var i = 0; i < 90; i++) {
      var px = rand() * W;
      var py = rand() * H;
      var rx = 55 + rand() * 110;
      var ry = 35 + rand() * 70;
      g.save();
      g.translate(px, py);
      g.rotate((rand() - 0.5) * 0.6);
      if (px > W * 0.72) {
        g.fillStyle = rand() > 0.5 ? 'rgba(62, 54, 66, 0.14)' : 'rgba(72, 74, 78, 0.12)';
      } else {
        g.fillStyle = rand() > 0.5 ? 'rgba(46, 71, 51, 0.14)' : 'rgba(98, 118, 72, 0.11)';
      }
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    /* MAP_TILES_OVERLAY */
    // 3. Subtle tactical tile grid across the entire realm
    var ts = RR.DATA.WORLD.tileSize || 80;
    g.save();
    for (var tx = 0; tx < W; tx += ts) {
      for (var ty = 0; ty < H; ty += ts) {
        if (((tx / ts) + (ty / ts)) % 2 === 0) {
          g.fillStyle = 'rgba(255, 250, 232, 0.024)';
          g.fillRect(tx, ty, ts, ts);
        }
      }
    }
    g.strokeStyle = 'rgba(20, 26, 18, 0.14)';
    g.lineWidth = 1;
    g.beginPath();
    for (var gx = ts; gx < W; gx += ts) { g.moveTo(gx, 0); g.lineTo(gx, H); }
    for (var gy = ts; gy < H; gy += ts) { g.moveTo(0, gy); g.lineTo(W, gy); }
    g.stroke();
    g.restore();

    // 4. Winding stream & enchanted pond cutting north-to-south
    drawStreamAndPond(g, P);

    // 5. Layered cobblestone & packed-earth road (village -> bridge -> warlock crags)
    drawBattleRoad(g, P, rand);

    // 6. Weathered stone bridge over the stream
    drawStoneBridge(g, 760, 480, P);

    // 7. Village ramparts, timber palisade, cottages & enchanted garden (West)
    drawVillageArea(g, P, rand);

    /* EPIC_REALM_RENDERER */
    // 8. Four Enemy Lairs & Three Additional Fortified Villages (zero tree/rock clutter)
    drawEpicExtraRoads(g);
    drawExtraVillages(g, P);
    drawExtraEnemyBases(g, P);
    treePositions = [];

    mapCache = c;
  }

  function drawStreamAndPond(g, P) {
    g.save();
    // Bank shadow
    g.strokeStyle = '#384a36';
    g.lineWidth = 86;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(780, -30);
    g.bezierCurveTo(730, 210, 815, 360, 760, 480);
    g.bezierCurveTo(705, 620, 810, 760, 745, 990);
    g.stroke();

    // Water body
    g.strokeStyle = P.waterDeep;
    g.lineWidth = 66;
    g.stroke();

    g.strokeStyle = P.waterMid;
    g.lineWidth = 42;
    g.stroke();

    // Enchanted garden pond (southwest of bridge)
    g.fillStyle = '#3a4f38';
    g.beginPath();
    g.ellipse(470, 685, 76, 44, -0.1, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = P.waterDeep;
    g.beginPath();
    g.ellipse(470, 685, 66, 36, -0.1, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = P.waterMid;
    g.beginPath();
    g.ellipse(466, 682, 50, 25, -0.1, 0, Math.PI * 2);
    g.fill();

    // Soft water sky reflections & bridge foam lines
    g.strokeStyle = 'rgba(176, 206, 214, 0.18)';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(766, 90); g.quadraticCurveTo(752, 230, 768, 360);
    g.moveTo(754, 540); g.quadraticCurveTo(768, 680, 750, 860);
    g.stroke();
    g.strokeStyle = 'rgba(222, 235, 238, 0.34)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(736, 526); g.quadraticCurveTo(760, 534, 784, 526);
    g.moveTo(742, 434); g.quadraticCurveTo(760, 428, 778, 434);
    g.stroke();

    // Bank reeds along river and pond edges
    var reedClusters = [
      { x: 722, y: 245 }, { x: 794, y: 315 }, { x: 718, y: 615 },
      { x: 792, y: 695 }, { x: 404, y: 672 }, { x: 526, y: 702 }
    ];
    for (var rc = 0; rc < reedClusters.length; rc++) {
      var rpt = reedClusters[rc];
      g.strokeStyle = '#3e5c39';
      g.lineWidth = 1.8;
      for (var b = -2; b <= 2; b++) {
        g.beginPath();
        g.moveTo(rpt.x + b * 4, rpt.y + 4);
        g.quadraticCurveTo(rpt.x + b * 4.5, rpt.y - 6, rpt.x + b * 5.2, rpt.y - 14 - (b % 2) * 3);
        g.stroke();
      }
      g.fillStyle = '#694a2e';
      g.fillRect(rpt.x - 1.5, rpt.y - 16, 3, 6);
    }

    // Lily pads
    g.fillStyle = '#486e46';
    var pads = [
      { x: 446, y: 678, r: 8 },
      { x: 488, y: 690, r: 9 },
      { x: 468, y: 696, r: 7 }
    ];
    for (var i = 0; i < pads.length; i++) {
      g.beginPath();
      g.arc(pads[i].x, pads[i].y, pads[i].r, 0.25, Math.PI * 2 - 0.25);
      g.lineTo(pads[i].x, pads[i].y);
      g.fill();
    }
    g.restore();
  }

  function drawBattleRoad(g, P, rand) {
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';

    function traceMainPath() {
      g.beginPath();
      g.moveTo(220, 485);
      g.bezierCurveTo(420, 470, 560, 495, 760, 480);
      g.bezierCurveTo(960, 465, 1120, 515, 1375, 475);
    }

    // Clean, high-contrast smooth packed-earth road (no pebble clutter)
    g.strokeStyle = '#473928';
    g.lineWidth = 74;
    traceMainPath();
    g.stroke();

    g.strokeStyle = '#8e7553';
    g.lineWidth = 64;
    traceMainPath();
    g.stroke();

    g.strokeStyle = '#a88e68';
    g.lineWidth = 42;
    traceMainPath();
    g.stroke();
    // Subtle cart wheel ruts along the main road (clean, zero dots)
    g.save();
    g.strokeStyle = 'rgba(84, 64, 42, 0.28)';
    g.lineWidth = 3.2;
    g.translate(0, -10); traceMainPath(); g.stroke();
    g.translate(0, 20); traceMainPath(); g.stroke();
    g.restore();

    // Secondary northern flank trail (clean smooth edges)
    g.beginPath();
    g.moveTo(520, 482);
    g.bezierCurveTo(600, 345, 860, 310, 1080, 472);
    g.strokeStyle = '#473928';
    g.lineWidth = 42;
    g.stroke();
    g.strokeStyle = '#8e7553';
    g.lineWidth = 34;
    g.stroke();
    g.strokeStyle = '#a68c67';
    g.lineWidth = 20;
    g.stroke();
    void rand;
    g.restore();
  }

  function drawStoneBridge(g, cx, cy, P) {
    g.save();
    g.translate(cx, cy);
    // Soft shadow & twin stone bridge arches over the water
    g.fillStyle = 'rgba(15, 24, 28, 0.44)';
    g.fillRect(-60, -34, 122, 84);
    g.fillStyle = '#474b52';
    g.fillRect(-60, 36, 120, 14);
    g.fillStyle = P.waterDeep;
    g.beginPath();
    g.arc(-26, 50, 18, Math.PI, 0);
    g.arc(26, 50, 18, Math.PI, 0);
    g.fill();
    g.strokeStyle = '#2d3036';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(-26, 50, 18, Math.PI, 0);
    g.stroke();
    g.beginPath();
    g.arc(26, 50, 18, Math.PI, 0);
    g.stroke();
    // Weathered cobble deck
    g.fillStyle = P.stoneMid;
    g.fillRect(-60, -36, 120, 72);
    g.strokeStyle = P.stoneDark;
    g.lineWidth = 1.4;
    for (var x = -46; x <= 46; x += 18) {
      g.beginPath(); g.moveTo(x, -34); g.lineTo(x, 34); g.stroke();
    }
    for (var y = -18; y <= 18; y += 18) {
      g.beginPath(); g.moveTo(-58, y); g.lineTo(58, y); g.stroke();
    }
    // Carved stone parapets & corner bollards
    g.fillStyle = P.stoneLight;
    g.fillRect(-64, -44, 128, 11);
    g.fillRect(-64, 33, 128, 11);
    g.strokeStyle = P.stoneDark;
    g.strokeRect(-64, -44, 128, 11);
    g.strokeRect(-64, 33, 128, 11);
    var posts = [[-62, -45], [52, -45], [-62, 32], [52, 32]];
    for (var i = 0; i < posts.length; i++) {
      g.fillStyle = '#8b8e8a';
      g.fillRect(posts[i][0], posts[i][1] - 2, 11, 15);
      g.strokeRect(posts[i][0], posts[i][1] - 2, 11, 15);
    }
    g.restore();
  }

  function drawVillageArea(g, P, rand) {
    // Low stone rampart arc protecting the village
    g.save();
    g.strokeStyle = P.stoneDark;
    g.lineWidth = 18;
    g.beginPath();
    g.arc(210, 485, 215, -Math.PI * 0.38, Math.PI * 0.38);
    g.stroke();

    g.strokeStyle = P.stoneLight;
    g.lineWidth = 10;
    g.beginPath();
    g.arc(210, 485, 215, -Math.PI * 0.38, Math.PI * 0.38);
    g.stroke();

    // Block battlements along the rampart wall
    g.fillStyle = '#8a8d91';
    for (var ba = -0.34; ba <= 0.34; ba += 0.085) {
      if (Math.abs(ba) < 0.09) continue;
      var bx = 210 + Math.cos(ba * Math.PI) * 215;
      var by = 485 + Math.sin(ba * Math.PI) * 215;
      g.fillRect(bx - 5, by - 5, 10, 10);
      g.strokeStyle = P.stoneDark; g.lineWidth = 1.2; g.strokeRect(bx - 5, by - 5, 10, 10);
    }

    // Gate opening & arched wooden portcullis gate
    g.fillStyle = P.dirtMid;
    g.fillRect(398, 448, 38, 74);
    g.fillStyle = P.woodDark;
    g.fillRect(408, 452, 8, 66);
    g.strokeStyle = '#876342';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(412, 454); g.lineTo(412, 516);
    g.moveTo(408, 472); g.lineTo(416, 472);
    g.moveTo(408, 496); g.lineTo(416, 496);
    g.stroke();

    // Gatehouse stone pillars
    drawStoneTowerBase(g, 412, 434, 19, P);
    drawStoneTowerBase(g, 412, 536, 19, P);

    // Storybook cottages
    drawCottage(g, 200, 365, 92, 62, P.thatch, P);
    drawCottage(g, 165, 555, 104, 68, P.slateRoof, P);
    drawCottage(g, 295, 620, 82, 54, P.thatch, P);

    // Glowing Rune Tree at the village heart (courtyard centerpiece)
    var rtx = 308, rty = 482;
    g.fillStyle = 'rgba(18, 22, 16, 0.36)';
    g.beginPath(); g.ellipse(rtx + 5, rty + 10, 30, 16, 0, 0, Math.PI * 2); g.fill();
    // Carved stone ring around roots
    g.fillStyle = P.stoneMid;
    g.beginPath(); g.ellipse(rtx, rty + 5, 22, 12, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = P.stoneDark; g.lineWidth = 1.6; g.stroke();
    // Gnarled trunk with carved golden rune seam
    g.fillStyle = '#573c26';
    g.beginPath();
    g.moveTo(rtx - 7, rty + 6); g.lineTo(rtx - 4, rty - 14); g.lineTo(rtx + 4, rty - 14); g.lineTo(rtx + 8, rty + 6); g.closePath();
    g.fill();
    g.strokeStyle = '#e0b85c'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(rtx, rty + 2); g.lineTo(rtx - 2, rty - 4); g.lineTo(rtx + 2, rty - 9); g.stroke();
    // Sunlit golden-green canopy
    g.fillStyle = '#385936';
    g.beginPath(); g.arc(rtx, rty - 20, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5c8248';
    g.beginPath(); g.arc(rtx - 7, rty - 24, 14, 0, Math.PI * 2); g.arc(rtx + 7, rty - 22, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c9a64f';
    g.beginPath(); g.arc(rtx - 5, rty - 26, 6, 0, Math.PI * 2); g.fill();

    // Lantern posts
    for (var i = 0; i < 4; i++) {
      var lp = lanternPositions[i];
      g.fillStyle = P.woodDark;
      g.fillRect(lp.x - 2, lp.y - 14, 4, 16);
      g.fillStyle = '#d99e48';
      g.beginPath();
      g.arc(lp.x, lp.y - 16, 4, 0, Math.PI * 2);
      g.fill();
    }
    void rand;
    g.restore();
  }

  function drawStoneTowerBase(g, x, y, r, P) {
    g.fillStyle = 'rgba(18, 18, 20, 0.36)';
    g.beginPath();
    g.ellipse(x + 4, y + 6, r + 2, r * 0.85, 0, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = P.stoneMid;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = P.stoneDark;
    g.lineWidth = 2;
    g.stroke();

    // Crenellations
    g.fillStyle = P.stoneLight;
    for (var a = 0; a < 6; a++) {
      var ang = (a / 6) * Math.PI * 2;
      g.beginPath();
      g.arc(x + Math.cos(ang) * (r - 3), y + Math.sin(ang) * (r - 3), 3.4, 0, Math.PI * 2);
      g.fill();
    }
  }

  function drawCottage(g, x, y, w, h, roofCol, P) {
    g.save();
    g.translate(x, y);
    var hw = w * 0.5;
    var wallH = h * 0.52;
    // Ground contact shadow
    g.fillStyle = 'rgba(18, 16, 14, 0.36)';
    g.beginPath();
    g.ellipse(8, wallH * 0.65, hw + 10, 18, 0, 0, Math.PI * 2);
    g.fill();
    // 3/4-view stone foundation & plaster front wall
    g.fillStyle = '#cfc0a3';
    g.fillRect(-hw, -4, w, wallH);
    g.fillStyle = P.stoneMid;
    g.fillRect(-hw, wallH - 11, w, 9);
    // Timber beams
    g.strokeStyle = P.woodDark;
    g.lineWidth = 2.6;
    g.strokeRect(-hw, -4, w, wallH);
    g.beginPath();
    g.moveTo(-hw + 14, -4); g.lineTo(-hw + 14, wallH - 4);
    g.moveTo(hw - 14, -4); g.lineTo(hw - 14, wallH - 4);
    g.stroke();
    // Arched oak door
    g.fillStyle = P.woodMid;
    g.beginPath();
    g.roundRect(-8, 6, 16, wallH - 10, [8, 8, 0, 0]);
    g.fill();
    g.strokeStyle = P.woodDark;
    g.lineWidth = 1.6;
    g.stroke();
    // Warm lit storybook windows with mullions
    var winX = [-hw + 22, hw - 32];
    for (var i = 0; i < winX.length; i++) {
      g.fillStyle = '#d9a857';
      g.fillRect(winX[i], 6, 11, 11);
      g.strokeStyle = P.woodDark;
      g.lineWidth = 1.3;
      g.strokeRect(winX[i], 6, 11, 11);
      g.beginPath();
      g.moveTo(winX[i] + 5.5, 6); g.lineTo(winX[i] + 5.5, 17);
      g.moveTo(winX[i], 11.5); g.lineTo(winX[i] + 11, 11.5);
      g.stroke();
    }
    // 3/4-view pitched thatch/slate roof with overhanging eaves
    g.fillStyle = roofCol;
    g.beginPath();
    g.moveTo(-hw - 8, 0);
    g.lineTo(-hw + 10, -h * 0.52);
    g.lineTo(hw - 10, -h * 0.52);
    g.lineTo(hw + 8, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = '#382b20';
    g.lineWidth = 2;
    g.stroke();
    // Ridge beam
    g.strokeStyle = '#4e3927';
    g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(-hw + 10, -h * 0.52); g.lineTo(hw - 10, -h * 0.52); g.stroke();
    // Stone chimney rising above roof
    g.fillStyle = P.stoneMid;
    g.fillRect(hw * 0.34, -h * 0.68, 13, 20);
    g.strokeStyle = P.stoneDark;
    g.lineWidth = 1.5;
    g.strokeRect(hw * 0.34, -h * 0.68, 13, 20);
    g.restore();
  }

  function drawWarlockLairArea(g, P, rand) {
    g.save();
    // Scorched plum-slate plateau
    g.fillStyle = 'rgba(51, 28, 47, 0.32)';
    g.beginPath();
    g.ellipse(1425, 475, 225, 290, 0, 0, Math.PI * 2);
    g.fill();

    // Jagged crag rocks
    var crags = [
      { x: 1315, y: 270, r: 44 },
      { x: 1465, y: 315, r: 58 },
      { x: 1485, y: 635, r: 62 },
      { x: 1320, y: 690, r: 46 }
    ];
    for (var i = 0; i < crags.length; i++) {
      var cr = crags[i];
      g.fillStyle = 'rgba(15, 13, 18, 0.4)';
      g.beginPath();
      g.ellipse(cr.x + 8, cr.y + 10, cr.r, cr.r * 0.72, 0.2, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#43414a';
      g.beginPath();
      g.moveTo(cr.x - cr.r, cr.y + 12);
      g.lineTo(cr.x - cr.r * 0.45, cr.y - cr.r * 0.78);
      g.lineTo(cr.x + cr.r * 0.35, cr.y - cr.r * 0.62);
      g.lineTo(cr.x + cr.r, cr.y + 16);
      g.lineTo(cr.x + cr.r * 0.2, cr.y + cr.r * 0.58);
      g.closePath();
      g.fill();
      g.strokeStyle = '#29272e';
      g.lineWidth = 2;
      g.stroke();
    }

    // Warlock Citadel Gate (Lair focal structure)
    var gx = 1405;
    var gy = 475;
    g.fillStyle = 'rgba(12, 10, 16, 0.5)';
    g.beginPath();
    g.ellipse(gx + 6, gy + 10, 74, 86, 0, 0, Math.PI * 2);
    g.fill();

    // Obsidian keep ring
    g.fillStyle = '#36333d';
    g.beginPath();
    g.arc(gx, gy, 66, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#1f1d24';
    g.lineWidth = 3;
    g.stroke();

    // Carved plum sigil ring
    g.strokeStyle = P.plumMid;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(gx, gy, 44, 0, Math.PI * 2);
    g.stroke();

    // Ember hearth core (restrained, matte warmth)
    g.fillStyle = '#73353e';
    g.beginPath();
    g.arc(gx, gy, 24, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#b55635';
    g.beginPath();
    g.arc(gx, gy, 11, 0, Math.PI * 2);
    g.fill();

    // Gnarled dead trees framing the obsidian lair
    var deadTrees = [{ x: 1275, y: 345 }, { x: 1285, y: 610 }, { x: 1490, y: 380 }];
    for (var dt = 0; dt < deadTrees.length; dt++) {
      var dtr = deadTrees[dt];
      g.strokeStyle = '#2b2530';
      g.lineWidth = 4.5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(dtr.x, dtr.y + 12); g.lineTo(dtr.x - 2, dtr.y - 16);
      g.moveTo(dtr.x - 2, dtr.y - 6); g.lineTo(dtr.x - 16, dtr.y - 18);
      g.moveTo(dtr.x - 2, dtr.y - 10); g.lineTo(dtr.x + 14, dtr.y - 22);
      g.stroke();
    }

    // Brazier stands
    for (var b = 4; b < lanternPositions.length; b++) {
      var bp = lanternPositions[b];
      g.fillStyle = '#2b2830';
      g.beginPath();
      g.arc(bp.x, bp.y, 9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#c45e31';
      g.beginPath();
      g.arc(bp.x, bp.y, 4.5, 0, Math.PI * 2);
      g.fill();
    }
    void rand;
    g.restore();
  }

  function drawTree(g, t, P) {
    g.save();
    g.translate(t.x, t.y);
    // Ground shadow
    g.fillStyle = 'rgba(18, 24, 18, 0.34)';
    g.beginPath();
    g.ellipse(10, 14, t.r * 0.95, t.r * 0.65, 0, 0, Math.PI * 2);
    g.fill();

    // Trunk
    g.fillStyle = P.woodDark;
    g.fillRect(-5, 0, 10, 14);

    if (t.kind === 'pine') {
      // Layered pine boughs
      var tiers = [
        { dy: 4, rad: t.r, col: '#223828' },
        { dy: -6, rad: t.r * 0.78, col: '#2c4732' },
        { dy: -15, rad: t.r * 0.52, col: '#3a593d' }
      ];
      for (var i = 0; i < tiers.length; i++) {
        g.fillStyle = tiers[i].col;
        g.beginPath();
        for (var k = 0; k < 10; k++) {
          var a = (k / 10) * Math.PI * 2;
          var rad = k % 2 === 0 ? tiers[i].rad : tiers[i].rad * 0.68;
          var px = Math.cos(a) * rad;
          var py = tiers[i].dy + Math.sin(a) * rad;
          if (k === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fill();
      }
    } else {
      // Broad oak canopy with sunlit ochre-green crown
      g.fillStyle = '#253c29';
      g.beginPath();
      g.arc(0, 0, t.r, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#335236';
      g.beginPath();
      g.arc(-t.r * 0.22, -t.r * 0.2, t.r * 0.72, 0, Math.PI * 2);
      g.arc(t.r * 0.25, -t.r * 0.08, t.r * 0.62, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#486843';
      g.beginPath();
      g.arc(-t.r * 0.26, -t.r * 0.28, t.r * 0.42, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /* === ANCHOR: RENDERER_SPRITES === */
  function drawSmallGlint(g, x, y, r, alpha, colour) {
    if (alpha <= 0.02) return;
    g.save();
    g.globalAlpha = Math.min(0.85, alpha);
    g.strokeStyle = colour || '#f7e6b2';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x - r, y); g.lineTo(x + r, y);
    g.moveTo(x, y - r); g.lineTo(x, y + r);
    g.stroke();
    g.fillStyle = '#fff7de';
    g.beginPath();
    g.arc(x, y, r * 0.28, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function drawCharacter(g, key, facing, animPhase, isFlying, opts) {
    opts = opts || {};
    var isLow = !!opts.low;
    var isPortrait = !!opts.isPortrait;
    var phase = isLow ? (Math.floor(animPhase * 2.5) / 2.5) : animPhase;
    g.save();
    var bob = isPortrait ? 0 : Math.sin(phase * 2.4) * (isFlying ? 5.5 : 1.5);
    var breathe = isPortrait ? 1 : 1 + Math.sin(phase * 2.4) * 0.024;
    var deployLift = opts.deploy > 0 ? -Math.sin(opts.deploy * Math.PI) * 14 : 0;
    var deployScale = opts.deploy > 0 ? (1 - opts.deploy * 0.16) : 1;

    /* ROSTER_POLISH_ART */
    var isHeroKey = !!(RR.DATA.UNITS && RR.DATA.UNITS[key]);
    // Grounded contact shadow + subtle noble hero glow / scary enemy menace aura
    if (!isPortrait) {
      g.fillStyle = isHeroKey
        ? (isFlying ? 'rgba(18, 22, 26, 0.24)' : 'rgba(16, 20, 16, 0.34)')
        : (isFlying ? 'rgba(28, 10, 18, 0.36)' : 'rgba(24, 8, 14, 0.46)');
      g.beginPath();
      g.ellipse(2.5, isFlying ? 32 : 17.5, isFlying ? 19 : 17.5, isFlying ? 7.5 : 7, 0, 0, Math.PI * 2);
      g.fill();
      if (!isLow) {
        if (isHeroKey) {
          g.strokeStyle = 'rgba(245, 224, 166, 0.22)';
          g.lineWidth = 1.4;
          g.beginPath(); g.ellipse(0, isFlying ? 31 : 16.5, 16, 6, 0, 0, Math.PI * 2); g.stroke();
        } else {
          g.strokeStyle = 'rgba(184, 48, 64, 0.34)';
          g.lineWidth = 1.8;
          g.beginPath(); g.ellipse(0, isFlying ? 31 : 16.5, 19, 7.2, 0, 0, Math.PI * 2); g.stroke();
        }
      }
    }

    /* DEADLY_ENDGAME_ART */
    var sizeMult = (key === 'elder_dragon' || key === 'void_sovereign' || key === 'abyssal_behemoth' || key === 'dread_seraph' || key === 'eclipse_overlord') ? 1.24 : 1.32;
    g.translate(0, (isFlying ? -10 : 0) + bob + deployLift);
    g.scale(facing * sizeMult * deployScale, breathe * sizeMult * deployScale);
    if (!isLow && !isPortrait) {
      drawLoreDetails(g, key, phase);
    }

    /* ART_STAGE3_HEROES */
    if (key === 'archmage') {
      drawArchmage(g, phase, opts);
    } else if (key === 'druid') {
      drawDruid(g, phase, opts);
    } else if (key === 'young_dragon') {
      drawYoungDragon(g, phase, opts);
    /* ART_STAGE4_ENEMIES */
    } else if (key === 'warlock') {
      drawWarlock(g, phase, opts);
    } else if (key === 'goblin') {
      drawGoblin(g, phase, opts);
    } else if (key === 'golem') {
      drawStoneGolem(g, phase, opts);
    } else if (key === 'skeleton') {
      drawSkeleton(g, phase, opts);
    } else if (key === 'troll') {
      drawTroll(g, phase, opts);
    } else if (key === 'elementalist') {
      drawElementalist(g, phase, opts);
    } else if (key === 'alchemist') {
      drawAlchemist(g, phase, opts);
    } else if (key === 'villager') {
      drawVillager(g, phase, opts);
    } else if (key === 'sorceress') {
      drawSorceress(g, phase, opts);
    } else if (key === 'hedge_witch') {
      drawHedgeWitch(g, phase, opts);
    } else if (key === 'wraith') {
      drawWraith(g, phase, opts);
    } else if (key === 'harpy') {
      drawHarpy(g, phase, opts);
    } else if (key === 'bat_swarm') {
      drawBatSwarm(g, phase, opts);
    } else if (key === 'necromancer') {
      drawNecromancer(g, phase, opts);
    } else if (key === 'gargoyle') {
      drawGargoyle(g, phase, opts);
    } else if (key === 'gem_golem') {
      drawGemGolem(g, phase, opts);
    } else if (key === 'enchantress') {
      drawEnchantress(g, phase, opts);
    } else if (key === 'runesmith') {
      drawRunesmith(g, phase, opts);
    } else if (key === 'seer') {
      drawSeer(g, phase, opts);
    } else if (key === 'exorcist') {
      drawExorcist(g, phase, opts);
    } else if (key === 'summoner') {
      drawSummoner(g, phase, opts);
    } else if (key === 'hag') {
      drawHag(g, phase, opts);
    } else if (key === 'hexer') {
      drawHexer(g, phase, opts);
    } else if (key === 'illusionist') {
      drawIllusionist(g, phase, opts);
    } else if (key === 'elder_dragon') {
      drawElderDragon(g, phase, opts);
    } else if (key === 'blight_stalker') {
      drawBlightStalker(g, phase, opts);
    } else if (key === 'cinder_wyvern') {
      drawCinderWyvern(g, phase, opts);
    } else if (key === 'dread_knight') {
      drawDreadKnight(g, phase, opts);
    } else if (key === 'void_sovereign') {
      drawVoidSovereign(g, phase, opts);
    } else if (key === 'blood_reaver') {
      drawBloodReaver(g, phase, opts);
    } else if (key === 'plague_colossus') {
      drawPlagueColossus(g, phase, opts);
    } else if (key === 'shadow_drake') {
      drawShadowDrake(g, phase, opts);
    } else if (key === 'bone_juggernaut') {
      drawBoneJuggernaut(g, phase, opts);
    } else if (key === 'soul_reaper') {
      drawSoulReaper(g, phase, opts);
    } else if (key === 'abyssal_behemoth') {
      drawAbyssalBehemoth(g, phase, opts);
    } else if (key === 'dread_seraph') {
      drawDreadSeraph(g, phase, opts);
    } else if (key === 'eclipse_overlord') {
      drawEclipseOverlord(g, phase, opts);
    } else if (key === 'paladin') {
      drawPaladin(g, phase, opts);
    } else if (key === 'chronomancer') {
      drawChronomancer(g, phase, opts);
    } else if (key === 'valkyrie') {
      drawValkyrie(g, phase, opts);
    } else if (key === 'hollow_stalker') {
      drawHollowStalker(g, phase, opts);
    } else if (key === 'flesh_golem') {
      drawFleshGolem(g, phase, opts);
    } else if (key === 'nightmare_fiend') {
      drawNightmareFiend(g, phase, opts);
    } else {
      drawArchmage(g, animPhase);
    }
    g.restore();
  }

  function drawArchmage(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1;
    var atk = opts.attack || 0;
    var isLow = !!opts.low;
    var isPortrait = !!opts.isPortrait;

    // Living idle: gentle on-tile weight shift & cloak sway
    var shiftX = isPortrait ? 0 : Math.sin(t * 1.15) * 2.0;
    var shiftY = isPortrait ? 0 : Math.cos(t * 2.3) * 0.6;
    var clothSway = isPortrait ? 0 : Math.sin(t * 2.1) * 1.3;
    var castExtend = atk > 0.65 ? ((1 - atk) / 0.35) * 4.5 : (atk > 0.2 ? 4.5 : (atk / 0.2) * 4.5);
    var staffTilt = atk > 0 ? castExtend * 0.9 : Math.sin(t * 1.9) * 1.1;

    g.save();
    g.translate(shiftX, shiftY);

    // High-mode rotating golden runes around base (signature gold #c8a246)
    if (!isLow && !isPortrait) {
      var runeCount = lv >= 5 ? 4 : 3;
      g.save();
      g.strokeStyle = 'rgba(200, 162, 70, 0.34)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(0, 13, 17, 6.2, 0, 0, Math.PI * 2);
      g.stroke();
      for (var r = 0; r < runeCount; r++) {
        var ra = t * 0.95 + (r / runeCount) * Math.PI * 2;
        var rx = Math.cos(ra) * 17;
        var ry = 13 + Math.sin(ra) * 6.2;
        g.fillStyle = Math.sin(ra) > 0 ? '#e3be68' : 'rgba(200, 162, 70, 0.55)';
        g.beginPath();
        g.moveTo(rx, ry - 2.4); g.lineTo(rx + 2, ry); g.lineTo(rx, ry + 2.4); g.lineTo(rx - 2, ry); g.closePath();
        g.fill();
      }
      g.restore();
    }

    // Boots stepping subtly
    var footStep = isPortrait ? 0 : Math.sin(t * 1.15) * 1.2;
    g.fillStyle = '#38281c';
    g.beginPath(); g.ellipse(-4 - footStep * 0.5, 16, 3.6, 2.2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4.5 + footStep * 0.5, 16, 3.8, 2.2, 0, 0, Math.PI * 2); g.fill();

    // Flowing back cape
    g.fillStyle = '#1d2a3b';
    g.beginPath();
    g.moveTo(-7, -10);
    g.quadraticCurveTo(-15 + clothSway * 0.6, 3, -13 + clothSway, 15.5);
    g.lineTo(-4, 15);
    g.closePath();
    g.fill();

    // Layered twilight-indigo & warm sunlit-side robe (top-left light)
    g.fillStyle = '#293c54';
    g.beginPath();
    g.moveTo(-11.5, 15.5);
    g.quadraticCurveTo(-12.5, -1, -6.8, -10.5);
    g.lineTo(7.2, -10.5);
    g.quadraticCurveTo(12.5, -1, 11.5, 15.5);
    g.closePath();
    g.fill();
    // Shaded right half of robe for painterly 3/4 depth
    g.fillStyle = 'rgba(15, 22, 33, 0.34)';
    g.beginPath();
    g.moveTo(1.5, -10.5); g.lineTo(7.2, -10.5); g.quadraticCurveTo(12.5, -1, 11.5, 15.5); g.lineTo(2, 15.5); g.closePath();
    g.fill();
    g.strokeStyle = '#151f2b';
    g.lineWidth = 1.3;
    g.stroke();

    // Embroidered gold stole, hem & leather belt with scroll case
    g.fillStyle = lv >= 8 ? '#d9b154' : '#c49a4a';
    g.fillRect(-2.1, -9.5, 4.2, 24.5);
    g.strokeStyle = lv >= 5 ? '#e0bc66' : '#c49a4a';
    g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-10.5, 13.8); g.lineTo(10.5, 13.8); g.stroke();
    g.fillStyle = '#573b24';
    g.fillRect(-8.5, 0.5, 17, 2.8);
    g.fillStyle = '#d4ab53';
    g.fillRect(-2.2, 0.2, 4.4, 3.4);

    // Level 3+ gilded shoulder mantle
    if (lv >= 3) {
      g.fillStyle = lv >= 8 ? '#c99c42' : '#3a4e69';
      g.beginPath();
      g.moveTo(-11.5, -5.5); g.quadraticCurveTo(0, -12.5, 11.5, -5.5); g.lineTo(9, -1.5); g.quadraticCurveTo(0, -5, -9, -1.5); g.closePath();
      g.fill();
      g.strokeStyle = '#e0bc66';
      g.lineWidth = 1.2;
      g.stroke();
    }

    /* YOUNG_DISTINCT_HEROES */
    // Youthful scholar scarf with gold clasp
    g.fillStyle = '#b88939';
    g.beginPath(); g.ellipse(0.4, -9.2, 7.6, 2.8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8c468';
    g.beginPath(); g.arc(0.4, -8.8, 1.8, 0, Math.PI * 2); g.fill();

    // Youthful face, bright eyes & chestnut bangs
    var headNod = isPortrait ? 0 : Math.sin(t * 1.4) * 0.5;
    g.fillStyle = '#e6c2a2';
    g.beginPath(); g.arc(0.5, -14.2 + headNod, 5.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(217, 128, 114, 0.28)';
    g.beginPath(); g.arc(-2.4, -12.6 + headNod, 1.3, 0, Math.PI * 2); g.arc(3.4, -12.6 + headNod, 1.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17';
    g.fillRect(-1.0, -15.3 + headNod, 1.5, 1.8);
    g.fillRect(2.5, -15.3 + headNod, 1.5, 1.8);
    g.fillStyle = '#ffffff';
    g.fillRect(-0.8, -15.1 + headNod, 0.6, 0.6);
    g.fillRect(2.7, -15.1 + headNod, 0.6, 0.6);
    // Chestnut bangs peeking under hat
    g.fillStyle = '#6b4428';
    g.beginPath();
    g.moveTo(-5.2, -16.8 + headNod); g.lineTo(-2.5, -14.8 + headNod); g.lineTo(0.2, -16.4 + headNod);
    g.lineTo(2.8, -14.6 + headNod); g.lineTo(5.6, -16.8 + headNod); g.lineTo(5.2, -18.6 + headNod); g.lineTo(-5.2, -18.6 + headNod); g.closePath();
    g.fill();

    // Pointed wizard hat with shaded under-brim & gold band
    g.fillStyle = '#1b2736';
    g.beginPath(); g.ellipse(0.4, -17.8 + headNod, 12.2, 3.4, -0.06, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#314661';
    g.beginPath();
    g.moveTo(-8.4, -18.2 + headNod);
    g.quadraticCurveTo(-5, -27 + headNod, -2.5 + clothSway * 0.4, -33.5 + headNod);
    g.lineTo(7.5, -18.2 + headNod);
    g.closePath();
    g.fill();
    g.strokeStyle = '#d4ab53';
    g.lineWidth = 1.9;
    g.beginPath(); g.moveTo(-7.2, -18.3 + headNod); g.lineTo(6.8, -18.3 + headNod); g.stroke();
    if (lv >= 8) {
      // Grand Archon golden star-diadem
      g.fillStyle = '#f0cf78';
      g.beginPath();
      g.moveTo(0.5, -24 + headNod); g.lineTo(2.4, -20.5 + headNod); g.lineTo(0.5, -19 + headNod); g.lineTo(-1.4, -20.5 + headNod); g.closePath();
      g.fill();
    }

    // Left hand levitating & reading an open floating spellbook
    var bookBob = isPortrait ? 0 : Math.sin(t * 2.8) * 1.6;
    var bx = -12.5;
    var by = -5.5 + bookBob - (atk > 0 ? 2 : 0);
    g.fillStyle = '#dbb696';
    g.beginPath(); g.arc(-8.5, -1.5, 2.2, 0, Math.PI * 2); g.fill();
    // Book cover & open parchment pages
    g.fillStyle = '#6b3c26';
    g.beginPath();
    g.moveTo(bx - 6.5, by + 2.5); g.lineTo(bx, by + 4.2); g.lineTo(bx + 6.5, by + 2.5); g.lineTo(bx + 5.5, by - 3); g.lineTo(bx, by - 1.5); g.lineTo(bx - 5.5, by - 3); g.closePath();
    g.fill();
    g.fillStyle = '#f0e2c2';
    g.beginPath();
    g.moveTo(bx - 5.4, by + 1.5); g.lineTo(bx, by + 3.0); g.lineTo(bx + 5.4, by + 1.5); g.lineTo(bx + 4.8, by - 2.6); g.lineTo(bx, by - 1.2); g.lineTo(bx - 4.8, by - 2.6); g.closePath();
    g.fill();
    // Gently turning page in High mode
    if (!isLow && !isPortrait) {
      var pageFlip = Math.sin(t * 2.2) * 3.8;
      g.strokeStyle = '#c9b183';
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(bx, by + 2.5); g.lineTo(bx + pageFlip, by - 3.6); g.stroke();
    }

    // Right hand & gnarled oak-and-gold staff + arcane orb
    var sx = 12.2 + staffTilt;
    var sy = -20.5 - (atk > 0.3 ? 1.8 : 0);
    g.strokeStyle = '#5c3d24';
    g.lineWidth = 2.8;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(10.5, 15.5); g.lineTo(sx, sy); g.stroke();
    g.fillStyle = '#dbb696';
    g.beginPath(); g.arc(10.8 + staffTilt * 0.45, -2.5, 2.3, 0, Math.PI * 2); g.fill();
    // Gold staff cradle (ornate crescent at Lv 5+)
    g.strokeStyle = '#d4ab53';
    g.lineWidth = 1.6;
    g.beginPath(); g.arc(sx, sy - 3, lv >= 5 ? 4.8 : 3.6, 0.2, Math.PI - 0.2); g.stroke();
    // Faceted gold arcane orb
    g.fillStyle = '#d9a541';
    g.beginPath(); g.arc(sx, sy - 4.2, lv >= 8 ? 4.2 : 3.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f5df9c';
    g.beginPath(); g.arc(sx - 1.1, sy - 5.2, 1.3, 0, Math.PI * 2); g.fill();

    // Subtle short-lived magic glints (High mode only)
    if (!isLow && !isPortrait) {
      var glintCycle = Math.max(0, Math.sin(t * 2.6) - 0.65) * 2.4;
      drawSmallGlint(g, sx - 1, sy - 5.2, 4.5, glintCycle + (atk > 0.4 ? 0.75 : 0), '#fae9b6');
      if (atk > 0.35) {
        drawSmallGlint(g, sx + 5, sy - 2, 3.2, atk * 0.7, '#e8c264');
        drawSmallGlint(g, bx, by - 5, 3.0, atk * 0.55, '#f5e0a3');
      }
      if (opts.levelUp > 0) {
        var lu = opts.levelUp;
        g.strokeStyle = 'rgba(235, 200, 108, ' + (lu * 0.75).toFixed(2) + ')';
        g.lineWidth = 1.8;
        g.beginPath(); g.arc(0, -4, 14 + (1 - lu) * 14, 0, Math.PI * 2); g.stroke();
        drawSmallGlint(g, -9, -18 - (1 - lu) * 10, 4, lu, '#fff2c4');
        drawSmallGlint(g, 10, -14 - (1 - lu) * 12, 3.5, lu, '#f0cb6e');
      }
    }
    g.restore();
  }

  /* HEROES_ARCHMAGE_QUALITY */
  function drawDruid(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var shiftX = isPortrait ? 0 : Math.sin(t * 1.1) * 1.8;
    var tend = isPortrait ? 0 : Math.sin(t * 2.2) * 1.4;
    var step = isPortrait ? 0 : Math.sin(t * 1.1) * 1.1;
    g.save();
    g.translate(shiftX, 0);
    if (!isLow && !isPortrait) {
      g.fillStyle = 'rgba(84, 140, 87, 0.2)';
      g.beginPath(); g.ellipse(0, 14, 16, 5.5, 0, 0, Math.PI * 2); g.fill();
      for (var lf = 0; lf < 3; lf++) {
        var la = t * 1.2 + lf * 2.1;
        g.fillStyle = '#7ab86b';
        g.beginPath(); g.ellipse(Math.cos(la) * 15, 6 + Math.sin(la) * 5 - (lf * 3), 3.1, 1.4, la, 0, Math.PI * 2); g.fill();
      }
    }
    // Wrapped leather boots
    g.fillStyle = '#3e2c1d';
    g.beginPath(); g.ellipse(-4 - step * 0.4, 16, 3.5, 2.1, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4.2 + step * 0.4, 16, 3.5, 2.1, 0, 0, Math.PI * 2); g.fill();
    // Back moss cape
    g.fillStyle = '#243b27';
    g.beginPath(); g.moveTo(-7, -10); g.quadraticCurveTo(-15, 3, -13, 15.5); g.lineTo(-4, 15); g.closePath(); g.fill();
    // Layered druid tunic (sunlit left, shaded right)
    g.fillStyle = '#3c6140';
    g.beginPath(); g.moveTo(-11.5, 15.5); g.quadraticCurveTo(-12.5, -2, -6.5, -11); g.lineTo(7, -11); g.quadraticCurveTo(12.5, -2, 11.5, 15.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(18, 34, 20, 0.34)';
    g.beginPath(); g.moveTo(1.5, -11); g.lineTo(7, -11); g.quadraticCurveTo(12.5, -2, 11.5, 15.5); g.lineTo(2, 15.5); g.closePath(); g.fill();
    g.strokeStyle = '#1a2b1c'; g.lineWidth = 1.3; g.stroke();
    // Belt, herb satchel & cross-sash
    g.fillStyle = '#593d25'; g.fillRect(-8.5, 0.5, 17, 2.8);
    g.fillStyle = '#7a5634'; g.fillRect(-7.5, 2.5, 5, 5.5);
    g.strokeStyle = '#6e4d30'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-7.5, -7); g.lineTo(7.5, 2); g.stroke();
    // Leaf shoulder mantle (Lv 3+)
    if (lv >= 3) {
      g.fillStyle = lv >= 8 ? '#7cb863' : '#4e7a4c';
      g.beginPath(); g.moveTo(-11, -5.5); g.quadraticCurveTo(0, -12.5, 11, -5.5); g.lineTo(8.5, -2); g.quadraticCurveTo(0, -5, -8.5, -2); g.closePath(); g.fill();
      g.strokeStyle = '#243d24'; g.lineWidth = 1.1; g.stroke();
    }
    // Youthful face, tousled hair & woven leaf-and-flower circlet
    g.fillStyle = '#e6c2a2'; g.beginPath(); g.arc(0.3, -14, 5.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(217, 128, 114, 0.28)';
    g.beginPath(); g.arc(-2.3, -12.5, 1.2, 0, Math.PI * 2); g.arc(2.9, -12.5, 1.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.4, -15.1, 1.5, 1.7); g.fillRect(1.9, -15.1, 1.5, 1.7);
    g.fillStyle = '#6e4d2e'; g.beginPath(); g.arc(0, -16, 6.4, Math.PI * 0.92, Math.PI * 2.08); g.fill();
    // Woven green leaf circlet with yellow blossom
    g.strokeStyle = '#6ea858'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-6, -17.2); g.quadraticCurveTo(0, -19.2, 6, -17.2); g.stroke();
    g.fillStyle = '#f2d56b'; g.beginPath(); g.arc(-3.5, -18, 1.6, 0, Math.PI * 2); g.arc(3.5, -18, 1.6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = lv >= 5 ? '#99764d' : '#6e5238'; g.lineWidth = lv >= 8 ? 2.2 : 1.7; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-4, -20.5); g.lineTo(-9.5, -28.5); g.moveTo(-7, -24.5); g.lineTo(-4, -27.5);
    g.moveTo(4, -20.5); g.lineTo(9.5, -28.5); g.moveTo(7, -24.5); g.lineTo(4, -27.5);
    g.stroke();
    // Left hand tending sprout
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(-8.5, -1.5, 2.2, 0, Math.PI * 2); g.fill();
    if (!isPortrait) {
      g.strokeStyle = '#6ea858'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-11.5, 14); g.quadraticCurveTo(-12.5, 8, -10.5 + tend * 0.5, 4); g.stroke();
      g.fillStyle = '#8bc46e'; g.beginPath(); g.ellipse(-10.5 + tend * 0.5, 3, 3.5, 1.8, -0.4, 0, Math.PI * 2); g.fill();
    }
    // Right hand & living branch staff
    var stX = 12.5 + tend + atk * 4;
    g.strokeStyle = '#5a4028'; g.lineWidth = 2.8;
    g.beginPath(); g.moveTo(10.5, 15.5); g.quadraticCurveTo(14, 0, stX, -20); g.stroke();
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(11 + tend * 0.4, -2, 2.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#78b35f';
    g.beginPath(); g.ellipse(stX + 3, -20.5, 4.5, 2.3, -0.5, 0, Math.PI * 2); g.ellipse(stX - 3, -17.5, 4, 2.1, 0.5, 0, Math.PI * 2); g.fill();
    if (!isLow && !isPortrait && atk > 0.3) drawSmallGlint(g, stX, -21, 4.2, atk * 0.75, '#bce89e');
    g.restore();
  }

  function drawYoungDragon(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1;
    var atk = opts.attack || 0;
    var isLow = !!opts.low;
    var isPortrait = !!opts.isPortrait;
    var circleX = isPortrait ? 0 : Math.cos(t * 1.4) * 3.5;
    var circleY = isPortrait ? 0 : Math.sin(t * 1.4) * 2.0;
    var wingLift = Math.sin(t * 5.2) * 11;
    g.save();
    g.translate(circleX, circleY);
    // Drifting crimson embers (High mode)
    if (!isLow && !isPortrait) {
      for (var em = 0; em < 3; em++) {
        var ea = (t * 1.8 + em * 2.1) % 3;
        g.fillStyle = 'rgba(232, 128, 62, ' + Math.max(0, 0.7 - ea * 0.22).toFixed(2) + ')';
        g.beginPath(); g.arc(-10 + em * 10, 10 - ea * 7, 1.8, 0, Math.PI * 2); g.fill();
      }
    }
    // Back wing
    g.fillStyle = '#7a3126';
    g.beginPath(); g.moveTo(-2, -6); g.lineTo(-18, -22 + wingLift * 0.7); g.lineTo(-28, -8 + wingLift); g.lineTo(-10, 2); g.closePath(); g.fill();
    // Tail with spade tip
    g.strokeStyle = '#9c3e2e'; g.lineWidth = 4.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-10, 4); g.quadraticCurveTo(-24, 12, -30, 4); g.stroke();
    // Scaled crimson body & ochre belly
    g.fillStyle = lv >= 8 ? '#bd4431' : '#a84432';
    g.beginPath(); g.ellipse(0, 2, 15.5, 9.5, -0.15, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d4a463';
    g.beginPath(); g.ellipse(2, 6, 10, 4.5, -0.1, 0, Math.PI * 2); g.fill();
    // Neck & horned head
    g.fillStyle = '#b34834';
    g.beginPath(); g.moveTo(10, -2); g.lineTo(23 + atk * 3, -10); g.lineTo(27 + atk * 3, -5); g.lineTo(14, 5); g.closePath(); g.fill();
    g.strokeStyle = lv >= 5 ? '#f0d89e' : '#d4c3a3'; g.lineWidth = lv >= 3 ? 2 : 1.6;
    g.beginPath(); g.moveTo(16, -9); g.lineTo(10, -17); g.stroke();
    g.fillStyle = '#f2c563'; g.beginPath(); g.arc(21, -7, 1.9, 0, Math.PI * 2); g.fill();
    // Front leathery wing
    g.fillStyle = '#c24f38';
    g.beginPath(); g.moveTo(-1, -4); g.lineTo(-14, -27 - wingLift); g.lineTo(4, -20 - wingLift * 0.8); g.lineTo(8, -2); g.closePath(); g.fill();
    g.strokeStyle = '#61251c'; g.lineWidth = 1.4; g.stroke();
    if (!isLow && !isPortrait && atk > 0.25) {
      drawSmallGlint(g, 28, -6, 5.2, atk * 0.85, '#ffd285');
    }
    g.restore();
  }

  function drawWarlock(g, t, opts) {
    opts = opts || {};
    var isLow = !!opts.low, hurt = opts.hurt || 0;
    var sway = Math.sin(t * 2.1) * 1.4;
    g.save();
    if (hurt > 0) g.rotate(-0.12);
    if (!isLow) {
      g.strokeStyle = 'rgba(138, 72, 126, 0.38)'; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(0, 15, 19, 6.5, 0, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = '#381f34';
    g.beginPath(); g.moveTo(-15, 18); g.lineTo(-10, -14); g.lineTo(10, -14); g.lineTo(15, 18); g.closePath(); g.fill();
    g.fillStyle = 'rgba(16, 8, 18, 0.36)';
    g.beginPath(); g.moveTo(2, -14); g.lineTo(10, -14); g.lineTo(15, 18); g.lineTo(3, 18); g.closePath(); g.fill();
    g.strokeStyle = '#1c101a'; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = '#5d6169';
    g.beginPath(); g.ellipse(-11, -10, 6.2, 4.2, -0.3, 0, Math.PI * 2); g.ellipse(11, -10, 6.2, 4.2, 0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4f2b48'; g.beginPath(); g.arc(0, -17, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1a121c'; g.beginPath(); g.arc(1, -16, 4.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e07b42'; g.fillRect(-1.5, -17, 2, 1.8); g.fillRect(2.5, -17, 2, 1.8);
    g.strokeStyle = '#7a7e87'; g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-5, -22); g.quadraticCurveTo(-12, -28, -9, -34);
    g.moveTo(5, -22); g.quadraticCurveTo(12, -28, 9, -34);
    g.stroke();
    g.strokeStyle = '#404248'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(15, 18); g.lineTo(16 + sway * 0.4, -22); g.arc(12 + sway * 0.4, -24, 5, 0, Math.PI * 1.35, true); g.stroke();
    g.fillStyle = '#a85289'; g.beginPath(); g.arc(12 + sway * 0.4, -23, 3.4, 0, Math.PI * 2); g.fill();
    if (!isLow) drawSmallGlint(g, 12 + sway * 0.4, -23, 4.2, 0.45 + 0.25 * Math.sin(t * 3.2), '#f0b8de');
    g.restore();
  }

  function drawGoblin(g, t, opts) {
    opts = opts || {};
    var hurt = opts.hurt || 0;
    var stride = Math.sin(t * 6.4) * 3.4;
    var earTwitch = Math.sin(t * 3.8) * 1.2;
    var hunch = hurt > 0 ? -0.18 : 0.08 + Math.sin(t * 6.4) * 0.05;

    g.save();
    g.rotate(hunch);

    // Quick scurrying legs & wrapped boots
    g.strokeStyle = '#4e5e32';
    g.lineWidth = 3.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-3, 9); g.lineTo(-4 - stride, 15.5);
    g.moveTo(3, 9); g.lineTo(4 + stride, 15.5);
    g.stroke();
    g.fillStyle = '#3d2c1e';
    g.beginPath(); g.ellipse(-4 - stride, 16, 3.2, 1.9, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4 + stride, 16, 3.2, 1.9, 0, 0, Math.PI * 2); g.fill();

    // Patched brown leather jerkin (top-left light, shaded right)
    g.fillStyle = '#6e5034';
    g.beginPath(); g.ellipse(0, 3.5, 9.5, 9.2, 0.12, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(30, 20, 12, 0.3)';
    g.beginPath(); g.ellipse(3.5, 4.5, 6.2, 8, 0.12, -Math.PI * 0.45, Math.PI * 0.55); g.fill();
    g.strokeStyle = '#362618';
    g.lineWidth = 1.3;
    g.stroke();
    // Rope sash & small stolen brass pouch
    g.strokeStyle = '#a3875b';
    g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-7, -2); g.lineTo(7, 8); g.stroke();
    g.fillStyle = '#8c6b3b';
    g.beginPath(); g.arc(-5, 7, 2.8, 0, Math.PI * 2); g.fill();

    // Splintered wooden buckler on back arm
    g.fillStyle = '#5c4028';
    g.beginPath(); g.ellipse(-9, 3 - stride * 0.35, 3.8, 6.2, -0.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#332316'; g.lineWidth = 1.2; g.stroke();

    // Expressive pointed ears (pin back slightly when hurt)
    var earDrop = hurt > 0 ? 3.5 : earTwitch;
    g.fillStyle = '#687d44';
    g.beginPath();
    g.moveTo(-5, -10.5); g.lineTo(-16.5, -14.5 + earDrop); g.lineTo(-7, -5.5); g.closePath();
    g.moveTo(5, -10.5); g.lineTo(15.5, -14 + earDrop); g.lineTo(6.5, -5.5); g.closePath();
    g.fill();
    // Olive head with brow ridge & hooked nose
    g.fillStyle = '#768c4d';
    g.beginPath(); g.arc(0.5, -8.5, 6.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#869e59';
    g.beginPath(); g.moveTo(4, -9.5); g.lineTo(9.2, -7.8); g.lineTo(4.5, -6.2); g.closePath(); g.fill();
    // Scowling amber eye & toothy grin
    g.fillStyle = '#deb24b';
    g.fillRect(1.6, -10.6, 2.4, 1.9);
    g.fillStyle = '#241c15';
    g.fillRect(2.6, -10.3, 1.0, 1.2);
    g.strokeStyle = '#3a4723'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0.8, -11.6); g.lineTo(4.6, -10.8); g.stroke();
    g.fillStyle = '#e8dfc5';
    g.fillRect(2.2, -5.4, 1.5, 1.6);

    // Front hand & notched iron dagger with subtle steel highlight
    var jab = Math.sin(t * 6.4) * 2.4;
    g.fillStyle = '#687d44';
    g.beginPath(); g.arc(8.5 + jab * 0.4, 3.5, 2.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7c8287';
    g.beginPath();
    g.moveTo(9 + jab * 0.4, 2.2);
    g.lineTo(20.5 + jab, -3.2);
    g.lineTo(17 + jab, 1.2);
    g.lineTo(18.5 + jab, 2.8);
    g.lineTo(11 + jab * 0.4, 6.2);
    g.closePath();
    g.fill();
    g.strokeStyle = '#aeb5ba'; g.lineWidth = 0.9;
    g.beginPath(); g.moveTo(10 + jab * 0.4, 2.2); g.lineTo(20 + jab, -2.8); g.stroke();
    g.restore();
  }

  function drawStoneGolem(g, t, opts) {
    opts = opts || {};
    var shift = Math.sin(t * 1.8) * 1.4;
    // Heavy mossy boulder torso
    g.fillStyle = '#61666c';
    g.beginPath();
    g.moveTo(-18, 16);
    g.lineTo(-22, -6 + shift);
    g.lineTo(-12, -22 + shift);
    g.lineTo(12, -22 + shift);
    g.lineTo(22, -6 + shift);
    g.lineTo(17, 16);
    g.closePath();
    g.fill();
    g.strokeStyle = '#36393d';
    g.lineWidth = 2;
    g.stroke();

    // Faceted stone highlights
    g.fillStyle = '#7d8287';
    g.beginPath();
    g.moveTo(-12, -20 + shift);
    g.lineTo(4, -20 + shift);
    g.lineTo(0, -4 + shift);
    g.lineTo(-14, -6 + shift);
    g.closePath();
    g.fill();

    // Moss patches on shoulder
    g.fillStyle = '#476342';
    g.beginPath();
    g.ellipse(-12, -16 + shift, 7, 3.5, -0.3, 0, Math.PI * 2);
    g.fill();

    // Carved amber rune seam on chest
    g.strokeStyle = '#c4873d';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -11 + shift);
    g.lineTo(-5, -3 + shift);
    g.lineTo(5, -3 + shift);
    g.lineTo(0, 6 + shift);
    g.stroke();
  }

  function getCachedStaticSprite(key, isFlying) {
    if (staticSpriteCache[key]) return staticSpriteCache[key];
    var c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    var g = c.getContext('2d');
    g.translate(48, 52);
    drawCharacter(g, key, 1, 0, isFlying, { low: true });
    staticSpriteCache[key] = c;
    return c;
  }

  function getCachedLowFrame(key, isFlying, frameIdx, levelTier, isAttack) {
    var f = ((frameIdx % 4) + 4) % 4;
    var cacheKey = key + '_f' + f + '_t' + (levelTier || 0) + (isAttack ? '_a' : '');
    if (lowFrameSpriteCache[cacheKey]) return lowFrameSpriteCache[cacheKey];
    var c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    var g = c.getContext('2d');
    g.translate(48, 52);
    var lvMap = [1, 3, 5, 8];
    drawCharacter(g, key, 1, f * 0.65, isFlying, {
      low: true,
      level: lvMap[levelTier || 0] || 1,
      attack: isAttack ? 0.75 : 0
    });
    lowFrameSpriteCache[cacheKey] = c;
    return c;
  }

  /* === ANCHOR: RENDERER_AMBIENT === */
  function initParticles(state) {
    state.particles = [];
  }

  function updateParticles(state, dt) {
    if (state.graphics !== 'high') return;
    var W = RR.DATA.WORLD.width;
    var H = RR.DATA.WORLD.height;
    for (var i = 0; i < state.particles.length; i++) {
      var p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.phase += dt * 1.8;
      if (p.y < 0) p.y = H;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
    }
  }

  function drawRangeCircle(g, x, y, radius, colour, isEnemy, isSelected) {
    g.save();
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fillStyle = colour;
    g.globalAlpha = isSelected ? 0.14 : 0.06;
    g.fill();

    g.globalAlpha = isSelected ? 0.85 : 0.52;
    g.strokeStyle = colour;
    g.lineWidth = isSelected ? 2.4 : 1.7;
    if (isEnemy) {
      g.setLineDash([9, 6]);
    }
    g.stroke();
    g.restore();
  }

  /* === ANCHOR: RENDERER_MAIN_DRAW === */
  function render(ctx, canvas, state) {
    if (!mapCache) buildMapCache();
    artDt = Math.min(0.05, Math.max(0, state.elapsed - lastArtElapsed));
    lastArtElapsed = state.elapsed;
    var dpr = state.graphics === 'low' ? 1 : Math.min(2, window.devicePixelRatio || 1);
    var viewW = canvas.width / dpr;
    var viewH = canvas.height / dpr;
    var cam = state.camera;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear backdrop
    ctx.fillStyle = state.timeOfDay === 'night' ? '#131a24' : '#1e2b20';
    ctx.fillRect(0, 0, viewW, viewH);

    // World camera transform
    ctx.save();
    ctx.translate(viewW * 0.5, viewH * 0.5);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // 1. Cached storybook terrain
    ctx.drawImage(mapCache, 0, 0);

    // 2. High-mode living world atmosphere (cloud shadows, river mist, glints, pond fireflies, lair mist)
    if (state.graphics === 'high') {
      var tEl = state.elapsed;
      // Gentle drifting cloud shadows
      ctx.save();
      ctx.fillStyle = state.timeOfDay === 'night' ? 'rgba(12, 16, 28, 0.14)' : 'rgba(24, 34, 24, 0.09)';
      for (var cl = 0; cl < 3; cl++) {
        var clx = ((tEl * (14 + cl * 5) + cl * 560) % 2100) - 250;
        var cly = 210 + cl * 260;
        ctx.beginPath(); ctx.ellipse(clx, cly, 220, 88, -0.15, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Soft river mist & subtle water glints
      ctx.save();
      ctx.fillStyle = 'rgba(198, 218, 224, 0.08)';
      var mistDrift = Math.sin(tEl * 0.7) * 14;
      ctx.beginPath(); ctx.ellipse(760 + mistDrift, 290, 48, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(756 - mistDrift, 650, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(192, 218, 224, 0.24)';
      ctx.lineWidth = 1.4;
      var rip = Math.sin(tEl * 1.8) * 6;
      ctx.beginPath();
      ctx.moveTo(748, 220 + rip); ctx.lineTo(766, 220 + rip);
      ctx.moveTo(752, 610 - rip); ctx.lineTo(772, 610 - rip);
      ctx.moveTo(454, 682 + rip * 0.4); ctx.lineTo(482, 682 + rip * 0.4);
      ctx.stroke();
      drawSmallGlint(ctx, 758, 235 + rip, 3.6, Math.max(0, Math.sin(tEl * 2.1) - 0.55) * 1.6, '#dfeff5');
      drawSmallGlint(ctx, 466, 680, 3.2, Math.max(0, Math.sin(tEl * 1.7 + 1.4) - 0.55) * 1.6, '#dfeff5');
      ctx.restore();

      // Rune Tree soft golden glint
      drawSmallGlint(ctx, 308, 456, 4.5, 0.25 + 0.2 * Math.sin(tEl * 2.2), '#f5da8c');

      // Cool violet mist drifting around the Obsidian Lair gate
      ctx.save();
      ctx.fillStyle = 'rgba(118, 72, 148, 0.14)';
      ctx.beginPath(); ctx.ellipse(1400 + Math.sin(tEl * 0.8) * 12, 475, 92, 68, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // A few gentle fireflies by the southwest pond
      for (var ff = 0; ff < 4; ff++) {
        var fx = 468 + Math.cos(tEl * (0.7 + ff * 0.18) + ff * 1.9) * (34 + ff * 8);
        var fy = 684 + Math.sin(tEl * (0.9 + ff * 0.15) + ff * 2.3) * (18 + ff * 4);
        var fa = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(tEl * 3.1 + ff * 2.1));
        drawSmallGlint(ctx, fx, fy, 2.8, fa, '#f0db8b');
      }
    }

    // 3. Range circles (solid for allies, dashed for enemies)
    for (var i = 0; i < state.showcaseEntities.length; i++) {
      var ent = state.showcaseEntities[i];
      var isSel = state.selectedUid === ent.uid;
      if (!state.showAllRanges && !isSel) continue;
      var def = RR.STATE.getEntityDef(ent);
      if (!def) continue;
      drawRangeCircle(
        ctx,
        ent.x,
        ent.y,
        def.stats.range,
        def.rangeColour,
        ent.faction === 'enemy',
        isSel
      );
    }

    // 4. Depth-sorted storybook characters
    var sorted = state.showcaseEntities.slice().sort(function (a, b) {
      return a.y - b.y;
    });

    for (var s = 0; s < sorted.length; s++) {
      var e = sorted[s];
      var d = RR.STATE.getEntityDef(e);
      if (!d) continue;
      var flying = d.type === 'flying';

      // Selection ground ring
      if (state.selectedUid === e.uid) {
        ctx.save();
        ctx.strokeStyle = '#e8cf97';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + 15, 22, 9.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (state.graphics === 'high') {
        ctx.save();
        ctx.translate(e.x, e.y);
        drawCharacter(ctx, e.key, e.facing, state.elapsed + e.animSeed, flying);
        ctx.restore();
      } else {
        // Low mode: crisp cached sprite, zero idle animation loop
        var spr = getCachedStaticSprite(e.key, flying);
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.scale(e.facing, 1);
        ctx.drawImage(spr, -48, -52);
        ctx.restore();
      }

      // Subtle parchment name tag
      ctx.save();
      ctx.font = '600 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(28, 24, 20, 0.72)';
      var tw = ctx.measureText(d.name).width + 12;
      ctx.fillRect(e.x - tw * 0.5, e.y + 24, tw, 17);
      ctx.fillStyle = '#efe2c6';
      ctx.fillText(d.name, e.x, e.y + 36);
      ctx.restore();
    }

    // 5. High-mode ambient particles & soft lantern warmth
    if (state.graphics === 'high') {
      var isNight = state.timeOfDay === 'night';
      for (var l = 0; l < lanternPositions.length; l++) {
        var lp = lanternPositions[l];
        var grad = ctx.createRadialGradient(lp.x, lp.y - 10, 4, lp.x, lp.y - 10, isNight ? 88 : 42);
        grad.addColorStop(0, isNight ? 'rgba(218, 152, 72, 0.34)' : 'rgba(218, 162, 82, 0.14)');
        grad.addColorStop(1, 'rgba(218, 152, 72, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y - 10, isNight ? 88 : 42, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ambient floating particles removed for clean map readability
    }

    /* === ANCHOR: RENDERER_WORLD_OVERLAYS === */
    drawPathGuides(ctx, state);
    drawEnchantedGarden(ctx, state);
    drawBuildPadsAndTowers(ctx, state);
    drawSpecialistsExtras(ctx, state);
    drawBossTelegraphs(ctx, state);
    drawHeroSynergies(ctx, state);
    drawDeployedUnits(ctx, state);
    drawHeroDragPreview(ctx, state);
    drawRaidElements(ctx, state);
    drawPlacementPreview(ctx, state);
    drawVillageStatus(ctx, state);
    drawVillageUpgradesOverlay(ctx, state);
    drawDeathEffects(ctx, state);
    drawActiveEnemies(ctx, state);
    drawBossBarriers(ctx, state);
    drawEngagementLinks(ctx, state);
    drawProjectilesAndEffects(ctx, state);
    drawRuneZonesAndStroke(ctx, state);
    drawGrimoireDrops(ctx, state);
    drawTutorialBeacon(ctx, state);
    drawFloatingTexts(ctx, state);
    ctx.restore();

    // 6. Day / Night atmospheric lighting wash & soft vignette
    var light = RR.DATA.WORLD.lighting[state.timeOfDay];
    ctx.fillStyle = light.tint;
    ctx.fillRect(0, 0, viewW, viewH);

    var vig = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.5,
      Math.min(viewW, viewH) * 0.32,
      viewW * 0.5,
      viewH * 0.5,
      Math.max(viewW, viewH) * 0.72
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, light.vignette);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, viewH);

    drawRealmEventOverlay(ctx, viewW, viewH, state);
    drawTacticalMinimap(ctx, viewW, viewH, state);

    ctx.restore();
  }

  function drawPathGuides(g, state) {
    if (!state.showPaths) return;
    var pathKeys = Object.keys(RR.DATA.PATHS);
    for (var p = 0; p < pathKeys.length; p++) {
      var route = RR.DATA.PATHS[pathKeys[p]];
      var pts = route.waypoints;
      if (!pts || pts.length < 2) continue;
      g.save();
      g.strokeStyle = route.id === 'main' ? 'rgba(214, 184, 122, 0.42)' : 'rgba(186, 152, 114, 0.34)';
      g.lineWidth = 2.6;
      g.setLineDash([10, 8]);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.stroke();
      g.setLineDash([]);
      // Directional chevrons along each segment
      g.fillStyle = 'rgba(229, 214, 184, 0.55)';
      for (var k = 0; k < pts.length - 1; k += 2) {
        var mx = (pts[k].x + pts[k + 1].x) * 0.5;
        var my = (pts[k].y + pts[k + 1].y) * 0.5;
        var ang = Math.atan2(pts[k + 1].y - pts[k].y, pts[k + 1].x - pts[k].x);
        g.save();
        g.translate(mx, my);
        g.rotate(ang);
        g.beginPath();
        g.moveTo(6, 0);
        g.lineTo(-4, -4.5);
        g.lineTo(-4, 4.5);
        g.closePath();
        g.fill();
        g.restore();
      }
      g.restore();
    }
  }

  function drawVillageStatus(g, state) {
    var v = RR.DATA.VILLAGE;
    var ratio = state.village.maxHp > 0 ? state.village.hp / state.village.maxHp : 0;
    g.save();
    if (state.village.hurtFlash > 0) {
      g.fillStyle = 'rgba(184, 72, 46, ' + (state.village.hurtFlash * 0.55).toFixed(2) + ')';
      g.beginPath();
      g.arc(v.gateX, v.gateY, 54, 0, Math.PI * 2);
      g.fill();
    }
    // Parchment-and-iron HP plate above the village gate
    var bx = v.x - 48;
    var by = v.y - 68;
    var bw = 96;
    var bh = 12;
    g.fillStyle = 'rgba(34, 30, 26, 0.86)';
    g.fillRect(bx - 2, by - 16, bw + 4, bh + 18);
    g.strokeStyle = '#6e6254';
    g.lineWidth = 1.4;
    g.strokeRect(bx - 2, by - 16, bw + 4, bh + 18);
    g.font = '700 10px "Trebuchet MS", sans-serif';
    g.fillStyle = '#efe2c6';
    g.textAlign = 'center';
    g.fillText('VILLAGE ' + state.village.hp + '/' + state.village.maxHp, v.x, by - 5);
    g.fillStyle = '#3a2722';
    g.fillRect(bx, by, bw, bh);
    g.fillStyle = ratio > 0.45 ? '#5f8f54' : (ratio > 0.2 ? '#c4913f' : '#b54936');
    g.fillRect(bx, by, Math.max(0, bw * ratio), bh);
    g.restore();
  }

  function drawActiveEnemies(g, state) {
    if (!state.activeEnemies || !state.activeEnemies.length) return;
    var sorted = state.activeEnemies.slice().sort(function (a, b) {
      return a.y - b.y;
    });
    for (var i = 0; i < sorted.length; i++) {
      var foe = sorted[i];
      var def = RR.STATE.getEntityDef(foe);
      if (!def) continue;
      var isSel = state.selectedUid === foe.uid;
      if (state.showAllRanges || isSel) {
        drawRangeCircle(g, foe.x, foe.y, def.stats.range, def.rangeColour, true, isSel);
      }
      if (isSel) {
        g.save();
        g.strokeStyle = '#e8cf97';
        g.lineWidth = 2.2;
        g.beginPath();
        g.ellipse(foe.x, foe.y + 15, 22, 9.5, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      var flying = def.type === 'flying';
      var hurtKick = foe.hitFlash > 0 ? -foe.facing * foe.hitFlash * 18 : 0;
      if (state.graphics === 'high') {
        g.save();
        g.translate(foe.x + hurtKick, foe.y);
        drawCharacter(g, foe.key, foe.facing, foe.walkPhase + foe.animSeed, flying, { hurt: foe.hitFlash || 0 });
        g.restore();
      } else {
        var fIdx = Math.floor((foe.walkPhase + foe.animSeed) * 2.2);
        var spr = getCachedLowFrame(foe.key, flying, fIdx, 0, false);
        g.save();
        g.translate(foe.x + hurtKick, foe.y);
        g.scale(foe.facing, 1);
        g.drawImage(spr, -48, -52);
        g.restore();
      }
      if (foe.hitFlash > 0) {
        g.save();
        g.globalAlpha = Math.min(0.6, foe.hitFlash * 3.2);
        g.strokeStyle = '#f2e3c2';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(foe.x, foe.y - 6, 16, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      // Compact status pips (Burn / Frost / Armour Shred)
      var pipX = foe.x - 14;
      if (foe.burnTimer > 0) {
        g.fillStyle = '#c96234';
        g.beginPath(); g.arc(pipX, foe.y - 43, 3.2, 0, Math.PI * 2); g.fill();
        pipX += 9;
      }
      if (foe.frostTimer > 0 || foe.slowTimer > 0) {
        g.fillStyle = '#72a9bd';
        g.beginPath(); g.arc(pipX, foe.y - 43, 3.2, 0, Math.PI * 2); g.fill();
        pipX += 9;
      }
      if (foe.armourShred > 0) {
        g.fillStyle = '#8aa849';
        g.beginPath(); g.arc(pipX, foe.y - 43, 3.2, 0, Math.PI * 2); g.fill();
      }
      if (foe.charmTimer > 0) {
        g.save();
        g.strokeStyle = '#d483a2';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(foe.x, foe.y - 8, 20, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      if (foe.markTimer > 0) {
        g.save();
        g.strokeStyle = '#dfd9cc';
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(foe.x, foe.y - 44, 4.5, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      // Stone Form / Burn / Frost subtle status cues
      if (foe.stoneTimer > 0) {
        g.save();
        g.strokeStyle = '#9fa2ab';
        g.lineWidth = 2.6;
        g.beginPath();
        g.arc(foe.x, foe.y - 8, 22, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      // Overhead enemy HP bar
      var ratio = foe.maxHp > 0 ? foe.hp / foe.maxHp : 0;
      g.save();
      g.fillStyle = 'rgba(24, 20, 18, 0.8)';
      g.fillRect(foe.x - 19, foe.y - 38, 38, 6);
      g.fillStyle = foe.stoneTimer > 0 ? '#8e929c' : '#b84b3e';
      g.fillRect(foe.x - 18, foe.y - 37, Math.max(0, 36 * ratio), 4);
      g.restore();
    }
  }

  function drawBuildPadsAndTowers(g, state) {
    var pads = RR.DATA.BUILD_PADS;
    for (var i = 0; i < pads.length; i++) {
      var pad = pads[i];
      var occupied = RR.COMBAT.getTowerOnPad(state, pad.id);
      var isSelPad = state.selectedPadId === pad.id;
      if (!occupied) {
        // Placement preview range ring when hovering/choosing a tower
        if (isSelPad && state.previewTowerKey && RR.DATA.TOWERS[state.previewTowerKey]) {
          var pDef = RR.DATA.TOWERS[state.previewTowerKey];
          drawRangeCircle(g, pad.x, pad.y, pDef.stats.range, pDef.rangeColour, false, true);
        }
        // Weathered stone plinth (highlights only while selected or placing)
        var highlightPlinth = isSelPad || !!state.placingUnitKey;
        g.save();
        g.fillStyle = 'rgba(18, 20, 17, 0.3)';
        g.beginPath();
        g.ellipse(pad.x + 2, pad.y + 4, 23, 15, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = highlightPlinth ? '#7a7362' : '#565a5c';
        g.beginPath();
        g.ellipse(pad.x, pad.y, 21, 13.5, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = highlightPlinth ? '#d9b468' : '#3a3d40';
        g.lineWidth = highlightPlinth ? 2.4 : 1.4;
        g.stroke();
        // Faintly pulsing carved rune on empty build pads
        var runeAlpha = highlightPlinth ? 0.92 : (state.graphics === 'high' ? (0.24 + 0.16 * Math.sin(state.elapsed * 2.4 + pad.x * 0.02)) : 0.25);
        g.strokeStyle = highlightPlinth ? '#f0d89e' : 'rgba(217, 184, 112, ' + runeAlpha.toFixed(2) + ')';
        g.lineWidth = highlightPlinth ? 1.8 : 1.2;
        g.beginPath();
        g.moveTo(pad.x - 6, pad.y); g.lineTo(pad.x + 6, pad.y);
        g.moveTo(pad.x, pad.y - 4.5); g.lineTo(pad.x, pad.y + 4.5);
        g.stroke();
        g.restore();
      }
    }

    // Draw placed towers & their solid range rings
    for (var t = 0; t < state.towers.length; t++) {
      var tw = state.towers[t];
      var def = RR.DATA.TOWERS[tw.key];
      if (!def) continue;
      var isSel = state.selectedUid === tw.uid;
      var twSt = RR.COMBAT.getTowerStatsAtLevel ? RR.COMBAT.getTowerStatsAtLevel(tw.key, tw.level || 1) : def.stats;
      if (state.showAllRanges || isSel) {
        drawRangeCircle(g, tw.x, tw.y, twSt.range, def.rangeColour, false, isSel);
      }
      if (isSel) {
        g.save();
        g.strokeStyle = '#e8cf97';
        g.lineWidth = 2.2;
        g.beginPath();
        g.ellipse(tw.x, tw.y + 10, 26, 12, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      drawTowerArt(g, tw, state);
      if ((tw.level || 1) > 1) {
        drawUnitLevelBadge(g, { x: tw.x, y: tw.y - 2, level: tw.level >= 5 ? 8 : tw.level });
      }
      if (tw.curseTimer > 0) {
        g.save();
        g.strokeStyle = '#9e5c8e';
        g.lineWidth = 2;
        g.setLineDash([5, 4]);
        g.beginPath();
        g.arc(tw.x, tw.y - 10, 26, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
    }
  }

  function drawTowerArt(g, tw, state) {
    var isHigh = !state || state.graphics === 'high';
    var elapsed = state ? state.elapsed : 0;
    g.save();
    g.translate(tw.x, tw.y - tw.recoil * 2.5);
    // Directional soft ground shadow (top-left light -> bottom-right shadow)
    g.fillStyle = 'rgba(15, 18, 15, 0.4)';
    g.beginPath();
    g.ellipse(6, 13, 25, 11, 0.08, 0, Math.PI * 2);
    g.fill();

    if (tw.key === 'watchtower') {
      // 1. Tapered 3/4-view ashlar stone foundation (sunlit left, shaded right)
      g.fillStyle = '#696d73';
      g.beginPath();
      g.moveTo(-18, 13); g.lineTo(-14.5, -6); g.lineTo(14.5, -6); g.lineTo(18, 13); g.closePath();
      g.fill();
      g.fillStyle = 'rgba(26, 29, 34, 0.34)';
      g.beginPath();
      g.moveTo(2, -6); g.lineTo(14.5, -6); g.lineTo(18, 13); g.lineTo(3, 13); g.closePath();
      g.fill();
      g.strokeStyle = '#2f3338';
      g.lineWidth = 1.5;
      g.stroke();
      // Stone masonry courses & mossy crevices
      g.strokeStyle = 'rgba(36, 39, 44, 0.65)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-16.5, 4); g.lineTo(16.5, 4);
      g.moveTo(-15.5, -1); g.lineTo(15.5, -1);
      g.moveTo(-6, -6); g.lineTo(-6, -1);
      g.moveTo(6, -6); g.lineTo(6, -1);
      g.moveTo(-10, -1); g.lineTo(-10, 4);
      g.moveTo(1, -1); g.lineTo(1, 4);
      g.moveTo(10, -1); g.lineTo(10, 4);
      g.stroke();
      g.fillStyle = 'rgba(67, 94, 58, 0.55)';
      g.beginPath(); g.ellipse(-12, 11, 5, 2.2, 0, 0, Math.PI * 2); g.fill();
      // Recessed arched oak door
      g.fillStyle = '#4a321f';
      g.beginPath(); g.roundRect(-4.5, 2.5, 9, 10.5, [4.5, 4.5, 0, 0]); g.fill();
      g.strokeStyle = '#291b10'; g.lineWidth = 1.1; g.stroke();

      // 2. Stone corbels & cantilevered timber lookout gallery
      g.fillStyle = '#505459';
      g.fillRect(-16.5, -9, 33, 3.8);
      g.fillStyle = '#755334';
      g.fillRect(-15, -28, 30, 19.5);
      g.fillStyle = 'rgba(32, 20, 11, 0.3)';
      g.fillRect(2, -28, 13, 19.5);
      g.strokeStyle = '#382515';
      g.lineWidth = 1.4;
      g.strokeRect(-15, -28, 30, 19.5);
      // Timber cross-bracing & arrow slits
      g.strokeStyle = '#4a311c';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-14.5, -9); g.lineTo(-4, -27.5);
      g.moveTo(14.5, -9); g.lineTo(4, -27.5);
      g.stroke();
      g.fillStyle = '#1d1814';
      g.fillRect(-9.5, -22, 2.4, 7);
      g.fillRect(7.1, -22, 2.4, 7);
      // Warm lookout lantern window
      g.fillStyle = '#d9a54a';
      g.fillRect(-2.4, -21, 4.8, 5.2);
      g.strokeStyle = '#382515'; g.lineWidth = 1; g.strokeRect(-2.4, -21, 4.8, 5.2);
      if (isHigh) {
        var lPulse = 0.25 + 0.12 * Math.sin(elapsed * 3.1 + tw.x);
        drawSmallGlint(g, 0, -18.5, 4.2, lPulse + (tw.recoil > 0.2 ? 0.4 : 0), '#f7de9c');
      }

      // 3. Crenellated timber battlements
      g.fillStyle = '#63452a';
      var merlons = [-16.5, -8.5, -0.5, 7.5, 13.5];
      for (var m = 0; m < merlons.length; m++) {
        g.fillRect(merlons[m], -31.5, 4.2, 4.2);
      }

      // 4. Layered conical thatch roof with overhanging eaves & shaded right face
      g.fillStyle = '#bd9754';
      g.beginPath();
      g.moveTo(-21, -28);
      g.quadraticCurveTo(-10, -37, 0, -47);
      g.quadraticCurveTo(10, -37, 21, -28);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(66, 47, 22, 0.34)';
      g.beginPath();
      g.moveTo(0, -47); g.quadraticCurveTo(10, -37, 21, -28); g.lineTo(2, -28); g.closePath();
      g.fill();
      g.strokeStyle = '#47341b';
      g.lineWidth = 1.5;
      g.stroke();
      // Subtle fluttering ochre pennant
      var wave = isHigh ? Math.sin(elapsed * 4.2 + tw.x) * 2.2 : 0;
      g.strokeStyle = '#4a331d'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(0, -46); g.lineTo(0, -56); g.stroke();
      g.fillStyle = '#c99c46';
      g.beginPath();
      g.moveTo(0, -55); g.lineTo(11, -52.5 + wave); g.lineTo(0, -49.5); g.closePath();
      g.fill();
    } else if (tw.key === 'arcane_spire') {
      // 3/4-view fluted slate-stone spire (sunlit left, shaded right) + floating crystal
      g.fillStyle = '#5c6370';
      g.beginPath(); g.moveTo(-17, 13); g.lineTo(-11, -30); g.lineTo(11, -30); g.lineTo(17, 13); g.closePath(); g.fill();
      g.fillStyle = 'rgba(22, 26, 36, 0.36)';
      g.beginPath(); g.moveTo(1, -30); g.lineTo(11, -30); g.lineTo(17, 13); g.lineTo(2, 13); g.closePath(); g.fill();
      g.strokeStyle = '#282c36'; g.lineWidth = 1.5; g.stroke();
      // Carved stone ring & rune band
      g.fillStyle = '#434852'; g.fillRect(-13.5, -10, 27, 4);
      g.strokeStyle = '#8bb4db'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(-8, -8); g.lineTo(8, -8); g.stroke();
      // Floating faceted twilight crystal
      var cBob = isHigh ? Math.sin(elapsed * 2.8 + tw.x) * 2.4 : 0;
      g.fillStyle = '#7ca4cf';
      g.beginPath(); g.moveTo(0, -49 + cBob); g.lineTo(8, -37 + cBob); g.lineTo(0, -27 + cBob); g.lineTo(-8, -37 + cBob); g.closePath(); g.fill();
      g.fillStyle = '#b5d4f0';
      g.beginPath(); g.moveTo(0, -49 + cBob); g.lineTo(-8, -37 + cBob); g.lineTo(0, -35 + cBob); g.closePath(); g.fill();
      g.strokeStyle = '#2b3e54'; g.lineWidth = 1.2; g.stroke();
      if (isHigh) {
        drawSmallGlint(ctx, -2, -41 + cBob, 4.2, 0.35 + (tw.recoil > 0.2 ? 0.5 : 0), '#d9ecff');
      }
    } else {
      // 3/4-view Ember Brazier: riveted stone-and-iron furnace with matte glowing coals
      g.fillStyle = '#57524f';
      g.beginPath(); g.moveTo(-18, 13); g.lineTo(-14, -18); g.lineTo(14, -18); g.lineTo(18, 13); g.closePath(); g.fill();
      g.fillStyle = 'rgba(26, 22, 20, 0.36)';
      g.beginPath(); g.moveTo(2, -18); g.lineTo(14, -18); g.lineTo(18, 13); g.lineTo(3, 13); g.closePath(); g.fill();
      g.strokeStyle = '#292523'; g.lineWidth = 1.6; g.stroke();
      // Iron bands & hearth vent
      g.fillStyle = '#36312f'; g.fillRect(-16, -2, 32, 3.5);
      g.fillStyle = '#b8542a'; g.fillRect(-4, 3, 8, 5);
      // Iron cauldron bowl & glowing coals
      g.fillStyle = '#332d2b';
      g.beginPath(); g.ellipse(0, -18, 17, 7.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#cc6433';
      g.beginPath(); g.ellipse(0, -19, 11, 4.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e89d4c';
      g.beginPath(); g.ellipse(-2, -19.5, 5, 2.2, 0, 0, Math.PI * 2); g.fill();
      if (isHigh) {
        drawSmallGlint(g, -1, -22, 3.8, 0.25 + 0.2 * Math.sin(elapsed * 4.5 + tw.x), '#f5c97a');
      }
    }
    g.restore();
  }

  /* COMBAT_CLARITY_RENDER */
  function drawEngagementLinks(g, state) {
    if (!state.activeEnemies || !state.activeEnemies.length || !state.deployedUnits.length) return;
    var isHigh = state.graphics === 'high';
    var dashOff = isHigh ? -(state.elapsed * 26) % 18 : 0;
    for (var i = 0; i < state.activeEnemies.length; i++) {
      var foe = state.activeEnemies[i];
      if (!foe.engagedUnitUid || foe.hp <= 0) continue;
      var u = null;
      for (var j = 0; j < state.deployedUnits.length; j++) {
        if (state.deployedUnits[j].uid === foe.engagedUnitUid) { u = state.deployedUnits[j]; break; }
      }
      if (!u || u.statueTimer > 0) continue;
      var fDef = RR.STATE.getEntityDef(foe);
      var col = (fDef && fDef.rangeColour) ? fDef.rangeColour : '#c95748';
      g.save();
      g.strokeStyle = col;
      g.globalAlpha = 0.65;
      g.lineWidth = 2;
      g.setLineDash([6, 6]);
      g.lineDashOffset = dashOff;
      g.beginPath();
      g.moveTo(foe.x, foe.y - 8);
      g.lineTo(u.x, u.y - 8);
      g.stroke();
      g.setLineDash([]);
      // Subtle pulsing target ring under the hero being attacked
      g.globalAlpha = 0.52;
      g.lineWidth = 1.8;
      g.beginPath();
      g.ellipse(u.x, u.y + 15, 21, 9, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }

  function drawProjectilesAndEffects(g, state) {
    var isHigh = state.graphics === 'high';
    for (var i = 0; i < state.projectiles.length; i++) {
      var pr = state.projectiles[i];
      var ang = Math.atan2(pr.ty - pr.y, pr.tx - pr.x);
      g.save();
      // Tapered colour-coded comet trail for both hero and enemy attacks
      if (pr.trail && pr.trail.length > 1) {
        g.lineCap = 'round';
        for (var tr = 1; tr < pr.trail.length; tr++) {
          var frac = tr / pr.trail.length;
          g.strokeStyle = pr.colour;
          g.globalAlpha = frac * (isHigh ? 0.62 : 0.42);
          g.lineWidth = (pr.fromEnemy ? 3.2 : 3.6) * frac;
          g.beginPath();
          g.moveTo(pr.trail[tr - 1].x, pr.trail[tr - 1].y);
          g.lineTo(pr.trail[tr].x, pr.trail[tr].y);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      if (pr.fromEnemy) {
        // Distinct enemy-to-hero attack bolt with dark rim & signature colour core
        g.translate(pr.x, pr.y);
        g.rotate(ang);
        g.fillStyle = pr.colour;
        g.strokeStyle = '#1f171c';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(8, 0); g.lineTo(-2, -4.2); g.lineTo(-6, 0); g.lineTo(-2, 4.2); g.closePath();
        g.fill(); g.stroke();
        g.fillStyle = '#fff3db';
        g.beginPath(); g.arc(1.5, 0, 1.8, 0, Math.PI * 2); g.fill();
        g.restore();
        continue;
      }
      g.translate(pr.x, pr.y);
      g.rotate(ang);
      /* ART_STAGE5_SPELLS */
      if (pr.style === 'watchtower' || pr.style === 'villager') {
        // Fletched wooden arrow / spear dart
        g.strokeStyle = '#5c3e26'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(-8, 0); g.lineTo(6, 0); g.stroke();
        g.strokeStyle = '#d9cfb8'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(-7, 0); g.lineTo(-9.5, -2.2); g.moveTo(-7, 0); g.lineTo(-9.5, 2.2); g.stroke();
        g.fillStyle = '#bfc4c9';
        g.beginPath(); g.moveTo(9, 0); g.lineTo(3.5, -2.6); g.lineTo(3.5, 2.6); g.closePath(); g.fill();
      } else if (pr.style === 'archmage') {
        // Gold arcane orb with tiny core highlight
        g.fillStyle = pr.colour; g.strokeStyle = '#473314'; g.lineWidth = 1.1;
        g.beginPath(); g.arc(0, 0, 4.4, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#fff2c4'; g.beginPath(); g.arc(-1, -1, 1.6, 0, Math.PI * 2); g.fill();
      } else if (pr.style === 'alchemist') {
        // Arcing lime potion flask
        g.fillStyle = '#8eb548'; g.strokeStyle = '#2b3617'; g.lineWidth = 1.2;
        g.beginPath(); g.arc(0, 0, 4.3, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#d6e0cf'; g.fillRect(-1.5, -6, 3, 2.5);
      } else if (pr.style === 'ember_brazier' || pr.style === 'young_dragon') {
        // Burning ember / dragonfire core
        g.fillStyle = pr.colour; g.strokeStyle = '#3b1c12'; g.lineWidth = 1.2;
        g.beginPath(); g.ellipse(0, 0, 6.2, 4.2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#fae09e'; g.beginPath(); g.arc(1.5, 0, 2.1, 0, Math.PI * 2); g.fill();
      } else if (pr.style === 'druid') {
        // Briar thorn dart
        g.fillStyle = '#4e7a48'; g.strokeStyle = '#223620'; g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(8, 0); g.lineTo(-4, -3.2); g.lineTo(-2, 0); g.lineTo(-4, 3.2); g.closePath(); g.fill(); g.stroke();
      } else if (pr.style === 'enchantress') {
        // Rose charm petal wave
        g.fillStyle = '#e696b4'; g.strokeStyle = '#6b2c45'; g.lineWidth = 1;
        g.beginPath(); g.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      } else if (pr.style === 'seer' || pr.style === 'exorcist') {
        // Moon-white sight beam / pale-yellow holy seal
        g.strokeStyle = pr.colour; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.stroke();
        g.fillStyle = '#fff9e6'; g.beginPath(); g.arc(3, 0, 2.2, 0, Math.PI * 2); g.fill();
      } else {
        // Faceted arcane / elemental / rune / spirit shard
        g.fillStyle = pr.colour; g.strokeStyle = '#241f1b'; g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(7.5, 0); g.lineTo(0, -3.4); g.lineTo(-5.5, 0); g.lineTo(0, 3.4); g.closePath(); g.fill(); g.stroke();
      }
      g.restore();
    }
    for (var f = 0; f < state.impactEffects.length; f++) {
      var fx = state.impactEffects[f];
      var t = 1 - fx.life / fx.maxLife;
      g.save();
      if (fx.type === 'chain') {
        var mx1 = fx.x + (fx.tx - fx.x) * 0.35;
        var my1 = fx.y + (fx.ty - fx.y) * 0.35 - 7;
        var mx2 = fx.x + (fx.tx - fx.x) * 0.68;
        var my2 = fx.y + (fx.ty - fx.y) * 0.68 + 5;
        g.globalAlpha = (1 - t) * 0.88;
        g.strokeStyle = fx.colour;
        g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(fx.x, fx.y); g.lineTo(mx1, my1); g.lineTo(mx2, my2); g.lineTo(fx.tx, fx.ty); g.stroke();
        if (isHigh) drawSmallGlint(g, fx.tx, fx.ty, 4.5, (1 - t) * 0.75, '#f0f7ff');
      } else {
        g.globalAlpha = (1 - t) * 0.58;
        g.strokeStyle = fx.colour;
        g.lineWidth = 2;
        g.beginPath(); g.arc(fx.x, fx.y, fx.r * (0.35 + t * 0.65), 0, Math.PI * 2); g.stroke();
        if (isHigh && t < 0.7) {
          drawSmallGlint(g, fx.x, fx.y, 4.2, (1 - t) * 0.65, fx.colour);
        }
      }
      g.restore();
    }
  }

  function drawSkeleton(g, t, opts) {
    opts = opts || {};
    var rattle = Math.sin(t * 5.2) * 1.6;
    // Ribcage & weathered bone limbs
    g.strokeStyle = '#d4ccb8';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(0, -4);
    g.lineTo(0, 12);
    g.moveTo(-6, 0);
    g.lineTo(6, 0);
    g.moveTo(-5, 4);
    g.lineTo(5, 4);
    g.moveTo(-4, 12);
    g.lineTo(-6, 17);
    g.moveTo(4, 12);
    g.lineTo(6, 17);
    g.stroke();
    // Skull
    g.fillStyle = '#ddd6c5';
    g.beginPath();
    g.arc(0, -11 + rattle * 0.4, 6.2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#4a443c';
    g.lineWidth = 1.2;
    g.stroke();
    g.fillStyle = '#2b2622';
    g.fillRect(-3, -12, 2, 2);
    g.fillRect(1.5, -12, 2, 2);
    // Round iron buckler & rusted blade
    g.fillStyle = '#575a61';
    g.beginPath();
    g.arc(-9, 3, 6, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#8a8d94';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(8, 5);
    g.lineTo(17, -6 + rattle);
    g.stroke();
  }

  function drawTroll(g, t, opts) {
    opts = opts || {};
    var lumber = Math.sin(t * 2.6) * 2.0;
    // Broad moss-green hunched shoulders
    g.fillStyle = '#4c694f';
    g.beginPath();
    g.ellipse(0, 1 + lumber * 0.4, 17, 15, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#273829';
    g.lineWidth = 1.8;
    g.stroke();
    // Leather loincloth & belt
    g.fillStyle = '#5e432c';
    g.fillRect(-12, 8, 24, 8);
    // Heavy brow & tusks
    g.fillStyle = '#58785b';
    g.beginPath();
    g.arc(2, -13 + lumber * 0.5, 8.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#d9cfa9';
    g.beginPath();
    g.moveTo(4, -9);
    g.lineTo(8, -13);
    g.lineTo(8, -8);
    g.closePath();
    g.fill();
    // Knotted timber club
    g.strokeStyle = '#5c3e26';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(14, 10);
    g.lineTo(22, -12 + lumber);
    g.stroke();
  }

  function drawFloatingTexts(g, state) {
    if (!state.floatingTexts || !state.floatingTexts.length) return;
    g.save();
    g.font = '700 13px "Trebuchet MS", sans-serif';
    g.textAlign = 'center';
    for (var i = 0; i < state.floatingTexts.length; i++) {
      var ft = state.floatingTexts[i];
      g.globalAlpha = Math.min(1, ft.life / ft.maxLife + 0.15);
      g.strokeStyle = 'rgba(26, 21, 16, 0.88)';
      g.lineWidth = 3;
      g.strokeText(ft.text, ft.x, ft.y);
      g.fillStyle = ft.colour;
      g.fillText(ft.text, ft.x, ft.y);
    }
    g.restore();
  }

  function drawElementalist(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var sway = isPortrait ? 0 : Math.sin(t * 1.4) * 1.6;
    g.save();
    g.translate(sway, 0);
    // Boots
    g.fillStyle = '#38281c';
    g.beginPath(); g.ellipse(-4, 16, 3.4, 2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4, 16, 3.4, 2, 0, 0, Math.PI * 2); g.fill();
    // Split burnt-orange & frost-blue layered cloak with 3/4 shading
    g.fillStyle = '#8c472a';
    g.beginPath(); g.moveTo(-11.5, 15.5); g.quadraticCurveTo(-12.5, -1, -7, -10.5); g.lineTo(0, -10.5); g.lineTo(0, 15.5); g.closePath(); g.fill();
    g.fillStyle = '#375973';
    g.beginPath(); g.moveTo(0, 15.5); g.lineTo(0, -10.5); g.lineTo(7, -10.5); g.quadraticCurveTo(12.5, -1, 11.5, 15.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(15, 22, 33, 0.3)';
    g.beginPath(); g.moveTo(2, -10.5); g.lineTo(7, -10.5); g.quadraticCurveTo(12.5, -1, 11.5, 15.5); g.lineTo(2, 15.5); g.closePath(); g.fill();
    g.strokeStyle = '#1d1a21'; g.lineWidth = 1.3; g.stroke();
    // Leather belt & brass clasp
    g.fillStyle = '#4f3622'; g.fillRect(-8.5, 0.5, 17, 2.8);
    g.fillStyle = '#d4ab53'; g.fillRect(-2, 0.2, 4, 3.4);
    if (lv >= 3) {
      g.strokeStyle = lv >= 8 ? '#f0c467' : '#c48d49'; g.lineWidth = 1.7;
      g.beginPath(); g.moveTo(-10, 13.5); g.lineTo(10, 13.5); g.stroke();
    }
    // Two-tone fire & frost scarf
    g.fillStyle = '#d97c38'; g.fillRect(-7, -10, 7, 3);
    g.fillStyle = '#7cb8cf'; g.fillRect(0, -10, 7, 3);
    // Youthful face, swept dark hair & split-gem headband
    g.fillStyle = '#e6c2a2'; g.beginPath(); g.arc(0, -14.2, 5.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.7, -15.2, 1.5, 1.7); g.fillRect(1.7, -15.2, 1.5, 1.7);
    g.fillStyle = '#2b2226'; g.beginPath(); g.arc(0, -16.2, 6.6, Math.PI * 0.88, Math.PI * 2.12); g.fill();
    g.strokeStyle = '#d4ab53'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-6, -17); g.lineTo(6, -17); g.stroke();
    g.fillStyle = '#e88a3c'; g.beginPath(); g.arc(-1.4, -17.2, 1.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8ad0eb'; g.beginPath(); g.arc(1.4, -17.2, 1.6, 0, Math.PI * 2); g.fill();
    // Hands raised juggling flame & ice orbs
    g.fillStyle = '#dbb696';
    g.beginPath(); g.arc(-9.5, -3.5, 2.2, 0, Math.PI * 2); g.arc(9.5, -3.5, 2.2, 0, Math.PI * 2); g.fill();
    var jAng = isPortrait ? 0.4 : t * 3.0;
    var fx = Math.cos(jAng) * 13 + atk * 4, fy = -9 + Math.sin(jAng) * 4.5;
    var ix = -Math.cos(jAng) * 13, iy = -9 - Math.sin(jAng) * 4.5;
    g.fillStyle = '#d97c38'; g.beginPath(); g.arc(fx, fy, lv >= 5 ? 4.4 : 3.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f5cf87'; g.beginPath(); g.arc(fx - 1, fy - 1, 1.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7cb8cf'; g.beginPath(); g.arc(ix, iy, lv >= 5 ? 4.4 : 3.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d9f3ff'; g.beginPath(); g.arc(ix - 1, iy - 1, 1.4, 0, Math.PI * 2); g.fill();
    if (!isLow && !isPortrait) {
      drawSmallGlint(g, fx, fy - 1, 3.6, 0.4 + atk * 0.5, '#ffe0a8');
      drawSmallGlint(g, ix, iy - 1, 3.6, 0.4 + atk * 0.5, '#d6f2ff');
    }
    g.restore();
  }

  function drawAlchemist(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var mix = isPortrait ? 0 : Math.sin(t * 4.2) * 1.8;
    g.save();
    // Boots
    g.fillStyle = '#38281c';
    g.beginPath(); g.ellipse(-4.5, 16, 3.5, 2.1, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4.5, 16, 3.5, 2.1, 0, 0, Math.PI * 2); g.fill();
    // Olive coat with shaded right half & stitched leather apron
    g.fillStyle = '#50613c'; g.beginPath(); g.roundRect(-11, -10, 22, 25, 5); g.fill();
    g.fillStyle = 'rgba(20, 26, 15, 0.3)'; g.fillRect(2, -10, 9, 25);
    g.strokeStyle = '#232b1a'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#704e32'; g.fillRect(-7, -8, 14, 21.5);
    g.strokeStyle = '#2e2217'; g.lineWidth = 1.2; g.strokeRect(-7, -8, 14, 21.5);
    // Belt & potion vials
    g.fillStyle = '#47311e'; g.fillRect(-9, 1, 18, 2.8);
    g.fillStyle = '#96bd4d'; g.fillRect(-6, 2.5, 3, 5.2); g.fillRect(3, 2.5, 3, 5.2);
    if (lv >= 5) { g.fillStyle = '#d4ab53'; g.fillRect(-1.5, 0.6, 3, 3.4); }
    // Chest bandolier of glowing potion vials
    g.strokeStyle = '#47311e'; g.lineWidth = 2; g.beginPath(); g.moveTo(-7, -8); g.lineTo(7, 2); g.stroke();
    g.fillStyle = '#96bd4d'; g.fillRect(-4.5, -6, 2.4, 4); g.fillStyle = '#6eb8d4'; g.fillRect(0, -3.5, 2.4, 4);
    // Youthful face, apothecary beret & oversized brass-and-lime goggles
    g.fillStyle = '#e6c2a2'; g.beginPath(); g.arc(0, -14, 5.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4a5c38'; g.beginPath(); g.ellipse(-1, -19.2, 8.2, 3.4, -0.14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c49945'; g.fillRect(-5.5, -16.2, 4.9, 3.6); g.fillRect(0.6, -16.2, 4.9, 3.6);
    g.fillStyle = '#b5e36f'; g.fillRect(-4.5, -15.3, 2.9, 1.8); g.fillRect(1.6, -15.3, 2.9, 1.8);
    // Hands & round-bottom bubbling lime flask
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(-9, -1, 2.1, 0, Math.PI * 2); g.arc(9.5, -1, 2.2, 0, Math.PI * 2); g.fill();
    var fx = 12.8 + atk * 4, fy = -2 + mix;
    g.fillStyle = '#b5c2b0'; g.fillRect(fx - 1.5, fy - 7.5, 3, 3.5);
    g.fillStyle = '#8eb548'; g.beginPath(); g.arc(fx, fy, lv >= 5 ? 5.1 : 4.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c5e87b'; g.beginPath(); g.arc(fx - 1.3, fy - 1.3, 1.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2f3b1a'; g.lineWidth = 1.2; g.stroke();
    if (!isLow && !isPortrait) {
      var vap = (t * 1.6) % 1;
      g.fillStyle = 'rgba(154, 196, 82, ' + (0.65 * (1 - vap)).toFixed(2) + ')';
      g.beginPath(); g.arc(fx, fy - 7 - vap * 9, 2.2 + vap * 2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  function drawVillager(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var step = isPortrait ? 0 : Math.sin(t * 2.2) * 1.4;
    g.save();
    g.translate(step * 0.6, 0);
    // Boots
    g.fillStyle = '#3e2c1d';
    g.beginPath(); g.ellipse(-4 - step * 0.4, 16, 3.3, 2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4 + step * 0.4, 16, 3.3, 2, 0, 0, Math.PI * 2); g.fill();
    // Homespun tunic & shaded leather vest
    g.fillStyle = '#ba9b70'; g.beginPath(); g.roundRect(-9.5, -8.5, 19, 23.5, 4); g.fill();
    g.fillStyle = lv >= 5 ? '#594939' : '#6e5238'; g.fillRect(-8.5, -6, 17, 12.5);
    g.fillStyle = 'rgba(28, 18, 10, 0.28)'; g.fillRect(1.5, -6, 7, 21);
    g.strokeStyle = '#382819'; g.lineWidth = 1.2; g.strokeRect(-9.5, -8.5, 19, 23.5);
    g.fillStyle = '#47311e'; g.fillRect(-8.5, 3, 17, 2.4);
    // Red scout neckerchief
    g.fillStyle = '#a84238';
    g.beginPath(); g.moveTo(-6, -8.5); g.lineTo(6, -8.5); g.lineTo(0, -3.5); g.closePath(); g.fill();
    // Youthful face & straw sun-hat (plumed kettle helm at Lv 3+)
    g.fillStyle = '#e6c2a2'; g.beginPath(); g.arc(0, -13.2, 5.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.5, -14.3, 1.4, 1.6); g.fillRect(1.7, -14.3, 1.4, 1.6);
    if (lv >= 3) {
      g.fillStyle = '#78808a'; g.beginPath(); g.ellipse(0, -16.2, 9.2, 2.4, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(0, -16.2, 6.2, Math.PI, Math.PI * 2); g.fill();
      g.fillStyle = '#c94d3e'; g.beginPath(); g.ellipse(-1, -23, 2.5, 3.6, -0.3, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = '#d4b26a'; g.beginPath(); g.ellipse(0, -16.4, 10.2, 2.6, -0.05, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(0, -16.6, 5.8, Math.PI, Math.PI * 2); g.fill();
      g.strokeStyle = '#8c6b35'; g.lineWidth = 1.1; g.stroke();
    }
    // Warm belt lantern & hands
    g.fillStyle = '#e0a94c'; g.beginPath(); g.arc(-9.8, 3 + step * 0.4, 3.1, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#4a331d'; g.lineWidth = 1.1; g.stroke();
    if (!isLow && !isPortrait) drawSmallGlint(g, -9.8, 3 + step * 0.4, 3.2, 0.35 + 0.15 * Math.sin(t * 3.5), '#fae1a5');
    var sx = 12.5 + step * 0.8 + atk * 5;
    g.strokeStyle = '#5c3e26'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(9.5, 15); g.lineTo(sx, -18); g.stroke();
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(10.5 + step * 0.4, -1, 2.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = lv >= 8 ? '#e0ba5c' : '#9ca2a8';
    g.beginPath(); g.moveTo(sx, -24.5); g.lineTo(sx + 3.2, -17); g.lineTo(sx - 3.2, -17); g.closePath(); g.fill();
    g.restore();
  }

  function drawDeployedUnits(g, state) {
    if (!state.deployedUnits || !state.deployedUnits.length) return;
    var sorted = state.deployedUnits.slice().sort(function (a, b) {
      return a.y - b.y;
    });
    for (var i = 0; i < sorted.length; i++) {
      var u = sorted[i];
      var def = RR.STATE.getEntityDef(u);
      if (!def) continue;
      var isSel = state.selectedUid === u.uid;
      var uStats = RR.UNITS.getStatsAtLevel(u.key, u.level || 1);
      if (state.showAllRanges || isSel) {
        drawRangeCircle(g, u.x, u.y, uStats.range, def.rangeColour, false, isSel);
      }
      drawUnitRankVisuals(g, u, def, state);
      if (isSel) {
        g.save();
        g.strokeStyle = '#e8cf97';
        g.lineWidth = 2.2;
        g.beginPath();
        g.ellipse(u.x, u.y + 15, 22, 9.5, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      var isStatued = u.statueTimer > 0;
      var flying = def.type === 'flying';
      var lungeX = isStatued ? 0 : u.facing * u.attackFlash * 5;
      var lungeY = isStatued ? 0 : -u.attackFlash * 3;
      if (u.attackFlash > 0.25) {
        g.save();
        g.globalAlpha = u.attackFlash * 0.55;
        g.strokeStyle = def.rangeColour;
        g.lineWidth = 2.2;
        g.beginPath();
        g.arc(u.x + u.facing * 12, u.y - 10, 8 + (1 - u.attackFlash) * 10, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      if (typeof u._deployAnim !== 'number') {
        u._deployAnim = 1;
        u._lastArtLv = u.level || 1;
        u._levelUpAnim = 0;
      } else {
        if (u._deployAnim > 0) u._deployAnim = Math.max(0, u._deployAnim - artDt * 2.4);
        if ((u.level || 1) > (u._lastArtLv || 1)) {
          u._levelUpAnim = 1;
          u._lastArtLv = u.level || 1;
        }
        if (u._levelUpAnim > 0) u._levelUpAnim = Math.max(0, u._levelUpAnim - artDt * 1.4);
      }
      var lv = u.level || 1;
      var lvScale = 1 + (lv - 1) * 0.022;
      if (isStatued) {
        // Frozen stone statue pedestal & greyscale frozen pose
        g.save();
        g.fillStyle = '#5b6069';
        g.strokeStyle = '#2f333a';
        g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(u.x, u.y + 15, 20, 8.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        if ('filter' in g) g.filter = 'grayscale(100%) brightness(0.78) contrast(1.15)';
        g.translate(u.x, u.y);
        g.scale(lvScale, lvScale);
        drawCharacter(g, u.key, u.facing, 0, false, { level: lv, low: true });
        g.restore();
        // Countdown timer pill above statued hero
        g.save();
        g.fillStyle = 'rgba(28, 31, 36, 0.88)';
        g.strokeStyle = '#9fa6b2';
        g.lineWidth = 1.2;
        g.fillRect(u.x - 19, u.y - 44, 38, 14);
        g.strokeRect(u.x - 19, u.y - 44, 38, 14);
        g.font = '700 10px "Trebuchet MS", sans-serif';
        g.fillStyle = '#e2e6ed';
        g.textAlign = 'center';
        g.fillText(Math.ceil(u.statueTimer) + 's', u.x, u.y - 34);
        g.restore();
      } else if (state.graphics === 'high') {
        g.save();
        g.translate(u.x + lungeX, u.y + lungeY);
        g.scale(lvScale, lvScale);
        drawCharacter(g, u.key, u.facing, state.elapsed + u.animSeed, flying, {
          level: lv,
          attack: u.attackFlash || 0,
          deploy: u._deployAnim,
          levelUp: u._levelUpAnim
        });
        g.restore();
      } else {
        var tier = lv >= 8 ? 3 : (lv >= 5 ? 2 : (lv >= 3 ? 1 : 0));
        var fIdx = Math.floor((state.elapsed * 2.2 + u.animSeed) % 4);
        var spr = getCachedLowFrame(u.key, flying, fIdx, tier, u.attackFlash > 0.25);
        g.save();
        g.translate(u.x + lungeX, u.y + lungeY);
        g.scale(u.facing * lvScale, lvScale);
        g.drawImage(spr, -48, -52);
        g.restore();
      }
      if (!isStatued && u.hp < u.maxHp) {
        var uPct = u.maxHp > 0 ? Math.max(0, u.hp / u.maxHp) : 0;
        g.save();
        g.fillStyle = 'rgba(24, 20, 18, 0.82)';
        g.fillRect(u.x - 17, u.y - 39, 34, 5);
        g.fillStyle = uPct > 0.5 ? '#6ca862' : (uPct > 0.25 ? '#d1a34b' : '#c24d3e');
        g.fillRect(u.x - 16, u.y - 38, Math.max(0, 32 * uPct), 3);
        g.restore();
      }
      drawUnitLevelBadge(g, u);
      if (u.key === 'villager' && u.roleMode === 'worker') {
        g.save();
        g.fillStyle = '#c99b42';
        g.strokeStyle = '#473215';
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(u.x - 14, u.y - 16, 5.5, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
      }
    }
  }

  function drawPlacementPreview(g, state) {
    if (!state.placingUnitKey || !state.hoverWorld.active) return;
    var def = RR.DATA.UNITS[state.placingUnitKey];
    if (!def) return;
    var snapped = RR.UNITS.snapToTile ? RR.UNITS.snapToTile(state.hoverWorld.x, state.hoverWorld.y) : state.hoverWorld;
    var hx = snapped.x;
    var hy = snapped.y;
    var valid = RR.UNITS.canPlaceAt(state, hx, hy, state.placingUnitKey);
    var ts = RR.DATA.WORLD.tileSize || 80;
    g.save();
    g.fillStyle = valid ? 'rgba(217, 184, 112, 0.22)' : 'rgba(184, 75, 62, 0.26)';
    g.strokeStyle = valid ? '#e8cf8a' : '#d45a4c';
    g.lineWidth = 2;
    g.fillRect(hx - ts * 0.5 + 2, hy - ts * 0.5 + 2, ts - 4, ts - 4);
    g.strokeRect(hx - ts * 0.5 + 2, hy - ts * 0.5 + 2, ts - 4, ts - 4);
    g.restore();
    drawRangeCircle(g, hx, hy, def.stats.range, valid ? def.rangeColour : '#b84b3e', false, true);
    g.save();
    g.globalAlpha = 0.72;
    g.translate(hx, hy);
    drawCharacter(g, state.placingUnitKey, 1, 0, def.type === 'flying');
    g.restore();
  }

  function drawSorceress(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var twirl = isPortrait ? 0 : Math.sin(t * 2.1) * 2.2;
    g.save();
    g.translate(twirl, 0);
    if (!isLow && !isPortrait) {
      g.strokeStyle = 'rgba(204, 108, 168, 0.55)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-14, 8 + twirl); g.quadraticCurveTo(0, -16, 15, 4 - twirl); g.stroke();
    }
    // Flowing dark-violet hair behind shoulders
    g.fillStyle = '#38213d';
    g.beginPath(); g.ellipse(0, -10, 8.5, 9, 0, 0, Math.PI * 2); g.fill();
    // Layered plum-magenta gown with shaded right side & gold trim
    g.fillStyle = '#7a3a63';
    g.beginPath(); g.moveTo(-10.5, 15); g.quadraticCurveTo(-13, -3, -6, -11); g.lineTo(7, -11); g.quadraticCurveTo(13, -3, 10.5, 15); g.closePath(); g.fill();
    g.fillStyle = 'rgba(28, 10, 24, 0.34)';
    g.beginPath(); g.moveTo(1.5, -11); g.lineTo(7, -11); g.quadraticCurveTo(13, -3, 10.5, 15); g.lineTo(2, 15); g.closePath(); g.fill();
    g.strokeStyle = '#381a2d'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#d4ab53'; g.fillRect(-5, -1, 10, 2.2);
    // Face, eyes & star circlet
    g.fillStyle = '#e0bda2'; g.beginPath(); g.arc(0, -15, 5.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.5, -15.8, 1.3, 1.3); g.fillRect(1.8, -15.8, 1.3, 1.3);
    g.strokeStyle = lv >= 5 ? '#f5d78a' : '#e3d7c5'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, -16, 6.2, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    // Hands & orbiting magenta star orb
    g.fillStyle = '#e0bda2'; g.beginPath(); g.arc(-8.5, -3, 2, 0, Math.PI * 2); g.arc(8.5, -3, 2, 0, Math.PI * 2); g.fill();
    var ox = Math.cos(t * 3.4) * 14 + atk * 3, oy = Math.sin(t * 3.4) * 5 - 8;
    g.fillStyle = '#c965a3'; g.beginPath(); g.arc(ox, oy, lv >= 8 ? 4.6 : 3.9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffd9f0'; g.beginPath(); g.arc(ox - 1, oy - 1, 1.4, 0, Math.PI * 2); g.fill();
    if (!isLow && !isPortrait) drawSmallGlint(g, ox, oy, 3.8, 0.45 + atk * 0.5, '#ffd1ee');
    g.restore();
  }

  function drawHedgeWitch(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var cx = isPortrait ? 0 : Math.cos(t * 1.6) * 3, cy = isPortrait ? 0 : Math.sin(t * 1.6) * 1.8;
    g.save();
    g.translate(cx, cy);
    // Gnarled broomstick & bound straw tail
    g.strokeStyle = '#5c3e26'; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-20, 10); g.lineTo(19, 4); g.stroke();
    g.fillStyle = '#b59352';
    g.beginPath(); g.moveTo(-18, 10); g.lineTo(-29, 4.5); g.lineTo(-27.5, 15.5); g.closePath(); g.fill();
    g.strokeStyle = '#6b5226'; g.lineWidth = 1.2; g.stroke();
    // Layered teal cloak with shaded right half & leather belt
    g.fillStyle = '#3b706c';
    g.beginPath(); g.moveTo(-9.5, 8.5); g.quadraticCurveTo(-11, -3, -5.5, -10.5); g.lineTo(7, -10.5); g.quadraticCurveTo(10.5, -3, 9.5, 8.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(15, 34, 33, 0.34)';
    g.beginPath(); g.moveTo(1.5, -10.5); g.lineTo(7, -10.5); g.quadraticCurveTo(10.5, -3, 9.5, 8.5); g.lineTo(2, 8.5); g.closePath(); g.fill();
    g.strokeStyle = '#1d3836'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = '#593d25'; g.fillRect(-7.5, -1, 15, 2.4);
    // Face, auburn hair & buckled pointed hat
    g.fillStyle = '#6e3b28'; g.beginPath(); g.arc(0.5, -12, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(1, -13, 5.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-0.2, -13.8, 1.2, 1.2); g.fillRect(2.6, -13.8, 1.2, 1.2);
    g.fillStyle = '#264a48';
    g.beginPath(); g.ellipse(1, -16, 11.5, 3, -0.1, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-6.5, -16); g.lineTo(-1, -29.5); g.lineTo(6.5, -16); g.closePath(); g.fill();
    g.strokeStyle = lv >= 3 ? '#87d4c2' : '#c49a52'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-5.5, -16.2); g.lineTo(5.8, -16.2); g.stroke();
    // Hand & hanging herb lantern
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(8, 3, 2, 0, Math.PI * 2); g.fill();
    var sway = Math.sin(t * 3) * 1.6;
    g.strokeStyle = '#4a331d'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(16, 4.5); g.lineTo(16 + sway, 9); g.stroke();
    g.fillStyle = '#7cc7b7'; g.beginPath(); g.arc(16 + sway, 9.5, 3.5, 0, Math.PI * 2); g.fill();
    if (!isLow && !isPortrait) drawSmallGlint(g, 16 + sway, 9.5, 3.4, 0.35 + atk * 0.5, '#c2f5e9');
    g.restore();
  }

  function drawWraith(g, t, opts) {
    opts = opts || {};
    var drift = Math.sin(t * 3.2) * 2.4;
    g.fillStyle = 'rgba(74, 104, 117, 0.82)';
    g.beginPath();
    g.moveTo(-12, 14 + drift);
    g.quadraticCurveTo(-13, -6, 0, -18);
    g.quadraticCurveTo(13, -6, 12, 14 - drift);
    g.lineTo(5, 8);
    g.lineTo(0, 15);
    g.lineTo(-5, 8);
    g.closePath();
    g.fill();
    g.strokeStyle = '#2b3e47';
    g.lineWidth = 1.4;
    g.stroke();
    // Hollow cowl & pale eyes
    g.fillStyle = '#1d272e';
    g.beginPath();
    g.arc(0, -10, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#b8dce6';
    g.fillRect(-2.5, -11, 2, 1.8);
    g.fillRect(1.5, -11, 2, 1.8);
  }

  function drawHarpy(g, t, opts) {
    opts = opts || {};
    var flap = Math.sin(t * 7.2) * 11;
    // Feathered wings
    g.fillStyle = '#85604a';
    g.beginPath();
    g.moveTo(-3, -3);
    g.lineTo(-22, -16 + flap);
    g.lineTo(-14, 3 + flap * 0.4);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(3, -3);
    g.lineTo(22, -16 - flap);
    g.lineTo(14, 3 - flap * 0.4);
    g.closePath();
    g.fill();
    // Body & crest
    g.fillStyle = '#a87e60';
    g.beginPath();
    g.ellipse(0, 0, 7, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#c7a689';
    g.beginPath();
    g.arc(0, -11, 5, 0, Math.PI * 2);
    g.fill();
  }

  function drawBatSwarm(g, t, opts) {
    opts = opts || {};
    var offsets = [[-11, -6, 0], [9, -10, 1.6], [0, 4, 3.1], [-5, 9, 4.5]];
    g.fillStyle = '#45384a';
    for (var i = 0; i < offsets.length; i++) {
      var ox = offsets[i][0];
      var oy = offsets[i][1];
      var fl = Math.sin(t * 9 + offsets[i][2]) * 4.5;
      g.beginPath();
      g.moveTo(ox, oy);
      g.lineTo(ox - 8, oy - 3 + fl);
      g.lineTo(ox - 4, oy + 3);
      g.lineTo(ox + 4, oy + 3);
      g.lineTo(ox + 8, oy - 3 + fl);
      g.closePath();
      g.fill();
    }
  }

  function drawNecromancer(g, t, opts) {
    opts = opts || {};
    // Tattered moss-black robe
    g.fillStyle = '#2c332d';
    g.beginPath();
    g.moveTo(-13, 17);
    g.lineTo(-9, -12);
    g.lineTo(9, -12);
    g.lineTo(13, 17);
    g.closePath();
    g.fill();
    g.strokeStyle = '#181c19';
    g.lineWidth = 1.6;
    g.stroke();
    // Bone shoulder mantle
    g.strokeStyle = '#cfc8b4';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-10, -8);
    g.lineTo(10, -8);
    g.stroke();
    // Deep hood & pale eyes
    g.fillStyle = '#242b25';
    g.beginPath();
    g.arc(0, -15, 7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#8eb882';
    g.fillRect(-2.5, -16, 2, 1.8);
    g.fillRect(1.5, -16, 2, 1.8);
    // Skull-topped staff
    var bob = Math.sin(t * 2.6) * 1.2;
    g.strokeStyle = '#4a3b2c';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(13, 16);
    g.lineTo(14, -20 + bob);
    g.stroke();
    g.fillStyle = '#d4ccb8';
    g.beginPath();
    g.arc(14, -22 + bob, 4, 0, Math.PI * 2);
    g.fill();
  }

  function drawGargoyle(g, t, opts) {
    opts = opts || {};
    var flap = Math.sin(t * 4.8) * 9;
    // Chiseled slate wings
    g.fillStyle = '#5b5866';
    g.beginPath();
    g.moveTo(-3, -4);
    g.lineTo(-22, -18 + flap);
    g.lineTo(-14, 4 + flap * 0.4);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(3, -4);
    g.lineTo(22, -18 - flap);
    g.lineTo(14, 4 - flap * 0.4);
    g.closePath();
    g.fill();
    // Compact granite torso & horned head
    g.fillStyle = '#6e6a78';
    g.beginPath();
    g.ellipse(0, 1, 9.5, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#383540';
    g.lineWidth = 1.6;
    g.stroke();
    g.beginPath();
    g.arc(0, -11, 6, 0, Math.PI * 2);
    g.fill();
    // Stone horns
    g.strokeStyle = '#928e9c';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-4, -15);
    g.lineTo(-8, -21);
    g.moveTo(4, -15);
    g.lineTo(8, -21);
    g.stroke();
  }

  function drawUnitRankVisuals(g, u, def, state) {
    var lv = u.level || 1;
    if (lv < 2) return;
    g.save();
    g.translate(u.x, u.y + 15);
    // Progressive ground sigil rings for levels 3..8
    if (lv >= 3) {
      g.strokeStyle = lv >= 8 ? '#d9b259' : (lv >= 5 ? def.rangeColour : 'rgba(205, 192, 162, 0.72)');
      g.lineWidth = lv >= 8 ? 2.4 : 1.6;
      g.beginPath();
      g.ellipse(0, 0, 19 + (lv - 3) * 1.4, 8 + (lv - 3) * 0.55, 0, 0, Math.PI * 2);
      g.stroke();
    }
    if (lv >= 6) {
      g.strokeStyle = lv >= 8 ? 'rgba(235, 206, 128, 0.7)' : 'rgba(214, 184, 122, 0.55)';
      g.lineWidth = 1.2;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.ellipse(0, 0, 26, 11, 0, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }
    // Ascended Level 8 matte crown halo above head
    if (lv >= 8) {
      g.strokeStyle = '#d9b259';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(0, -49, 10, 3.5, 0, 0, Math.PI * 2);
      g.stroke();
    }
    void state;
    g.restore();
  }

  function drawUnitLevelBadge(g, u) {
    var lv = u.level || 1;
    if (lv < 2) return;
    g.save();
    g.fillStyle = lv >= 8 ? '#6e4d1c' : 'rgba(34, 30, 26, 0.84)';
    g.strokeStyle = lv >= 8 ? '#e3bf6b' : (lv >= 5 ? '#b89452' : '#756b5e');
    g.lineWidth = 1.2;
    g.beginPath();
    g.roundRect(u.x - 14, u.y + 18, 28, 13, 4);
    g.fill();
    g.stroke();
    g.font = '700 9.5px "Trebuchet MS", sans-serif';
    g.fillStyle = lv >= 8 ? '#f7e7ba' : '#e8dcc2';
    g.textAlign = 'center';
    g.fillText(lv >= 8 ? 'MAX' : 'Lv ' + lv, u.x, u.y + 27.5);
    g.restore();
  }

  function drawEnchantedGarden(g, state) {
    var gd = RR.DATA.GARDEN;
    if (!gd) return;
    var pct = 1 - Math.max(0, Math.min(1, state.gardenTimer / gd.interval));
    g.save();
    g.strokeStyle = 'rgba(120, 179, 107, 0.55)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(gd.x, gd.y, 44, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2);
    g.stroke();
    g.font = '700 10px "Trebuchet MS", sans-serif';
    g.textAlign = 'center';
    g.fillStyle = 'rgba(28, 36, 26, 0.8)';
    g.fillRect(gd.x - 42, gd.y + 34, 84, 15);
    g.fillStyle = '#cce3be';
    g.fillText('Nectar Garden', gd.x, gd.y + 45);
    g.restore();
  }

  function drawGemGolem(g, t, opts) {
    opts = opts || {};
    var shift = Math.sin(t * 1.8) * 1.4;
    if (!opts.low) drawSmallGlint(g, 0, -14 + shift, 3.8, 0.35 + 0.25 * Math.sin(t * 2.8), '#d6f3ff');
    // Deep slate boulder body
    g.fillStyle = '#4f5866';
    g.beginPath();
    g.moveTo(-18, 16);
    g.lineTo(-22, -6 + shift);
    g.lineTo(-12, -22 + shift);
    g.lineTo(12, -22 + shift);
    g.lineTo(22, -6 + shift);
    g.lineTo(17, 16);
    g.closePath();
    g.fill();
    g.strokeStyle = '#2b323d';
    g.lineWidth = 2;
    g.stroke();
    // Embedded diamond crystal clusters (matte sapphire-teal)
    g.fillStyle = '#6fa6c7';
    g.beginPath();
    g.moveTo(0, -14 + shift);
    g.lineTo(7, -4 + shift);
    g.lineTo(0, 7 + shift);
    g.lineTo(-7, -4 + shift);
    g.closePath();
    g.fill();
    g.fillStyle = '#9bc6de';
    g.beginPath();
    g.moveTo(-13, -15 + shift);
    g.lineTo(-8, -24 + shift);
    g.lineTo(-4, -14 + shift);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(13, -14 + shift);
    g.lineTo(9, -23 + shift);
    g.lineTo(5, -13 + shift);
    g.closePath();
    g.fill();
  }

  function drawRuneLabel(g, x, y, text, colour) {
    g.save();
    g.font = '700 10px "Trebuchet MS", sans-serif';
    g.textAlign = 'center';
    var tw = g.measureText(text).width + 12;
    g.fillStyle = 'rgba(28, 24, 20, 0.84)';
    g.fillRect(x - tw * 0.5, y - 9, tw, 15);
    g.strokeStyle = colour;
    g.lineWidth = 1.2;
    g.strokeRect(x - tw * 0.5, y - 9, tw, 15);
    g.fillStyle = '#f2e5c9';
    g.fillText(text, x, y + 2);
    g.restore();
  }

  function drawRuneZonesAndStroke(g, state) {
    var isHigh = state.graphics === 'high';
    var pulse = isHigh ? 0.5 + 0.5 * Math.sin(state.elapsed * 4.2) : 0.5;
    // Inscribed ground runes showing their active area & effect
    if (state.activeRuneZones && state.activeRuneZones.length) {
      for (var i = 0; i < state.activeRuneZones.length; i++) {
        var z = state.activeRuneZones[i];
        var pct = z.maxLife > 0 ? Math.max(0, Math.min(1, z.life / z.maxLife)) : 0;
        var alpha = Math.min(1, z.life / Math.min(1.2, z.maxLife));
        g.save();
        g.globalAlpha = alpha * 0.88;
        if (z.type === 'ward') {
          // Inscribed golden Ward circle + inner shield cross + duration arc
          g.fillStyle = 'rgba(209, 178, 98, 0.14)';
          g.beginPath(); g.arc(z.x, z.y, z.radius, 0, Math.PI * 2); g.fill();
          g.strokeStyle = 'rgba(209, 178, 98, 0.45)';
          g.lineWidth = 1.6;
          g.beginPath(); g.arc(z.x, z.y, z.radius * 0.78, 0, Math.PI * 2); g.stroke();
          g.strokeStyle = z.colour;
          g.lineWidth = 3;
          g.beginPath(); g.arc(z.x, z.y, z.radius, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2); g.stroke();
          // Center heal cross
          g.strokeStyle = '#ebd38a';
          g.lineWidth = 2.6;
          g.beginPath();
          g.moveTo(z.x - 9, z.y); g.lineTo(z.x + 9, z.y);
          g.moveTo(z.x, z.y - 9); g.lineTo(z.x, z.y + 9);
          g.stroke();
          drawRuneLabel(g, z.x, z.y + 24, 'WARD · Heal & Slow', z.colour);
        } else if (z.type === 'lightning_rune') {
          // Inscribed storm-blue Zigzag rune on the ground
          g.fillStyle = 'rgba(139, 180, 212, 0.11)';
          g.beginPath(); g.arc(z.x, z.y, z.radius, 0, Math.PI * 2); g.fill();
          g.strokeStyle = z.colour;
          g.lineWidth = 2.4;
          g.setLineDash([7, 5]);
          g.beginPath(); g.arc(z.x, z.y, z.radius, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2); g.stroke();
          g.setLineDash([]);
          // Carved lightning bolt sigil
          g.strokeStyle = '#b5d7f0';
          g.lineWidth = 3.2;
          g.lineJoin = 'miter';
          g.beginPath();
          g.moveTo(z.x - 14, z.y - 16);
          g.lineTo(z.x + 6, z.y - 3);
          g.lineTo(z.x - 6, z.y + 3);
          g.lineTo(z.x + 14, z.y + 16);
          g.stroke();
          drawRuneLabel(g, z.x, z.y + 28, 'LIGHTNING · Zaps Foes', z.colour);
        } else if (z.type === 'fire_rune') {
          // Inscribed ember Triangle rune on the ground
          g.fillStyle = 'rgba(201, 98, 52, ' + (0.14 + pulse * 0.06).toFixed(2) + ')';
          g.beginPath(); g.arc(z.x, z.y, z.radius, 0, Math.PI * 2); g.fill();
          g.strokeStyle = z.colour;
          g.lineWidth = 2.6;
          g.beginPath(); g.arc(z.x, z.y, z.radius, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2); g.stroke();
          // Carved equilateral fire triangle
          var tr = 22;
          g.strokeStyle = '#e68c57';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(z.x, z.y - tr);
          g.lineTo(z.x + tr * 0.88, z.y + tr * 0.65);
          g.lineTo(z.x - tr * 0.88, z.y + tr * 0.65);
          g.closePath();
          g.stroke();
          drawRuneLabel(g, z.x, z.y + 28, 'FIRE · Burns Area', z.colour);
        } else if (z.type === 'frost_wall') {
          // Crystalline Frost Wall barrier + ice spikes along the drawn line
          g.strokeStyle = '#2f5061';
          g.lineWidth = 16;
          g.lineCap = 'round';
          g.beginPath(); g.moveTo(z.ax, z.ay); g.lineTo(z.bx, z.by); g.stroke();
          g.strokeStyle = '#9bc6d9';
          g.lineWidth = 8;
          g.stroke();
          // Faceted ice crystals along the wall
          var mx = (z.ax + z.bx) * 0.5;
          var my = (z.ay + z.by) * 0.5;
          g.fillStyle = '#cde6f0';
          for (var c = 0; c <= 4; c++) {
            var frac = c / 4;
            var cx = z.ax + (z.bx - z.ax) * frac;
            var cy = z.ay + (z.by - z.ay) * frac;
            g.beginPath();
            g.moveTo(cx, cy - 11);
            g.lineTo(cx + 5, cy);
            g.lineTo(cx, cy + 7);
            g.lineTo(cx - 5, cy);
            g.closePath();
            g.fill();
          }
          drawRuneLabel(g, mx, my + 24, 'FROST WALL · Chills', z.colour);
        }
        g.restore();
      }
    }
    // Live freehand parchment-gold rune ink
    if (state.runeStroke && state.runeStroke.length > 1) {
      g.save();
      g.strokeStyle = '#e8cf8a';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(state.runeStroke[0].x, state.runeStroke[0].y);
      for (var s = 1; s < state.runeStroke.length; s++) {
        g.lineTo(state.runeStroke[s].x, state.runeStroke[s].y);
      }
      g.stroke();
      g.restore();
    }
  }

  function drawGrimoireDrops(g, state) {
    if (!state.grimoireDrops || !state.grimoireDrops.length) return;
    for (var i = 0; i < state.grimoireDrops.length; i++) {
      var d = state.grimoireDrops[i];
      g.save();
      g.translate(d.x, d.y);
      g.rotate(Math.sin(d.life * 6) * 0.16);
      g.fillStyle = '#e8d8b5';
      g.strokeStyle = '#574636';
      g.lineWidth = 1.4;
      g.fillRect(-7, -9, 14, 18);
      g.strokeRect(-7, -9, 14, 18);
      g.strokeStyle = '#8f5c24';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-4, -3);
      g.lineTo(4, -3);
      g.moveTo(-4, 2);
      g.lineTo(3, 2);
      g.stroke();
      // Crimson wax seal & subtle High-mode glint
      g.fillStyle = '#9e3a32';
      g.beginPath(); g.arc(3.5, 5.5, 2.4, 0, Math.PI * 2); g.fill();
      if (state.graphics === 'high') {
        drawSmallGlint(g, -4, -6, 3.4, 0.35 + 0.25 * Math.sin(d.life * 5), '#faecc0');
      }
      g.restore();
    }
  }

  function drawRaidElements(g, state) {
    if (state.mode !== 'raid') return;
    var cfg = RR.DATA.RAID;

    // 1. Warlock Lair HP Bar & Hit Flash
    var ratio = state.raid.lairMaxHp > 0 ? state.raid.lairHp / state.raid.lairMaxHp : 0;
    g.save();
    if (state.raid.lairHurtFlash > 0) {
      g.fillStyle = 'rgba(209, 134, 72, ' + (state.raid.lairHurtFlash * 0.8).toFixed(2) + ')';
      g.beginPath();
      g.arc(cfg.lairX, cfg.lairY, 68, 0, Math.PI * 2);
      g.fill();
    }
    var lx = cfg.lairX - 58;
    var ly = cfg.lairY - 82;
    g.fillStyle = 'rgba(30, 22, 30, 0.88)';
    g.fillRect(lx - 2, ly - 16, 120, 30);
    g.strokeStyle = '#7a5473';
    g.lineWidth = 1.4;
    g.strokeRect(lx - 2, ly - 16, 120, 30);
    g.font = '700 10px "Trebuchet MS", sans-serif';
    g.fillStyle = '#f0dfb8';
    g.textAlign = 'center';
    g.fillText('WARLOCK LAIR ' + Math.ceil(state.raid.lairHp), cfg.lairX, ly - 5);
    g.fillStyle = '#38212b';
    g.fillRect(lx, ly, 116, 10);
    g.fillStyle = '#9e486d';
    g.fillRect(lx, ly, Math.max(0, 116 * ratio), 10);
    g.restore();

    // 2. Raid Chests & Supply Carts
    for (var l = 0; l < state.raid.lootNodes.length; l++) {
      var n = state.raid.lootNodes[l];
      if (n.hp <= 0) continue;
      g.save();
      g.translate(n.x, n.y);
      g.fillStyle = 'rgba(15, 14, 12, 0.38)';
      g.beginPath();
      g.ellipse(2, 10, n.kind === 'cart' ? 20 : 14, 7, 0, 0, Math.PI * 2);
      g.fill();
      if (n.kind === 'cart') {
        g.fillStyle = '#6e4d30';
        g.fillRect(-16, -9, 32, 16);
        g.strokeStyle = '#3b2817';
        g.lineWidth = 1.6;
        g.strokeRect(-16, -9, 32, 16);
        g.fillStyle = '#c99b42';
        g.beginPath();
        g.arc(-5, -10, 5, 0, Math.PI * 2);
        g.arc(5, -10, 5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#3b2c20';
        g.beginPath();
        g.arc(-11, 8, 5, 0, Math.PI * 2);
        g.arc(11, 8, 5, 0, Math.PI * 2);
        g.fill();
      } else {
        g.fillStyle = '#75502d';
        g.fillRect(-12, -8, 24, 15);
        g.strokeStyle = '#c49a52';
        g.lineWidth = 1.8;
        g.strokeRect(-12, -8, 24, 15);
        g.fillStyle = '#d9b259';
        g.fillRect(-2.5, -2, 5, 5);
      }
      // Loot HP bar
      var lPct = n.hp / n.maxHp;
      g.fillStyle = 'rgba(24, 20, 18, 0.82)';
      g.fillRect(-16, -22, 32, 5);
      g.fillStyle = '#d1a94b';
      g.fillRect(-15, -21, Math.max(0, 30 * lPct), 3);
      g.restore();
    }

    // 3. Marching Raiders
    for (var i = 0; i < state.raid.raiders.length; i++) {
      var r = state.raid.raiders[i];
      var def = RR.DATA.UNITS[r.key];
      if (!def) continue;
      if (state.showAllRanges) {
        drawRangeCircle(g, r.x, r.y, def.stats.range, def.rangeColour, false, false);
      }
      var flying = def.type === 'flying';
      var lxOff = r.facing * r.attackFlash * 4;
      if (state.graphics === 'high') {
        g.save();
        g.translate(r.x + lxOff, r.y);
        drawCharacter(g, r.key, r.facing, state.elapsed * 1.4 + r.animSeed, flying);
        g.restore();
      } else {
        var spr = getCachedStaticSprite(r.key, flying);
        g.save();
        g.translate(r.x + lxOff, r.y);
        g.scale(r.facing, 1);
        g.drawImage(spr, -48, -52);
        g.restore();
      }
      var hpPct = r.maxHp > 0 ? r.hp / r.maxHp : 0;
      g.save();
      g.fillStyle = 'rgba(24, 20, 18, 0.8)';
      g.fillRect(r.x - 16, r.y - 36, 32, 5);
      g.fillStyle = '#6ca862';
      g.fillRect(r.x - 15, r.y - 35, Math.max(0, 30 * hpPct), 3);
      g.restore();
    }
  }

  function drawEnchantress(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var dance = isPortrait ? 0 : Math.sin(t * 1.8) * 2.2;
    g.save();
    g.translate(dance, 0);
    // Flowing chestnut hair behind shoulders
    g.fillStyle = '#57332e'; g.beginPath(); g.ellipse(0, -10, 8, 8.5, 0, 0, Math.PI * 2); g.fill();
    // Layered rose-burgundy gown with 3/4 shading & sash
    g.fillStyle = '#9c5470';
    g.beginPath(); g.moveTo(-11.5, 15.5); g.quadraticCurveTo(-12, -2, -6.5, -11); g.lineTo(6.5, -11); g.quadraticCurveTo(12, -2, 11.5, 15.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(42, 15, 28, 0.34)';
    g.beginPath(); g.moveTo(1.5, -11); g.lineTo(6.5, -11); g.quadraticCurveTo(12, -2, 11.5, 15.5); g.lineTo(2, 15.5); g.closePath(); g.fill();
    g.strokeStyle = '#472030'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#e6a3bc'; g.fillRect(-6, -1, 12, 2.2);
    if (lv >= 3) { g.strokeStyle = '#f2bfd2'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-10, 13.5); g.lineTo(10, 13.5); g.stroke(); }
    // Face, eyes & silver hairpin
    g.fillStyle = '#e0bda2'; g.beginPath(); g.arc(0, -14, 5.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.5, -14.8, 1.3, 1.3); g.fillRect(1.8, -14.8, 1.3, 1.3);
    g.fillStyle = '#f0d8e2'; g.beginPath(); g.arc(-4.5, -17.5, 2.1, 0, Math.PI * 2); g.fill();
    // Hands & glowing charm rose
    g.fillStyle = '#e0bda2'; g.beginPath(); g.arc(-8.5, -2.5, 2, 0, Math.PI * 2); g.arc(9, -3.5, 2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e894b4'; g.beginPath(); g.arc(12 + atk * 3, -9.5 + dance, 3.8, 0, Math.PI * 2); g.fill();
    if (!isLow && !isPortrait) {
      for (var pt = 0; pt < 3; pt++) {
        var pa = t * 1.5 + pt * 2.1;
        g.fillStyle = 'rgba(235, 162, 190, 0.72)';
        g.beginPath(); g.ellipse(Math.cos(pa) * 14, -4 + Math.sin(pa) * 6, 2.8, 1.4, pa, 0, Math.PI * 2); g.fill();
      }
      drawSmallGlint(g, 12 + atk * 3, -9.5 + dance, 3.2, 0.4 + atk * 0.5, '#ffd9e8');
    }
    g.restore();
  }

  function drawRunesmith(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var strike = isPortrait ? 0 : Math.sin(t * 3.8) * 3.2;
    g.save();
    if (!isLow && !isPortrait) {
      g.strokeStyle = 'rgba(78, 155, 161, 0.42)'; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(0, 14, 16, 5.5, 0, 0, Math.PI * 2); g.stroke();
    }
    // Iron-shod boots
    g.fillStyle = '#2e3238';
    g.beginPath(); g.ellipse(-5, 16, 3.8, 2.2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4.5, 16, 3.8, 2.2, 0, 0, Math.PI * 2); g.fill();
    // Forged steel tunic, pauldrons & shaded leather smith apron
    g.fillStyle = '#505a66'; g.beginPath(); g.roundRect(-12, -9.5, 24, 24.5, 4); g.fill();
    g.fillStyle = 'rgba(20, 24, 30, 0.32)'; g.fillRect(2, -9.5, 10, 24.5);
    g.strokeStyle = '#272c33'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#704e32'; g.fillRect(-8, -6.5, 16, 18.5);
    g.strokeStyle = '#382516'; g.lineWidth = 1.2; g.strokeRect(-8, -6.5, 16, 18.5);
    // Steel shoulder guards
    g.fillStyle = lv >= 5 ? '#6ec5cc' : '#6b7480';
    g.beginPath(); g.ellipse(-11.5, -7, 4.5, 3.2, -0.3, 0, Math.PI * 2); g.ellipse(11.5, -7, 4.5, 3.2, 0.3, 0, Math.PI * 2); g.fill();
    // Youthful face, spiky auburn hair & brass forge-goggles pushed up on forehead
    g.fillStyle = '#e6c2a2'; g.beginPath(); g.arc(0, -13.5, 5.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.6, -14.5, 1.5, 1.7); g.fillRect(1.7, -14.5, 1.5, 1.7);
    g.fillStyle = '#9c4e28';
    g.beginPath(); g.moveTo(-6, -16); g.lineTo(-5, -22.5); g.lineTo(-1.5, -19.5); g.lineTo(0.5, -23.5); g.lineTo(3, -19.5); g.lineTo(6, -22); g.lineTo(6, -16); g.closePath(); g.fill();
    g.fillStyle = '#c49945'; g.fillRect(-5.2, -18.8, 4.4, 2.8); g.fillRect(0.8, -18.8, 4.4, 2.8);
    g.fillStyle = '#75cfd6'; g.fillRect(-4.3, -18.2, 2.6, 1.5); g.fillRect(1.7, -18.2, 2.6, 1.5);
    // Miniature anvil at feet
    if (!isPortrait) { g.fillStyle = '#363a40'; g.fillRect(8, 10, 10, 5); g.fillRect(6, 8, 14, 3); }
    // Hand & runic hammer striking anvil
    g.strokeStyle = '#5c3e26'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(10, 10); g.lineTo(14 + atk * 4, -12 + strike); g.stroke();
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(11.5, -1, 2.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = lv >= 5 ? '#75cfd6' : '#4e9ba1';
    g.fillRect(9 + atk * 4, -16 + strike, 11, 7);
    g.strokeStyle = '#224a4d'; g.lineWidth = 1.2; g.strokeRect(9 + atk * 4, -16 + strike, 11, 7);
    if (!isLow && !isPortrait && strike > 2.2) drawSmallGlint(g, 13, 7, 3.6, 0.7, '#b8f4fa');
    g.restore();
  }

  function drawSeer(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var bob = isPortrait ? 0 : Math.sin(t * 2.4) * 2.0;
    g.save();
    if (!isLow && !isPortrait) {
      g.strokeStyle = 'rgba(232, 226, 214, 0.45)'; g.lineWidth = 1.4;
      g.beginPath(); g.arc(0, -14, 11.5, 0, Math.PI * 2); g.stroke();
    }
    // Moon-white layered vestments with shaded right side & gold trim
    g.fillStyle = '#cfc8ba';
    g.beginPath(); g.moveTo(-12, 15.5); g.quadraticCurveTo(-12.5, -1, -7, -11); g.lineTo(7, -11); g.quadraticCurveTo(12.5, -1, 12, 15.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(56, 52, 46, 0.25)';
    g.beginPath(); g.moveTo(1.5, -11); g.lineTo(7, -11); g.quadraticCurveTo(12.5, -1, 12, 15.5); g.lineTo(2, 15.5); g.closePath(); g.fill();
    g.strokeStyle = '#6b6459'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#d4ab53'; g.fillRect(-1.8, -9, 3.6, 24);
    // Silver-white bob hair, youthful face & golden third-eye circlet
    g.fillStyle = '#e6e1d6'; g.beginPath(); g.ellipse(0, -13, 7.6, 7.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8c6a8'; g.beginPath(); g.arc(0, -14, 5.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.5, -14.8, 1.3, 1.5); g.fillRect(1.7, -14.8, 1.3, 1.5);
    g.strokeStyle = '#d9b459'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-5.5, -16.8); g.lineTo(5.5, -16.8); g.stroke();
    g.fillStyle = '#7cb8cf'; g.beginPath(); g.arc(0, -17, 1.6, 0, Math.PI * 2); g.fill();
    // Hands & levitating crystal orb
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(8.5, -5, 2.1, 0, Math.PI * 2); g.fill();
    var ox = 12.8 + atk * 3, oy = -11 + bob;
    g.fillStyle = '#f0ece1'; g.beginPath(); g.arc(ox, oy, lv >= 5 ? 5.2 : 4.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8a8478'; g.lineWidth = 1.1; g.stroke();
    g.fillStyle = '#3b5570'; g.beginPath(); g.arc(ox, oy, 2.1, 0, Math.PI * 2); g.fill();
    if (!isLow && !isPortrait) drawSmallGlint(g, ox - 1.5, oy - 1.5, 3.6, 0.45 + atk * 0.5, '#ffffff');
    g.restore();
  }

  function drawExorcist(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var swing = isPortrait ? 0 : Math.sin(t * 3.6) * 3.2;
    g.save();
    if (!isLow && !isPortrait) {
      g.strokeStyle = 'rgba(219, 208, 128, 0.42)'; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(0, 14, 16, 5.5, 0, 0, Math.PI * 2); g.stroke();
    }
    // Boots
    g.fillStyle = '#29251f';
    g.beginPath(); g.ellipse(-4, 16, 3.4, 2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4, 16, 3.4, 2, 0, 0, Math.PI * 2); g.fill();
    // Dark cassock with shaded right side & pale-gold stole
    g.fillStyle = '#4a4439';
    g.beginPath(); g.moveTo(-11, 15.5); g.quadraticCurveTo(-12, -2, -7, -11); g.lineTo(7, -11); g.quadraticCurveTo(12, -2, 11, 15.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(18, 16, 12, 0.36)';
    g.beginPath(); g.moveTo(1.5, -11); g.lineTo(7, -11); g.quadraticCurveTo(12, -2, 11, 15.5); g.lineTo(2, 15.5); g.closePath(); g.fill();
    g.strokeStyle = '#24201a'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = lv >= 5 ? '#f0e599' : '#d9ce84'; g.fillRect(-2, -9.5, 4, 24.5);
    g.fillStyle = '#332d24'; g.fillRect(-8.5, 0.5, 17, 2.6);
    // Youthful face & wide-brimmed pale-gold hunter hat
    g.fillStyle = '#e6c2a2'; g.beginPath(); g.arc(0, -14, 5.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.5, -14.8, 1.3, 1.5); g.fillRect(1.7, -14.8, 1.3, 1.5);
    g.fillStyle = '#3b352c'; g.beginPath(); g.ellipse(0, -17.2, 11.2, 2.8, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(-5.5, -23, 11, 5.8);
    g.fillStyle = '#e6db8c'; g.fillRect(-5.5, -18.4, 11, 1.6);
    // Hand & swinging brass censer on chain
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(9, -5.5, 2.1, 0, Math.PI * 2); g.fill();
    var cx = 12 + swing + atk * 3;
    g.strokeStyle = '#a89d60'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(9, -5.5); g.lineTo(cx, 1.5); g.stroke();
    g.fillStyle = '#e0d584'; g.beginPath(); g.arc(cx, 2.5, 3.8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#6b6332'; g.lineWidth = 1.1; g.stroke();
    if (!isLow && !isPortrait) drawSmallGlint(g, cx, -0.5, 3.2, 0.35 + atk * 0.5, '#fff6bf');
    g.restore();
  }

  function drawSummoner(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var bob = isPortrait ? 0 : Math.sin(t * 2.8) * 1.8;
    g.save();
    // Boots
    g.fillStyle = '#2a2036';
    g.beginPath(); g.ellipse(-4, 16, 3.4, 2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(4, 16, 3.4, 2, 0, 0, Math.PI * 2); g.fill();
    // Layered twilight-violet robe with shaded right half & rune trim
    g.fillStyle = '#574173';
    g.beginPath(); g.moveTo(-11.5, 15.5); g.quadraticCurveTo(-12.5, -2, -7, -11.5); g.lineTo(7, -11.5); g.quadraticCurveTo(12.5, -2, 11.5, 15.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(20, 12, 32, 0.36)';
    g.beginPath(); g.moveTo(1.5, -11.5); g.lineTo(7, -11.5); g.quadraticCurveTo(12.5, -2, 11.5, 15.5); g.lineTo(2, 15.5); g.closePath(); g.fill();
    g.strokeStyle = '#271b36'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#3b2a52'; g.fillRect(-8.5, 0.5, 17, 2.6);
    if (lv >= 3) { g.strokeStyle = '#b598e0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-10, 13.5); g.lineTo(10, 13.5); g.stroke(); }
    // Fur-trimmed shoulder collar
    g.fillStyle = '#d4cedb'; g.beginPath(); g.ellipse(0, -9.2, 8.8, 2.8, 0, 0, Math.PI * 2); g.fill();
    // Youthful face, dark hair & carved white-wolf mask resting on side of head
    g.fillStyle = '#e6c2a2'; g.beginPath(); g.arc(0, -14.5, 5.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.5, -15.3, 1.4, 1.6); g.fillRect(1.7, -15.3, 1.4, 1.6);
    g.fillStyle = '#2a2038'; g.beginPath(); g.arc(0, -16.2, 6.4, Math.PI * 0.9, Math.PI * 2.1); g.fill();
    // Carved white-wolf mask worn tilted on left temple
    g.fillStyle = '#ede8f2';
    g.beginPath(); g.moveTo(-8, -19.5); g.lineTo(-6.5, -24.5); g.lineTo(-3.5, -20.5); g.lineTo(-1, -24); g.lineTo(-1.5, -17.5); g.lineTo(-6.5, -16.5); g.closePath(); g.fill();
    g.fillStyle = '#7c56b3'; g.fillRect(-6, -19.5, 1.6, 1.2);
    // Hand, carved spirit staff & orbiting violet wisps
    g.strokeStyle = '#4a3728'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(10.5, 15.5); g.lineTo(13 + atk * 3, -10 + bob); g.stroke();
    g.fillStyle = '#dbb696'; g.beginPath(); g.arc(10.5, -2, 2.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9e7fd1'; g.beginPath(); g.arc(13 + atk * 3, -11.5 + bob, 4.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8d9ff'; g.beginPath(); g.arc(12 + atk * 3, -12.5 + bob, 1.5, 0, Math.PI * 2); g.fill();
    if (!isLow && !isPortrait) {
      for (var w = 0; w < 2; w++) {
        var wa = t * 2.2 + w * Math.PI;
        g.fillStyle = 'rgba(176, 148, 224, 0.72)';
        g.beginPath(); g.arc(Math.cos(wa) * 15, -6 + Math.sin(wa) * 5, 2.4, 0, Math.PI * 2); g.fill();
      }
      drawSmallGlint(g, 13 + atk * 3, -11.5 + bob, 3.6, 0.4 + atk * 0.5, '#e6d6ff');
    }
    g.restore();
  }

  function drawSpecialistsExtras(g, state) {
    // Runic Traps
    if (state.runicTraps && state.runicTraps.length) {
      for (var i = 0; i < state.runicTraps.length; i++) {
        var tr = state.runicTraps[i];
        g.save();
        g.fillStyle = 'rgba(78, 155, 161, 0.28)';
        g.strokeStyle = '#4e9ba1';
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(tr.x, tr.y, 13, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
      }
    }
    // Spirit Wolves
    if (state.spiritWolves && state.spiritWolves.length) {
      for (var w = 0; w < state.spiritWolves.length; w++) {
        var wf = state.spiritWolves[w];
        g.save();
        g.translate(wf.x, wf.y);
        g.scale(wf.facing, 1);
        g.fillStyle = 'rgba(138, 108, 186, 0.86)';
        g.beginPath();
        g.ellipse(0, 0, 12, 6.5, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(10, -4, 5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#e6d9ff';
        g.fillRect(11, -6, 2, 2);
        g.restore();
      }
    }
  }

  function drawHag(g, t, opts) {
    opts = opts || {};
    var bub = Math.sin(t * 4) * 1.6;
    g.fillStyle = '#3e472c';
    g.beginPath(); g.moveTo(-12, 16); g.quadraticCurveTo(-13, -4, -5, -11); g.lineTo(7, -11); g.lineTo(12, 16); g.closePath(); g.fill();
    g.fillStyle = '#7c8a62'; g.beginPath(); g.arc(1, -13, 5.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#333829'; g.beginPath(); g.arc(12, 3, 5.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#86a348'; g.beginPath(); g.arc(12, 1 + bub * 0.4, 4, 0, Math.PI * 2); g.fill();
    if (!opts.low) {
      var v = (t * 1.4) % 1;
      g.fillStyle = 'rgba(142, 179, 76, ' + (0.55 * (1 - v)).toFixed(2) + ')';
      g.beginPath(); g.arc(12, -3 - v * 9, 2.2 + v * 2, 0, Math.PI * 2); g.fill();
    }
  }

  function drawHexer(g, t, opts) {
    opts = opts || {};
    var rot = Math.sin(t * 3.2) * 2;
    g.fillStyle = '#52352e';
    g.beginPath(); g.moveTo(-11, 16); g.lineTo(-8, -11); g.lineTo(8, -11); g.lineTo(11, 16); g.closePath(); g.fill();
    g.fillStyle = '#cfc0ab'; g.beginPath(); g.arc(0, -14, 5.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2b1e1a'; g.fillRect(-2.5, -15, 2, 1.8); g.fillRect(1.5, -15, 2, 1.8);
    g.strokeStyle = '#a86a5e'; g.lineWidth = 2;
    g.beginPath(); g.arc(13, -8 + rot, 5, 0, Math.PI * 2); g.stroke();
    if (!opts.low) drawSmallGlint(g, 13, -8 + rot, 3.2, 0.4, '#f0b7a8');
  }

  function drawIllusionist(g, t, opts) {
    opts = opts || {};
    var shim = Math.sin(t * 4.5) * 3;
    g.fillStyle = '#3e4e6e';
    g.beginPath(); g.moveTo(-11, 16); g.lineTo(-7, -11); g.lineTo(7, -11); g.lineTo(11, 16); g.closePath(); g.fill();
    g.fillStyle = '#d4c2b2'; g.beginPath(); g.arc(0, -14, 5.5, 0, Math.PI * 2); g.fill();
    if (!opts.low) {
      g.strokeStyle = 'rgba(143, 166, 204, 0.55)'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, -4, 14 + shim * 0.4, 0, Math.PI * 2); g.stroke();
    }
  }

  function drawElderDragon(g, t, opts) {
    opts = opts || {};
    var wing = Math.sin(t * 3.8) * 14;
    if (!opts.low) drawSmallGlint(g, 29, -10, 4.5, 0.4 + 0.2 * Math.sin(t * 4), '#ffd085');
    // Massive back wing
    g.fillStyle = '#4d2222';
    g.beginPath();
    g.moveTo(-4, -8); g.lineTo(-34, -34 + wing * 0.7); g.lineTo(-42, -6 + wing); g.lineTo(-14, 6); g.closePath(); g.fill();
    // Spiked tail
    g.strokeStyle = '#692924'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-14, 6); g.quadraticCurveTo(-34, 18, -46, 6); g.stroke();
    // Charcoal-crimson scaled torso & ember belly
    g.fillStyle = '#732824';
    g.beginPath(); g.ellipse(0, 2, 23, 13, -0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#b56938';
    g.beginPath(); g.ellipse(3, 8, 15, 6, -0.1, 0, Math.PI * 2); g.fill();
    // Horned head
    g.fillStyle = '#732824';
    g.beginPath(); g.moveTo(14, -4); g.lineTo(34, -15); g.lineTo(38, -7); g.lineTo(20, 6); g.closePath(); g.fill();
    g.strokeStyle = '#d9ccb4'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(22, -13); g.lineTo(13, -25); g.stroke();
    g.fillStyle = '#f0b354';
    g.beginPath(); g.arc(29, -10, 2.4, 0, Math.PI * 2); g.fill();
    // Front wing
    g.fillStyle = '#8c3128';
    g.beginPath();
    g.moveTo(-2, -6); g.lineTo(-24, -40 - wing); g.lineTo(8, -28 - wing * 0.8); g.lineTo(12, -2); g.closePath(); g.fill();
    g.strokeStyle = '#3d1512'; g.lineWidth = 1.8; g.stroke();
  }

  function drawDeathEffects(g, state) {
    if (!state.deathEffects || !state.deathEffects.length) return;
    for (var i = 0; i < state.deathEffects.length; i++) {
      var d = state.deathEffects[i];
      var t = 1 - d.life / d.maxLife;
      g.save();
      g.globalAlpha = Math.max(0, (1 - t) * 0.78);
      g.translate(d.x, d.y + t * 8);
      g.rotate(d.facing * t * 0.85);
      var sc = 1 - t * 0.35;
      g.scale(sc, sc);
      var spr = getCachedStaticSprite(d.key, d.flying);
      g.scale(d.facing, 1);
      g.drawImage(spr, -48, -52);
      g.restore();
      // Custom Goblin death: matte road-dust puff + spinning dropped iron dagger
      g.save();
      g.globalAlpha = Math.max(0, (1 - t) * 0.38);
      if (d.key === 'goblin') {
        g.fillStyle = '#9e8c6e';
        g.beginPath(); g.arc(d.x - t * 10, d.y + 8 - t * 5, 6 + t * 7, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(d.x + t * 8, d.y + 10 - t * 3, 5 + t * 6, 0, Math.PI * 2); g.fill();
        g.globalAlpha = Math.max(0, (1 - t) * 0.85);
        g.translate(d.x + d.facing * (10 + t * 14), d.y + 12 - Math.sin(t * Math.PI) * 10);
        g.rotate(t * 5.2);
        g.fillStyle = '#8b9296';
        g.beginPath(); g.moveTo(-6, 0); g.lineTo(7, -2); g.lineTo(4, 2.5); g.closePath(); g.fill();
      } else if (d.key === 'skeleton' || d.key === 'necromancer') {
        // Scattering bone shards
        g.strokeStyle = '#dcd4c0'; g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(d.x - t * 16, d.y + 6); g.lineTo(d.x - t * 16 + 7, d.y + 2);
        g.moveTo(d.x + t * 14, d.y + 9); g.lineTo(d.x + t * 14 - 6, d.y + 13);
        g.stroke();
      } else if (d.key === 'golem' || d.key === 'gem_golem' || d.key === 'gargoyle') {
        // Crumbling stone / crystal rubble
        g.fillStyle = d.key === 'gem_golem' ? '#7cb3d4' : '#6b7078';
        g.fillRect(d.x - 10 - t * 12, d.y + 6 + t * 5, 6, 5);
        g.fillRect(d.x + 6 + t * 11, d.y + 4 + t * 6, 7, 5);
      } else if (d.key === 'wraith' || d.key === 'illusionist' || d.key === 'void_sovereign') {
        // Dissolving spectral / abyssal wisps
        g.strokeStyle = d.key === 'void_sovereign' ? '#9b6ec9' : '#8cb8c7';
        g.lineWidth = 2;
        g.beginPath(); g.arc(d.x, d.y - t * 10, 12 + t * 16, 0, Math.PI * 2); g.stroke();
      } else if (d.key === 'elder_dragon' || d.key === 'cinder_wyvern' || d.key === 'harpy' || d.key === 'bat_swarm') {
        // Scattering embers / dark feathers
        g.fillStyle = (d.key === 'elder_dragon' || d.key === 'cinder_wyvern') ? '#db783b' : '#5e4954';
        g.beginPath();
        g.arc(d.x - t * 18, d.y - t * 12, 3.2, 0, Math.PI * 2);
        g.arc(d.x + t * 16, d.y - t * 8, 2.8, 0, Math.PI * 2);
        g.fill();
      } else if (d.key === 'blood_reaver' || d.key === 'dread_seraph') {
        g.fillStyle = '#b8353d';
        g.beginPath(); g.arc(d.x - t * 15, d.y + 4 - t * 8, 3.4, 0, Math.PI * 2); g.arc(d.x + t * 14, d.y + 8 - t * 6, 3, 0, Math.PI * 2); g.fill();
      } else if (d.key === 'plague_colossus') {
        g.fillStyle = 'rgba(116, 179, 64, 0.55)';
        g.beginPath(); g.arc(d.x, d.y + 4 - t * 10, 9 + t * 14, 0, Math.PI * 2); g.fill();
      } else if (d.key === 'abyssal_behemoth' || d.key === 'eclipse_overlord') {
        g.strokeStyle = d.key === 'eclipse_overlord' ? '#e89c3c' : '#a34368'; g.lineWidth = 2.4;
        g.beginPath(); g.arc(d.x, d.y, 14 + t * 24, 0, Math.PI * 2); g.stroke();
      } else {
        g.strokeStyle = (d.key === 'warlock' || d.key === 'hag' || d.key === 'hexer') ? '#7d5478' : '#c9bda5';
        g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(d.x, d.y + 12, 10 + t * 18, 5 + t * 8, 0, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    }
  }

  function drawTutorialBeacon(g, state) {
    if (!state.tutorial || !state.tutorial.active) return;
    var steps = RR.DATA.TUTORIAL_STEPS || [];
    var step = steps[state.tutorial.step];
    if (!step || !step.worldTarget) return;
    var tx = step.worldTarget.x;
    var ty = step.worldTarget.y;
    var isHigh = state.graphics === 'high';
    var pulse = isHigh ? (state.elapsed * 1.6) % 1 : 0.45;
    var bob = isHigh ? Math.sin(state.elapsed * 5.2) * 7 : 0;

    g.save();
    // Expanding golden beacon ring
    g.strokeStyle = '#ebd07c';
    g.globalAlpha = 0.85 * (1 - pulse * 0.65);
    g.lineWidth = 3;
    g.beginPath();
    g.arc(tx, ty, 20 + pulse * 26, 0, Math.PI * 2);
    g.stroke();

    // Crisp inner target ring
    g.globalAlpha = 0.95;
    g.strokeStyle = '#d9b259';
    g.lineWidth = 2.4;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.arc(tx, ty, 22, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);

    // Bouncing downward arrow above target
    var ay = ty - 34 + bob;
    g.fillStyle = '#ebd07c';
    g.strokeStyle = '#2b241c';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(tx, ay + 12);
    g.lineTo(tx - 11, ay - 2);
    g.lineTo(tx - 4, ay - 2);
    g.lineTo(tx - 4, ay - 14);
    g.lineTo(tx + 4, ay - 14);
    g.lineTo(tx + 4, ay - 2);
    g.lineTo(tx + 11, ay - 2);
    g.closePath();
    g.fill();
    g.stroke();

    if (step.worldTarget.label) {
      drawRuneLabel(g, tx, ay - 22, step.worldTarget.label, '#d9b259');
    }
    g.restore();
  }

  function drawScenicRocksAndBushes(g, P) {
    // Hedgerow bushes & mossy boulders placed cleanly away from the roads
    var bushes = [
      { x: 430, y: 245, r: 22 }, { x: 590, y: 215, r: 24 }, { x: 875, y: 215, r: 20 },
      { x: 385, y: 745, r: 24 }, { x: 645, y: 715, r: 22 }, { x: 895, y: 695, r: 24 }
    ];
    for (var b = 0; b < bushes.length; b++) {
      var bs = bushes[b];
      g.fillStyle = 'rgba(18, 24, 18, 0.3)';
      g.beginPath(); g.ellipse(bs.x + 4, bs.y + 7, bs.r, bs.r * 0.65, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2b452e';
      g.beginPath(); g.arc(bs.x, bs.y, bs.r * 0.85, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3b5c3c';
      g.beginPath(); g.arc(bs.x - 6, bs.y - 4, bs.r * 0.58, 0, Math.PI * 2); g.arc(bs.x + 7, bs.y - 2, bs.r * 0.52, 0, Math.PI * 2); g.fill();
    }
    var rocks = [
      { x: 690, y: 205, rx: 18, ry: 12 }, { x: 1090, y: 265, rx: 22, ry: 14 },
      { x: 990, y: 710, rx: 24, ry: 15 }, { x: 1185, y: 690, rx: 20, ry: 13 }
    ];
    for (var r = 0; r < rocks.length; r++) {
      var rk = rocks[r];
      g.fillStyle = 'rgba(18, 20, 18, 0.32)';
      g.beginPath(); g.ellipse(rk.x + 4, rk.y + 5, rk.rx, rk.ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.stoneMid;
      g.beginPath(); g.ellipse(rk.x, rk.y, rk.rx, rk.ry, -0.15, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.stoneLight;
      g.beginPath(); g.ellipse(rk.x - 4, rk.y - 3, rk.rx * 0.55, rk.ry * 0.5, -0.15, 0, Math.PI * 2); g.fill();
    }
  }

  var portraitCache = {};
  function renderUnitPortraitDataUrl(key) {
    if (portraitCache[key]) return portraitCache[key];
    var def = RR.DATA.UNITS[key];
    var isFlying = def && def.type === 'flying';
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var g = c.getContext('2d');
    g.translate(32, isFlying ? 38 : 36);
    g.scale(0.85, 0.85);
    drawCharacter(g, key, 1, 0, isFlying, { isPortrait: true, level: 1 });
    var url = c.toDataURL('image/png');
    portraitCache[key] = url;
    return url;
  }

  function drawLoreDetails(g, key, t) {
    // Hero signatures are now rendered directly inside each hero draw function
    void g; void key; void t;
  }

  function drawBlightStalker(g, t, opts) {
    opts = opts || {};
    var stride = Math.sin(t * 7) * 3;
    g.fillStyle = '#2d3b26';
    g.beginPath(); g.moveTo(-13, 14); g.lineTo(-5, -10); g.lineTo(10, -8); g.lineTo(13, 14); g.closePath(); g.fill();
    g.fillStyle = '#587338';
    g.beginPath(); g.arc(4, -12, 5.5, 0, Math.PI * 2); g.fill();
    // Twin venom daggers
    g.strokeStyle = '#9ed45b'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(9, 2 + stride); g.lineTo(18, -4 + stride); g.stroke();
  }

  function drawCinderWyvern(g, t, opts) {
    opts = opts || {};
    var wing = Math.sin(t * 5) * 10;
    g.fillStyle = '#5e2b1d';
    g.beginPath(); g.moveTo(-2, -4); g.lineTo(-24, -26 - wing); g.lineTo(4, -18 - wing * 0.6); g.lineTo(10, 0); g.closePath(); g.fill();
    g.fillStyle = '#8f3e24';
    g.beginPath(); g.ellipse(0, 2, 16, 9, -0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e09a48';
    g.beginPath(); g.arc(17, -4, 4.5, 0, Math.PI * 2); g.fill();
  }

  function drawDreadKnight(g, t, opts) {
    opts = opts || {};
    var march = Math.sin(t * 4) * 1.5;
    // Heavy obsidian-plate torso & horned helm
    g.fillStyle = '#343942';
    g.fillRect(-12, -10 + march, 24, 24);
    g.strokeStyle = '#6b7485'; g.lineWidth = 1.6;
    g.strokeRect(-12, -10 + march, 24, 24);
    g.fillStyle = '#242830';
    g.beginPath(); g.arc(0, -15 + march, 6.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d45a3d';
    g.fillRect(1, -16 + march, 4, 2);
    // Tower shield
    g.fillStyle = '#474e5c';
    g.fillRect(9, -8 + march, 7, 19);
  }

  function drawVoidSovereign(g, t, opts) {
    opts = opts || {};
    var bob = Math.sin(t * 3) * 3;
    if (!opts.low) {
      g.strokeStyle = '#9666c7'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(0, -4 + bob, 24, 0, Math.PI * 2); g.stroke();
      drawSmallGlint(g, 0, -33 + bob, 4.5, 0.55, '#e6cfff');
    }
    g.fillStyle = '#281b38';
    g.beginPath(); g.moveTo(-18, 20); g.lineTo(-10, -18 + bob); g.lineTo(10, -18 + bob); g.lineTo(18, 20); g.closePath(); g.fill();
    // Crown of obsidian horns
    g.fillStyle = '#c49ee8';
    g.beginPath(); g.moveTo(-8, -20 + bob); g.lineTo(-12, -31 + bob); g.lineTo(-3, -22 + bob); g.lineTo(0, -33 + bob); g.lineTo(3, -22 + bob); g.lineTo(12, -31 + bob); g.lineTo(8, -20 + bob); g.closePath(); g.fill();
  }

  function drawBloodReaver(g, t, opts) {
    opts = opts || {};
    var stride = Math.sin(t * 7.2) * 3.4;
    g.save();
    // Jagged crimson-black cloak
    g.fillStyle = '#241418';
    g.beginPath(); g.moveTo(-13, 15); g.lineTo(-8, -11); g.lineTo(8, -11); g.lineTo(13, 15); g.lineTo(5, 11); g.lineTo(0, 16); g.lineTo(-6, 11); g.closePath(); g.fill();
    g.fillStyle = '#7a2029';
    g.beginPath(); g.moveTo(-8, -10); g.lineTo(8, -10); g.lineTo(6, 7); g.lineTo(-6, 7); g.closePath(); g.fill();
    // Horned iron mask & glowing red visor
    g.fillStyle = '#2e292e'; g.beginPath(); g.arc(0, -14, 5.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#eb4d4d'; g.fillRect(-1, -15, 4.5, 2);
    g.strokeStyle = '#8a2a33'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-4, -18); g.lineTo(-9, -24); g.moveTo(4, -18); g.lineTo(9, -24); g.stroke();
    // Twin curved crimson-edged scythes
    g.strokeStyle = '#c93a46'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(8, 2 + stride); g.quadraticCurveTo(19, -5 + stride, 15, -14 + stride); g.stroke();
    g.beginPath(); g.moveTo(-9, 4 - stride); g.quadraticCurveTo(-18, -3 - stride, -14, -11 - stride); g.stroke();
    if (!opts.low) drawSmallGlint(g, 16, -10 + stride, 3.2, 0.45, '#ff99a2');
    g.restore();
  }

  function drawPlagueColossus(g, t, opts) {
    opts = opts || {};
    var lumber = Math.sin(t * 2.4) * 1.8;
    g.save();
    // Hulking corroded-iron & blight torso
    g.fillStyle = '#343d2c';
    g.beginPath(); g.ellipse(0, 1 + lumber * 0.4, 18, 16, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1d2418'; g.lineWidth = 2; g.stroke();
    // Glowing toxic plague vats on shoulders
    g.fillStyle = '#6fa83b';
    g.beginPath(); g.arc(-13, -10 + lumber * 0.4, 5.2, 0, Math.PI * 2); g.arc(13, -10 + lumber * 0.4, 5.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2c3820'; g.lineWidth = 1.4; g.stroke();
    // Iron-caged helm with toxic slit
    g.fillStyle = '#3e423d'; g.beginPath(); g.arc(1, -14 + lumber * 0.5, 7.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#a8e65c'; g.fillRect(-2, -15 + lumber * 0.5, 6, 2.2);
    // Heavy plague flail
    g.strokeStyle = '#4d473d'; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(15, 4); g.lineTo(22, 13 + lumber); g.stroke();
    g.fillStyle = '#84bf45'; g.beginPath(); g.arc(22, 14 + lumber, 5, 0, Math.PI * 2); g.fill();
    if (!opts.low) {
      var vp = (t * 1.3) % 1;
      g.fillStyle = 'rgba(138, 204, 72, ' + (0.55 * (1 - vp)).toFixed(2) + ')';
      g.beginPath(); g.arc(-13, -15 - vp * 10, 2.6 + vp * 2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  function drawShadowDrake(g, t, opts) {
    opts = opts || {};
    var wing = Math.sin(t * 5.6) * 12;
    g.save();
    // Back wing & barbed tail
    g.fillStyle = '#2d1f3d';
    g.beginPath(); g.moveTo(-2, -4); g.lineTo(-24, -26 - wing); g.lineTo(2, -16 - wing * 0.6); g.lineTo(8, 0); g.closePath(); g.fill();
    g.strokeStyle = '#3e2c52'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-12, 4); g.quadraticCurveTo(-26, 12, -33, 3); g.stroke();
    // Sleek obsidian-violet body
    g.fillStyle = '#38284a'; g.beginPath(); g.ellipse(0, 2, 16, 8.5, -0.1, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1d1329'; g.lineWidth = 1.5; g.stroke();
    // Horned head with glowing amethyst jaw
    g.fillStyle = '#47325e';
    g.beginPath(); g.moveTo(10, -2); g.lineTo(24, -9); g.lineTo(26, -3); g.lineTo(13, 5); g.closePath(); g.fill();
    g.fillStyle = '#c98cff'; g.beginPath(); g.arc(21, -5, 2.2, 0, Math.PI * 2); g.fill();
    // Front wing with violet vein
    g.fillStyle = '#4b3463';
    g.beginPath(); g.moveTo(-1, -3); g.lineTo(-15, -28 + wing); g.lineTo(6, -18 + wing * 0.7); g.lineTo(9, 0); g.closePath(); g.fill();
    if (!opts.low) drawSmallGlint(g, 22, -5, 3.6, 0.5, '#e8c7ff');
    g.restore();
  }

  function drawBoneJuggernaut(g, t, opts) {
    opts = opts || {};
    var march = Math.sin(t * 3.6) * 1.8;
    g.save();
    // Spiked black-iron ribcage armour
    g.fillStyle = '#2d3036'; g.fillRect(-14, -12 + march, 28, 27);
    g.strokeStyle = '#d9d0bd'; g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-10, -6 + march); g.lineTo(10, -6 + march);
    g.moveTo(-9, 0 + march); g.lineTo(9, 0 + march);
    g.moveTo(-8, 6 + march); g.lineTo(8, 6 + march);
    g.stroke();
    // Horned skull helm
    g.fillStyle = '#e0d8c5'; g.beginPath(); g.arc(0, -17 + march, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d45a3d'; g.fillRect(-3, -18 + march, 2.2, 2); g.fillRect(1.5, -18 + march, 2.2, 2);
    g.strokeStyle = '#6b707a'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-6, -21 + march); g.lineTo(-13, -29 + march); g.moveTo(6, -21 + march); g.lineTo(13, -29 + march); g.stroke();
    // Massive bone-cleaver blade
    g.fillStyle = '#7e848f';
    g.beginPath(); g.moveTo(13, 10 + march); g.lineTo(24, -14 + march); g.lineTo(18, -17 + march); g.lineTo(10, 6 + march); g.closePath(); g.fill();
    g.restore();
  }

  function drawSoulReaper(g, t, opts) {
    opts = opts || {};
    var drift = Math.sin(t * 3.4) * 2.5;
    g.save();
    // Tattered spectral teal-black shroud
    g.fillStyle = 'rgba(34, 58, 66, 0.9)';
    g.beginPath(); g.moveTo(-13, 15 + drift); g.quadraticCurveTo(-14, -7, 0, -20); g.quadraticCurveTo(14, -7, 13, 15 - drift); g.lineTo(5, 9); g.lineTo(0, 17); g.lineTo(-5, 9); g.closePath(); g.fill();
    g.strokeStyle = '#67c4d1'; g.lineWidth = 1.4; g.stroke();
    // Void cowl & glowing cyan eyes
    g.fillStyle = '#121d21'; g.beginPath(); g.arc(0, -12, 5.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8ceeff'; g.fillRect(-2.6, -13, 2, 2); g.fillRect(1.6, -13, 2, 2);
    // Crescent spectral scythe
    g.strokeStyle = '#3d4f57'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(11, 16); g.lineTo(14, -22); g.stroke();
    g.strokeStyle = '#80e0ed'; g.lineWidth = 2.8;
    g.beginPath(); g.arc(13, -18, 9, -Math.PI * 0.85, Math.PI * 0.15); g.stroke();
    if (!opts.low) drawSmallGlint(g, 19, -22, 3.8, 0.55, '#c9f8ff');
    g.restore();
  }

  function drawAbyssalBehemoth(g, t, opts) {
    opts = opts || {};
    var stomp = Math.sin(t * 2.2) * 1.6;
    g.save();
    if (!opts.low) {
      g.strokeStyle = 'rgba(163, 67, 104, 0.45)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, 17, 25, 9, 0, 0, Math.PI * 2); g.stroke();
    }
    // Massive obsidian-plate colossus body
    g.fillStyle = '#2c2430';
    g.beginPath(); g.moveTo(-22, 18); g.lineTo(-26, -8 + stomp); g.lineTo(-14, -25 + stomp); g.lineTo(14, -25 + stomp); g.lineTo(26, -8 + stomp); g.lineTo(21, 18); g.closePath(); g.fill();
    g.strokeStyle = '#17121a'; g.lineWidth = 2.2; g.stroke();
    // Molten crimson-violet core fissure
    g.strokeStyle = '#d94e7a'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, -14 + stomp); g.lineTo(-6, -3 + stomp); g.lineTo(6, -1 + stomp); g.lineTo(0, 10 + stomp); g.stroke();
    // Sweeping obsidian bull horns & furnace eyes
    g.strokeStyle = '#706478'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-10, -23 + stomp); g.quadraticCurveTo(-22, -32 + stomp, -18, -38 + stomp); g.moveTo(10, -23 + stomp); g.quadraticCurveTo(22, -32 + stomp, 18, -38 + stomp); g.stroke();
    g.fillStyle = '#ff789e'; g.fillRect(-5, -20 + stomp, 3.5, 2.4); g.fillRect(2, -20 + stomp, 3.5, 2.4);
    if (!opts.low) drawSmallGlint(g, 0, -2 + stomp, 5, 0.55, '#ffb3ca');
    g.restore();
  }

  function drawDreadSeraph(g, t, opts) {
    opts = opts || {};
    var flap = Math.sin(t * 4.2) * 11;
    g.save();
    // Six dark-feathered fallen wings
    g.fillStyle = '#33242b';
    g.beginPath(); g.moveTo(-4, -6); g.lineTo(-34, -26 - flap); g.lineTo(-22, -2); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(4, -6); g.lineTo(34, -26 - flap); g.lineTo(22, -2); g.closePath(); g.fill();
    g.fillStyle = '#572930';
    g.beginPath(); g.moveTo(-4, 0); g.lineTo(-28, 8 + flap * 0.5); g.lineTo(-14, 12); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(4, 0); g.lineTo(28, 8 + flap * 0.5); g.lineTo(14, 12); g.closePath(); g.fill();
    // Armoured crimson-and-iron archon body
    g.fillStyle = '#472228';
    g.beginPath(); g.moveTo(-12, 18); g.lineTo(-8, -14); g.lineTo(8, -14); g.lineTo(12, 18); g.closePath(); g.fill();
    g.fillStyle = '#241d21'; g.beginPath(); g.arc(0, -18, 6.5, 0, Math.PI * 2); g.fill();
    // Cracked crimson halo
    g.strokeStyle = '#e05846'; g.lineWidth = 2.2;
    g.beginPath(); g.ellipse(0, -29, 11, 3.6, 0, 0, Math.PI * 2); g.stroke();
    // Iron halberd
    g.strokeStyle = '#70747d'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(14, 18); g.lineTo(16, -26); g.stroke();
    g.fillStyle = '#c9493b'; g.beginPath(); g.moveTo(16, -26); g.lineTo(25, -20); g.lineTo(16, -13); g.closePath(); g.fill();
    if (!opts.low) drawSmallGlint(g, 0, -29, 4.6, 0.55, '#ffad9e');
    g.restore();
  }

  function drawEclipseOverlord(g, t, opts) {
    opts = opts || {};
    var bob = Math.sin(t * 2.8) * 3;
    g.save();
    // Burning black-sun eclipse corona behind head
    g.strokeStyle = '#e89c3c'; g.lineWidth = 2.8;
    g.beginPath(); g.arc(0, -14 + bob, 20, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#120e17'; g.beginPath(); g.arc(0, -14 + bob, 16, 0, Math.PI * 2); g.fill();
    // Floating obsidian royal vestments
    g.fillStyle = '#1d1724';
    g.beginPath(); g.moveTo(-20, 20); g.lineTo(-12, -16 + bob); g.lineTo(12, -16 + bob); g.lineTo(20, 20); g.closePath(); g.fill();
    g.strokeStyle = '#d48a3b'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -12 + bob); g.lineTo(0, 18); g.stroke();
    // Glowing solar eyes & orbiting monolith shards
    g.fillStyle = '#ffcf75'; g.fillRect(-4.5, -16 + bob, 3, 2.2); g.fillRect(1.5, -16 + bob, 3, 2.2);
    if (!opts.low) {
      for (var m = 0; m < 3; m++) {
        var ma = t * 1.9 + (m / 3) * Math.PI * 2;
        var mx = Math.cos(ma) * 26, my = -4 + bob + Math.sin(ma) * 9;
        g.fillStyle = '#382e45'; g.fillRect(mx - 3, my - 5, 6, 10);
        g.strokeStyle = '#e89c3c'; g.lineWidth = 1.1; g.strokeRect(mx - 3, my - 5, 6, 10);
      }
      drawSmallGlint(g, 0, -34 + bob, 5.2, 0.65, '#ffe2a3');
    }
    g.restore();
  }

  function drawEpicExtraRoads(g) {
    var laneKeys = ['mid', 'south', 'spire_lane'];
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (var i = 0; i < laneKeys.length; i++) {
      var route = RR.DATA.PATHS[laneKeys[i]];
      if (!route || !route.waypoints.length) continue;
      var pts = route.waypoints;
      var widths = [[56, '#473928'], [48, '#8e7553'], [30, '#a88e68']];
      for (var w = 0; w < widths.length; w++) {
        g.strokeStyle = widths[w][1];
        g.lineWidth = widths[w][0];
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (var k = 1; k < pts.length; k++) g.lineTo(pts[k].x, pts[k].y);
        g.stroke();
      }
    }
    g.restore();
  }

  function drawExtraVillages(g, P) {
    var extra = [
      { name: 'SUNMEADOW', x: 310, y: 920 },
      { name: 'BRIARFORD', x: 310, y: 1360 },
      { name: 'HIGHWATCH', x: 1120, y: 185 }
    ];
    for (var i = 0; i < extra.length; i++) {
      var v = extra[i];
      g.save();
      drawCottage(g, v.x - 52, v.y - 38, 84, 56, P.thatch, P);
      drawCottage(g, v.x - 58, v.y + 42, 90, 60, P.slateRoof, P);
      drawStoneTowerBase(g, v.x + 56, v.y - 36, 17, P);
      drawStoneTowerBase(g, v.x + 56, v.y + 36, 17, P);
      g.fillStyle = 'rgba(34, 30, 26, 0.84)';
      g.fillRect(v.x - 42, v.y - 12, 84, 16);
      g.font = '700 10px "Trebuchet MS", sans-serif';
      g.fillStyle = '#efe2c6'; g.textAlign = 'center';
      g.fillText(v.name, v.x, v.y);
      g.restore();
    }
  }

  function drawExtraEnemyBases(g, P) {
    var bases = [
      { name: 'OBSIDIAN CITADEL', x: 2560, y: 475, col: '#9e486d' },
      { name: 'ASHEN RIFT', x: 2560, y: 920, col: '#c95b38' },
      { name: 'BLIGHT CRYPT', x: 2560, y: 1360, col: '#6da33e' },
      { name: 'VOID SPIRE', x: 2380, y: 1620, col: '#8a59bd' }
    ];
    for (var i = 0; i < bases.length; i++) {
      var b = bases[i];
      g.save();
      g.fillStyle = 'rgba(42, 24, 44, 0.34)';
      g.beginPath(); g.ellipse(b.x, b.y, 130, 120, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#34303b';
      g.beginPath(); g.arc(b.x, b.y, 62, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#1a1820'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = b.col; g.lineWidth = 4;
      g.beginPath(); g.arc(b.x, b.y, 40, 0, Math.PI * 2); g.stroke();
      g.fillStyle = b.col;
      g.beginPath(); g.arc(b.x, b.y, 16, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(26, 20, 28, 0.86)';
      g.fillRect(b.x - 56, b.y - 78, 112, 16);
      g.font = '700 9.5px "Trebuchet MS", sans-serif';
      g.fillStyle = '#f0dfb8'; g.textAlign = 'center';
      g.fillText(b.name, b.x, b.y - 67);
      g.restore();
    }
    void P;
  }

  function drawPaladin(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var sway = isPortrait ? 0 : Math.sin(t * 1.5) * 1.4;
    g.save();
    g.translate(sway, 0);
    // Flowing crimson noble cape
    g.fillStyle = '#8f2d34';
    g.beginPath(); g.moveTo(-8, -10); g.quadraticCurveTo(-15, 3, -13, 15.5); g.lineTo(-3, 15); g.closePath(); g.fill();
    // Greaves & ivory-and-gold plate armour
    g.fillStyle = '#474b54';
    g.beginPath(); g.ellipse(-4, 16, 3.6, 2.1, 0, 0, Math.PI * 2); g.ellipse(4, 16, 3.6, 2.1, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#dcd8cc'; g.beginPath(); g.roundRect(-10.5, -10, 21, 25, 4); g.fill();
    g.fillStyle = 'rgba(36, 40, 52, 0.24)'; g.fillRect(1.5, -10, 9, 25);
    g.strokeStyle = '#d4ab53'; g.lineWidth = 1.6; g.strokeRect(-10.5, -10, 21, 25);
    // Golden pauldrons & sun emblem
    g.fillStyle = '#e0b85c';
    g.beginPath(); g.ellipse(-10.5, -7.5, 4.5, 3.2, -0.25, 0, Math.PI * 2); g.ellipse(10.5, -7.5, 4.5, 3.2, 0.25, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0, -2, 3, 0, Math.PI * 2); g.fill();
    // Youthful face, bright eyes & golden hair with circlet
    g.fillStyle = '#e8c6a8'; g.beginPath(); g.arc(0, -14.5, 5.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.6, -15.4, 1.4, 1.7); g.fillRect(1.8, -15.4, 1.4, 1.7);
    g.fillStyle = '#e0b85c'; g.beginPath(); g.arc(0, -16.5, 6.4, Math.PI * 0.9, Math.PI * 2.1); g.fill();
    // Kite shield & radiant sun-blade
    g.fillStyle = '#e8e2d5'; g.strokeStyle = '#d4ab53'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-14, -4); g.lineTo(-6, -4); g.lineTo(-6, 5); g.lineTo(-10, 10); g.lineTo(-14, 5); g.closePath(); g.fill(); g.stroke();
    var sx = 12.5 + atk * 5;
    g.strokeStyle = '#f5d782'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(10, 6); g.lineTo(sx, -19); g.stroke();
    if (!isLow && !isPortrait) drawSmallGlint(g, sx, -18, 4.2, 0.45 + atk * 0.5, '#fff6d1');
    void lv;
    g.restore();
  }

  function drawChronomancer(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var bob = isPortrait ? 0 : Math.sin(t * 2.2) * 1.6;
    g.save();
    // Floating golden clockwork halo behind head
    if (!isLow && !isPortrait) {
      g.strokeStyle = 'rgba(224, 184, 92, 0.55)'; g.lineWidth = 1.4;
      g.beginPath(); g.arc(0, -14, 11.5, 0, Math.PI * 2); g.stroke();
    }
    // Midnight-teal scholar coat with brass trim
    g.fillStyle = '#244957';
    g.beginPath(); g.moveTo(-11.5, 15.5); g.quadraticCurveTo(-12, -2, -6.5, -11); g.lineTo(6.5, -11); g.quadraticCurveTo(12, -2, 11.5, 15.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(12, 24, 30, 0.34)';
    g.beginPath(); g.moveTo(1.5, -11); g.lineTo(6.5, -11); g.quadraticCurveTo(12, -2, 11.5, 15.5); g.lineTo(2, 15.5); g.closePath(); g.fill();
    g.strokeStyle = '#d4ab53'; g.lineWidth = 1.3; g.stroke();
    // Youthful face & sleek silver hair
    g.fillStyle = '#e6c2a2'; g.beginPath(); g.arc(0, -14.2, 5.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.5, -15, 1.4, 1.6); g.fillRect(1.7, -15, 1.4, 1.6);
    g.fillStyle = '#dce4eb'; g.beginPath(); g.arc(0, -16, 6.4, Math.PI * 0.88, Math.PI * 2.12); g.fill();
    // Glowing hourglass staff
    var hx = 13 + atk * 4;
    g.strokeStyle = '#c49a4a'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(10.5, 15); g.lineTo(hx, -14 + bob); g.stroke();
    g.fillStyle = '#7dd4e6';
    g.beginPath(); g.moveTo(hx - 4, -20 + bob); g.lineTo(hx + 4, -20 + bob); g.lineTo(hx, -15 + bob); g.lineTo(hx + 4, -10 + bob); g.lineTo(hx - 4, -10 + bob); g.lineTo(hx, -15 + bob); g.closePath(); g.fill();
    if (!isLow && !isPortrait) drawSmallGlint(g, hx, -15 + bob, 3.8, 0.45 + atk * 0.5, '#d6f8ff');
    void lv;
    g.restore();
  }

  function drawValkyrie(g, t, opts) {
    opts = opts || {};
    var lv = opts.level || 1, atk = opts.attack || 0, isLow = !!opts.low, isPortrait = !!opts.isPortrait;
    var flap = isPortrait ? 0 : Math.sin(t * 4.5) * 7;
    g.save();
    // Graceful white-and-gold feathered wings
    g.fillStyle = '#f0ece1'; g.strokeStyle = '#d4ab53'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-4, -5); g.lineTo(-24, -18 - flap); g.lineTo(-14, 2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(4, -5); g.lineTo(24, -18 - flap); g.lineTo(14, 2); g.closePath(); g.fill(); g.stroke();
    // Sky-blue & silver battle-dress
    g.fillStyle = '#4a7ba8';
    g.beginPath(); g.moveTo(-10, 14); g.lineTo(-6, -10); g.lineTo(6, -10); g.lineTo(10, 14); g.closePath(); g.fill();
    g.fillStyle = '#e0dcd0'; g.fillRect(-6, -9, 12, 9);
    // Youthful face, braided golden hair & winged circlet
    g.fillStyle = '#e8c6a8'; g.beginPath(); g.arc(0, -14.5, 5.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241c17'; g.fillRect(-1.5, -15.2, 1.4, 1.6); g.fillRect(1.7, -15.2, 1.4, 1.6);
    g.fillStyle = '#ebd07c'; g.beginPath(); g.arc(0, -16.2, 6.2, Math.PI * 0.9, Math.PI * 2.1); g.fill();
    // Radiant golden spear
    var jx = 14 + atk * 6;
    g.strokeStyle = '#d4ab53'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-8, 4); g.lineTo(jx, -14); g.stroke();
    g.fillStyle = '#fff4c2'; g.beginPath(); g.moveTo(jx + 5, -18); g.lineTo(jx - 1, -15); g.lineTo(jx + 2, -11); g.closePath(); g.fill();
    if (!isLow && !isPortrait) drawSmallGlint(g, jx + 3, -16, 4, 0.45 + atk * 0.5, '#fff7d6');
    void lv;
    g.restore();
  }

  function drawHollowStalker(g, t, opts) {
    opts = opts || {};
    var lunge = Math.sin(t * 7.6) * 3.5;
    g.save();
    // Hunched pitch-black jagged shadow body
    g.fillStyle = '#141117';
    g.beginPath(); g.moveTo(-13, 15); g.lineTo(-7, -11); g.lineTo(9, -9); g.lineTo(14, 15); g.lineTo(5, 10); g.lineTo(0, 17); g.lineTo(-6, 10); g.closePath(); g.fill();
    // Cracked white hollow mask with 6 glowing crimson spider-eyes
    g.fillStyle = '#e6dfd3'; g.beginPath(); g.ellipse(3, -13, 5.8, 7, 0.15, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff2e4c';
    g.fillRect(0.5, -16, 1.8, 1.8); g.fillRect(4.5, -16, 1.8, 1.8);
    g.fillRect(0, -13, 1.6, 1.6); g.fillRect(5, -13, 1.6, 1.6);
    g.fillRect(1.5, -10.5, 1.5, 1.5); g.fillRect(4, -10.5, 1.5, 1.5);
    // Long crimson-tipped razor claws
    g.strokeStyle = '#c9384e'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(8, 0 + lunge); g.lineTo(20, -6 + lunge); g.moveTo(9, 4 + lunge); g.lineTo(21, 1 + lunge); g.stroke();
    g.restore();
  }

  function drawFleshGolem(g, t, opts) {
    opts = opts || {};
    var stomp = Math.sin(t * 2.2) * 1.8;
    g.save();
    // Hulking stitched torso & exposed ribs
    g.fillStyle = '#59634e';
    g.beginPath(); g.ellipse(0, 1 + stomp * 0.4, 19, 16, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#24291e'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#d9ccb4'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-7, -3 + stomp); g.lineTo(7, -3 + stomp); g.moveTo(-6, 3 + stomp); g.lineTo(6, 3 + stomp); g.stroke();
    // Iron neck bolts & glowing green eyes
    g.fillStyle = '#6a755d'; g.beginPath(); g.arc(0, -14 + stomp * 0.5, 7.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#858b94'; g.fillRect(-10, -15 + stomp * 0.5, 3, 2.5); g.fillRect(7, -15 + stomp * 0.5, 3, 2.5);
    g.fillStyle = '#b5ff5c'; g.fillRect(-3, -15 + stomp * 0.5, 2.5, 2); g.fillRect(1.5, -15 + stomp * 0.5, 2.5, 2);
    // Massive rusted cleaver arm
    g.fillStyle = '#6e564c';
    g.beginPath(); g.moveTo(14, 2); g.lineTo(26, -12 + stomp); g.lineTo(28, 4 + stomp); g.lineTo(15, 11); g.closePath(); g.fill();
    g.restore();
  }

  function drawNightmareFiend(g, t, opts) {
    opts = opts || {};
    var flap = Math.sin(t * 5.8) * 12;
    g.save();
    // Jagged crimson-black bat wings
    g.fillStyle = '#38161c';
    g.beginPath(); g.moveTo(-3, -4); g.lineTo(-28, -24 - flap); g.lineTo(-16, 4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(3, -4); g.lineTo(28, -24 - flap); g.lineTo(16, 4); g.closePath(); g.fill();
    // Horned demon torso & flaming maw
    g.fillStyle = '#5c1c24'; g.beginPath(); g.ellipse(0, 1, 11, 12, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#240d11'; g.lineWidth = 1.8; g.stroke();
    g.strokeStyle = '#1f1a1d'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(-5, -12); g.quadraticCurveTo(-13, -22, -9, -27); g.moveTo(5, -12); g.quadraticCurveTo(13, -22, 9, -27); g.stroke();
    g.fillStyle = '#ffcf5c'; g.fillRect(-4, -10, 2.6, 2.2); g.fillRect(1.5, -10, 2.6, 2.2);
    g.fillStyle = '#ff5e3a'; g.beginPath(); g.arc(0, -4, 3.8, 0, Math.PI); g.fill();
    if (!opts.low) drawSmallGlint(g, 0, -4, 4, 0.55, '#ffbd85');
    g.restore();
  }

  /* EPIC1_VILLAGE_VISUALS */
  function drawVillageUpgradesOverlay(g, state) {
    if (!RR.DATA.VILLAGES) return;
    var isHigh = state.graphics === 'high';
    var t = state.elapsed || 0;
    var ids = Object.keys(RR.DATA.VILLAGES);
    for (var i = 0; i < ids.length; i++) {
      var v = RR.DATA.VILLAGES[ids[i]];
      var lv = (state.villageLevels && state.villageLevels[v.id]) || 1;
      var isSel = state.selectedVillageId === v.id;
      g.save();
      // Steady aesthetic selection & tier aura
      if (isSel) {
        g.strokeStyle = '#f0d890';
        g.lineWidth = 2.6;
        g.beginPath(); g.ellipse(v.x, v.y + 8, 72, 46, 0, 0, Math.PI * 2); g.stroke();
      }
      if (lv > 1) {
        g.strokeStyle = v.colour;
        g.globalAlpha = isHigh ? (0.34 + 0.14 * Math.sin(t * 2.0 + i)) : 0.35;
        g.lineWidth = 1.8 + lv * 0.25;
        g.beginPath(); g.ellipse(v.x, v.y + 8, 56 + lv * 3, 34 + lv * 2, 0, 0, Math.PI * 2); g.stroke();
        if (isHigh) {
          // Steady orbiting motes matching each village theme
          var moteCount = Math.min(4, lv);
          for (var m = 0; m < moteCount; m++) {
            var ang = t * 0.75 + (m / moteCount) * Math.PI * 2;
            var mx = v.x + Math.cos(ang) * (58 + lv * 2);
            var my = v.y + 8 + Math.sin(ang) * (35 + lv * 1.5);
            g.globalAlpha = 0.78;
            g.fillStyle = v.colour;
            g.beginPath(); g.arc(mx, my, 2.8, 0, Math.PI * 2); g.fill();
          }
        }
      }
      // Crisp tier pill below village
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(28, 24, 20, 0.86)';
      g.strokeStyle = v.colour;
      g.lineWidth = 1.2;
      g.fillRect(v.x - 36, v.y + 14, 72, 15);
      g.strokeRect(v.x - 36, v.y + 14, 72, 15);
      g.font = '700 9.5px "Trebuchet MS", sans-serif';
      g.fillStyle = '#f5e8cc'; g.textAlign = 'center';
      g.fillText(v.role.split(' ')[0] + ' Lv ' + lv, v.x, v.y + 25);
      g.restore();
    }
  }

  /* EPIC2_SYNERGIES_VISUALS */
  function drawHeroSynergies(g, state) {
    var links = state.activeSynergies;
    if (!links || !links.length) return;
    var isHigh = state.graphics === 'high';
    var t = state.elapsed || 0;
    for (var i = 0; i < links.length; i++) {
      var lk = links[i];
      var mx = (lk.ax + lk.bx) * 0.5;
      var my = (lk.ay + lk.by) * 0.5;
      g.save();
      // Matching ground synergy rings under both linked heroes
      g.strokeStyle = lk.colour;
      g.globalAlpha = isHigh ? (0.48 + 0.16 * Math.sin(t * 2.6 + i)) : 0.45;
      g.lineWidth = 2;
      g.beginPath(); g.ellipse(lk.ax, lk.ay + 15, 24, 10, 0, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.ellipse(lk.bx, lk.by + 15, 24, 10, 0, 0, Math.PI * 2); g.stroke();
      // Outer soft aura tether (High mode) + crisp core braided beam
      if (isHigh) {
        g.globalAlpha = 0.24;
        g.lineWidth = 8;
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(lk.ax, lk.ay + 6); g.lineTo(lk.bx, lk.by + 6); g.stroke();
      }
      g.globalAlpha = 0.85;
      g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(lk.ax, lk.ay + 6); g.lineTo(lk.bx, lk.by + 6); g.stroke();
      // Steadily travelling luminous energy beads along the tether (High mode)
      if (isHigh) {
        for (var b = 0; b < 2; b++) {
          var frac = ((t * 0.55 + b * 0.5 + i * 0.17) % 1);
          var bx = lk.ax + (lk.bx - lk.ax) * frac;
          var by = (lk.ay + 6) + (lk.by - lk.ay) * frac;
          g.fillStyle = '#fff7de';
          g.globalAlpha = 0.92;
          g.beginPath(); g.arc(bx, by, 3, 0, Math.PI * 2); g.fill();
        }
      }
      // Crisp midpoint synergy crest label
      g.globalAlpha = 0.94;
      g.font = '700 9.5px "Trebuchet MS", sans-serif';
      g.textAlign = 'center';
      var label = '★ ' + lk.name;
      var tw = g.measureText(label).width + 12;
      g.fillStyle = 'rgba(26, 22, 18, 0.86)';
      g.fillRect(mx - tw * 0.5, my - 3, tw, 15);
      g.strokeStyle = lk.colour;
      g.lineWidth = 1.2;
      g.strokeRect(mx - tw * 0.5, my - 3, tw, 15);
      g.fillStyle = lk.colour;
      g.fillText(label, mx, my + 8);
      g.restore();
    }
  }

  /* EPIC3_EVENT_VISUALS */
  function drawRealmEventOverlay(g, viewW, viewH, state) {
    var ev = state.realmEvent;
    if (!ev) return;
    var isHigh = state.graphics === 'high';
    var t = state.elapsed || 0;
    g.save();
    // Atmospheric colour wash
    g.fillStyle = ev.tint;
    g.fillRect(0, 0, viewW, viewH);
    if (isHigh) {
      if (ev.id === 'arcane_tempest') {
        // Steady diagonal arcane rain streaks
        g.strokeStyle = 'rgba(148, 210, 240, 0.24)';
        g.lineWidth = 1.2;
        g.beginPath();
        for (var r = 0; r < 22; r++) {
          var rx = ((r * 97 + t * 140) % (viewW + 120)) - 60;
          var ry = ((r * 67 + t * 260) % (viewH + 100)) - 50;
          g.moveTo(rx, ry); g.lineTo(rx - 14, ry + 26);
        }
        g.stroke();
      } else if (ev.id === 'blood_moon') {
        // Slowly rising crimson embers
        for (var em = 0; em < 14; em++) {
          var ex = ((em * 131 + Math.sin(t + em) * 28) % viewW + viewW) % viewW;
          var ey = viewH - ((em * 73 + t * 36) % (viewH + 40));
          g.fillStyle = 'rgba(235, 96, 108, 0.42)';
          g.beginPath(); g.arc(ex, ey, 2.2, 0, Math.PI * 2); g.fill();
        }
      } else if (ev.id === 'eclipse_dusk') {
        // Steady drifting golden eclipse motes
        for (var m = 0; m < 14; m++) {
          var mx = ((m * 149 + t * 22) % viewW);
          var my = ((m * 83 + Math.sin(t * 0.9 + m) * 24) % viewH + viewH) % viewH;
          g.fillStyle = 'rgba(240, 184, 88, 0.36)';
          g.beginPath(); g.arc(mx, my, 2.0, 0, Math.PI * 2); g.fill();
        }
      }
    }
    // Crisp top-center event banner
    var txt = '✦ ' + ev.name.toUpperCase() + ' · ' + ev.desc;
    g.font = '700 11.5px "Trebuchet MS", sans-serif';
    g.textAlign = 'center';
    var bw = Math.min(viewW - 24, g.measureText(txt).width + 30);
    var bx = (viewW - bw) * 0.5;
    var by = (typeof document !== 'undefined' && document.body && document.body.classList.contains('rr-topbar-collapsed')) ? 10 : (viewH < 540 ? 48 : 60);
    g.fillStyle = 'rgba(24, 20, 18, 0.86)';
    g.fillRect(bx, by, bw, 24);
    g.strokeStyle = ev.colour;
    g.lineWidth = 1.5;
    g.strokeRect(bx, by, bw, 24);
    g.fillStyle = '#f5e8cc';
    g.fillText(txt, viewW * 0.5, by + 16);
    g.restore();
  }

  /* EPIC4_BOSS_VISUALS */
  function drawBossTelegraphs(g, state) {
    var list = state.bossTelegraphs;
    if (!list || !list.length) return;
    var isHigh = state.graphics === 'high';
    var ts = (RR.DATA.WORLD && RR.DATA.WORLD.tileSize) || 80;
    for (var i = 0; i < list.length; i++) {
      var tg = list[i];
      var prog = Math.max(0, Math.min(1, 1 - tg.timer / tg.maxTimer));
      var half = ts * 0.46;
      g.save();
      // Danger tile frame
      g.fillStyle = tg.colour;
      g.globalAlpha = 0.14 + prog * 0.22;
      g.fillRect(tg.x - half, tg.y - half, half * 2, half * 2);
      g.globalAlpha = 0.85;
      g.strokeStyle = tg.colour;
      g.lineWidth = 2;
      g.strokeRect(tg.x - half, tg.y - half, half * 2, half * 2);
      // Steadily expanding inner impact ring
      g.globalAlpha = isHigh ? 0.78 : 0.6;
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(tg.x, tg.y, Math.max(4, tg.radius * prog), 0, Math.PI * 2);
      g.stroke();
      // Compact warning tag
      g.globalAlpha = 0.92;
      g.font = '700 9.5px "Trebuchet MS", sans-serif';
      g.textAlign = 'center';
      g.fillStyle = '#fff2db';
      g.fillText('⚠ WARD!', tg.x, tg.y - half - 4);
      g.restore();
    }
  }

  function drawBossBarriers(g, state) {
    var foes = state.activeEnemies;
    if (!foes || !foes.length) return;
    var isHigh = state.graphics === 'high';
    var t = state.elapsed || 0;
    for (var i = 0; i < foes.length; i++) {
      var f = foes[i];
      if (!(f.barrierHp > 0)) continue;
      var col = f.barrierType === 'fire' ? '#e88b4a' : '#75c6e0';
      var pct = f.barrierMax > 0 ? Math.max(0, f.barrierHp / f.barrierMax) : 0;
      g.save();
      // Arcane dome ring
      g.strokeStyle = col;
      g.globalAlpha = isHigh ? (0.65 + 0.15 * Math.sin(t * 3.5)) : 0.7;
      g.lineWidth = 2.8;
      g.beginPath(); g.arc(f.x, f.y - 6, 32, 0, Math.PI * 2); g.stroke();
      if (isHigh) {
        g.lineWidth = 1.6;
        g.setLineDash([7, 7]);
        g.lineDashOffset = -(t * 18) % 14;
        g.beginPath(); g.arc(f.x, f.y - 6, 37, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
      }
      // Shield bar directly above boss HP bar
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(20, 22, 28, 0.85)';
      g.fillRect(f.x - 21, f.y - 45, 42, 5);
      g.fillStyle = col;
      g.fillRect(f.x - 20, f.y - 44, Math.max(0, 40 * pct), 3);
      g.restore();
    }
  }

  /* EPIC5_TACTICAL_MINIMAP */
  var minimapRect = null;
  var minimapStateRef = null;
  var minimapDragging = false;
  var minimapListenersBound = false;

  function panCameraFromMinimap(clientX, clientY, canvas) {
    if (!minimapRect || !minimapStateRef || !canvas) return false;
    var bounds = canvas.getBoundingClientRect();
    var sx = clientX - bounds.left;
    var sy = clientY - bounds.top;
    var r = minimapRect;
    if (sx < r.x || sx > r.x + r.w || sy < r.y || sy > r.y + r.h) return false;
    var W = (RR.DATA.WORLD && RR.DATA.WORLD.width) || 2800;
    var H = (RR.DATA.WORLD && RR.DATA.WORLD.height) || 1800;
    var wx = ((sx - r.x) / r.w) * W;
    var wy = ((sy - r.y) / r.h) * H;
    minimapStateRef.camera.x = Math.max(0, Math.min(W, wx));
    minimapStateRef.camera.y = Math.max(0, Math.min(H, wy));
    return true;
  }

  function ensureMinimapListeners() {
    if (minimapListenersBound || typeof document === 'undefined') return;
    minimapListenersBound = true;
    document.addEventListener('pointerdown', function (e) {
      if (!e.target || e.target.tagName !== 'CANVAS') return;
      if (panCameraFromMinimap(e.clientX, e.clientY, e.target)) {
        minimapDragging = true;
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (!minimapDragging) return;
      var cvs = document.querySelector('canvas');
      if (cvs) {
        panCameraFromMinimap(e.clientX, e.clientY, cvs);
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }, true);
    window.addEventListener('pointerup', function () {
      minimapDragging = false;
    }, true);
  }

  function drawTacticalMinimap(g, viewW, viewH, state) {
    ensureMinimapListeners();
    minimapStateRef = state;
    var W = (RR.DATA.WORLD && RR.DATA.WORLD.width) || 2800;
    var H = (RR.DATA.WORLD && RR.DATA.WORLD.height) || 1800;
    /* MOBILE_HUD_MINIMAP_TUNE */
    var isMob = viewW < 960 || viewH < 540;
    var topCollapsed = typeof document !== 'undefined' && document.body && document.body.classList.contains('rr-topbar-collapsed');
    var mw = isMob ? 104 : 156;
    var mh = Math.round(mw * (H / W));
    var mx = viewW - mw - 10;
    var my = topCollapsed ? 10 : (isMob ? 50 : 62);
    minimapRect = { x: mx, y: my, w: mw, h: mh };
    var sx = mw / W;
    var sy = mh / H;
    var isHigh = state.graphics === 'high';
    var t = state.elapsed || 0;

    // Check if any enemy is close to breaching a village
    var breachAlert = false;
    var foes = state.activeEnemies || [];
    for (var b = 0; b < foes.length; b++) {
      if (foes[b].hp > 0 && (foes[b].x < 560 || (foes[b].pathId === 'spire_lane' && foes[b].y < 420))) {
        breachAlert = true;
        break;
      }
    }

    g.save();
    // Parchment-and-iron frame
    g.fillStyle = 'rgba(20, 26, 22, 0.86)';
    g.fillRect(mx, my, mw, mh);
    // Subtle road paths
    var pathKeys = Object.keys((RR.DATA && RR.DATA.PATHS) || {});
    g.strokeStyle = 'rgba(168, 142, 104, 0.45)';
    g.lineWidth = 1.6;
    for (var p = 0; p < pathKeys.length; p++) {
      var rt = RR.DATA.PATHS[pathKeys[p]];
      if (!rt || rt.isAir || !rt.waypoints || !rt.waypoints.length) continue;
      g.beginPath();
      g.moveTo(mx + rt.waypoints[0].x * sx, my + rt.waypoints[0].y * sy);
      for (var w = 1; w < rt.waypoints.length; w++) {
        g.lineTo(mx + rt.waypoints[w].x * sx, my + rt.waypoints[w].y * sy);
      }
      g.stroke();
    }
    // 4 Villages (gold squares)
    var vMap = (RR.DATA && RR.DATA.VILLAGES) || {};
    var vIds = Object.keys(vMap);
    for (var v = 0; v < vIds.length; v++) {
      var vil = vMap[vIds[v]];
      g.fillStyle = vil.colour || '#ebd07c';
      g.fillRect(mx + vil.x * sx - 3, my + vil.y * sy - 3, 6, 6);
    }
    // 4 Enemy Bases (crimson circles)
    var bases = [[2560, 475], [2560, 920], [2560, 1360], [2380, 1620]];
    g.fillStyle = '#b84256';
    for (var eb = 0; eb < bases.length; eb++) {
      g.beginPath(); g.arc(mx + bases[eb][0] * sx, my + bases[eb][1] * sy, 3.2, 0, Math.PI * 2); g.fill();
    }
    // Towers (amber dots) & Deployed Heroes (emerald dots)
    var tws = state.towers || [];
    g.fillStyle = '#d9a54a';
    for (var ti = 0; ti < tws.length; ti++) {
      g.fillRect(mx + tws[ti].x * sx - 1.5, my + tws[ti].y * sy - 1.5, 3, 3);
    }
    var units = state.deployedUnits || [];
    for (var ui = 0; ui < units.length; ui++) {
      g.fillStyle = units[ui].statueTimer > 0 ? '#9fa6b2' : '#78c97a';
      g.beginPath(); g.arc(mx + units[ui].x * sx, my + units[ui].y * sy, 2.2, 0, Math.PI * 2); g.fill();
    }
    // Active Enemies (crimson dots; bosses slightly larger & gold-rimmed)
    for (var ei = 0; ei < foes.length; ei++) {
      if (foes[ei].hp <= 0) continue;
      var ex = mx + foes[ei].x * sx;
      var ey = my + foes[ei].y * sy;
      g.fillStyle = foes[ei].isBoss ? '#ffcf5c' : '#eb4d55';
      g.beginPath(); g.arc(ex, ey, foes[ei].isBoss ? 3.4 : 2.1, 0, Math.PI * 2); g.fill();
    }
    // Current camera viewport rectangle
    var cam = state.camera;
    var vw = (viewW / cam.zoom) * sx;
    var vh = (viewH / cam.zoom) * sy;
    var vx = mx + cam.x * sx - vw * 0.5;
    var vy = my + cam.y * sy - vh * 0.5;
    g.strokeStyle = '#f5e8cc';
    g.lineWidth = 1.2;
    g.strokeRect(Math.max(mx, vx), Math.max(my, vy), Math.min(mw, vw), Math.min(mh, vh));
    // Outer border (pulses crimson during breach alert)
    if (breachAlert) {
      g.strokeStyle = isHigh ? ('rgba(235, 77, 85, ' + (0.55 + 0.4 * Math.sin(t * 6)).toFixed(2) + ')') : '#eb4d55';
      g.lineWidth = 2.4;
    } else {
      g.strokeStyle = '#8c7a5b';
      g.lineWidth = 1.6;
    }
    g.strokeRect(mx, my, mw, mh);
    g.restore();
  }

  /* DRAG_DROP_HEROES_V2 */
  var heroDragStateRef = null;
  var heroDrag = {
    unit: null, active: false, isTouch: false, holding: false,
    holdStartMs: 0, holdTimer: null,
    startClientX: 0, startClientY: 0, camX: 0, camY: 0,
    worldX: 0, worldY: 0
  };
  var heroDragListenersBound = false;

  function cancelHeroHold() {
    if (heroDrag.holdTimer) { clearTimeout(heroDrag.holdTimer); heroDrag.holdTimer = null; }
    heroDrag.holding = false;
  }

  function clientToWorld(clientX, clientY, canvas, state) {
    var rect = canvas.getBoundingClientRect();
    var sx = clientX - rect.left;
    var sy = clientY - rect.top;
    var cam = state.camera;
    return {
      x: cam.x + (sx - rect.width * 0.5) / cam.zoom,
      y: cam.y + (sy - rect.height * 0.5) / cam.zoom
    };
  }

  function ensureHeroDragListeners() {
    if (heroDragListenersBound || typeof document === 'undefined') return;
    heroDragListenersBound = true;
  //  document.addEventListener('pointerdown', function (e) {
     // if (!e.target || e.target.tagName !== 'CANVAS') return;
    //  var st = heroDragStateRef;
     // if (!st || st.placingUnitKey || st.activeRuneMode) return;
      //var wp = clientToWorld(e.clientX, e.clientY, e.target, st);
    document.addEventListener('pointerdown', function (e) {
      if (!e.target || e.target.tagName !== 'CANVAS') return;
      var st = heroDragStateRef;
      if (!st || st.placingUnitKey || st.activeRuneMode) return;
      var wp = clientToWorld(e.clientX, e.clientY, e.target, st);
      if (st.relocatingUid) {
        var rUnits = st.deployedUnits || [];
        var rUnit = null;
        for (var ri = 0; ri < rUnits.length; ri++) {
          if (rUnits[ri].uid === st.relocatingUid) { rUnit = rUnits[ri]; break; }
        }
        if (rUnit && RR.UNITS.relocate) {
          var snappedTap = RR.UNITS.snapToTile ? RR.UNITS.snapToTile(wp.x, wp.y) : wp;
          if (Math.abs(snappedTap.x - rUnit.x) < 4 && Math.abs(snappedTap.y - rUnit.y) < 4) {
            st.relocatingUid = null;
            st.toast.text = 'Move cancelled.';
            st.toast.timer = 1.5;
          } else if (RR.UNITS.relocate(st, rUnit, wp.x, wp.y)) {
            st.relocatingUid = null;
          } else {
            st.floatingTexts.push({ x: snappedTap.x, y: snappedTap.y - 16, text: 'Tile Blocked!', colour: '#d45a4c', life: 1.0, maxLife: 1.0 });
            if (RR.AUDIO && RR.AUDIO.playUiClick) RR.AUDIO.playUiClick(180);
          }
        } else {
          st.relocatingUid = null;
        }
        e.stopImmediatePropagation();
        e.preventDefault();
        return;
      }
      var units = st.deployedUnits || [];
      var best = null, bestD = 42;
      for (var i = 0; i < units.length; i++) {
        var u = units[i];
        if (u.statueTimer > 0) continue;
        var d = RR.COMBAT.distance(wp.x, wp.y, u.x, u.y);
        if (d < bestD) { bestD = d; best = u; }
      }
      if (best) {
        cancelHeroHold();
        heroDrag.unit = best;
        heroDrag.active = false;
        heroDrag.isTouch = e.pointerType === 'touch';
        heroDrag.startClientX = e.clientX;
        heroDrag.startClientY = e.clientY;
        heroDrag.camX = st.camera.x;
        heroDrag.camY = st.camera.y;
        heroDrag.worldX = best.x;
        heroDrag.worldY = best.y;
        if (heroDrag.isTouch) {
          heroDrag.holding = true;
          heroDrag.holdStartMs = Date.now();
          heroDrag.holdTimer = setTimeout(function () {
            if (!heroDrag.unit || !heroDrag.holding) return;
            heroDrag.holding = false;
            heroDrag.active = true;
            if (heroDragStateRef) {
              heroDrag.camX = heroDragStateRef.camera.x;
              heroDrag.camY = heroDragStateRef.camera.y;
            }
            if (RR.AUDIO && RR.AUDIO.playUiClick) RR.AUDIO.playUiClick(620);
          }, 1500);
        }
      }
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (!heroDrag.unit) return;
      var st = heroDragStateRef;
      var cvs = document.querySelector('canvas');
      if (!st || !cvs) return;
      var dx = e.clientX - heroDrag.startClientX;
      var dy = e.clientY - heroDrag.startClientY;
      var moved = Math.hypot(dx, dy);
      if (heroDrag.isTouch) {
        if (heroDrag.holding && moved > 14) {
          cancelHeroHold();
          heroDrag.unit = null;
          return;
        }
      } else if (!heroDrag.active && moved >= 8) {
        heroDrag.active = true;
      }
      if (heroDrag.active) {
        st.camera.x = heroDrag.camX;
        st.camera.y = heroDrag.camY;
        var wp = clientToWorld(e.clientX, e.clientY, cvs, st);
        heroDrag.worldX = wp.x;
        heroDrag.worldY = wp.y;
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }, true);
    window.addEventListener('pointerup', function (e) {
      if (!heroDrag.unit) return;
      cancelHeroHold();
      var st = heroDragStateRef;
      if (heroDrag.active && st && RR.UNITS.relocate) {
        st.camera.x = heroDrag.camX;
        st.camera.y = heroDrag.camY;
        RR.UNITS.relocate(st, heroDrag.unit, heroDrag.worldX, heroDrag.worldY);
        e.stopImmediatePropagation();
        e.preventDefault();
      }
      heroDrag.unit = null;
      heroDrag.active = false;
    }, true);
    window.addEventListener('pointercancel', function () {
      cancelHeroHold();
      heroDrag.unit = null;
      heroDrag.active = false;
    }, true);
  }

  //function drawHeroDragPreview(g, state) {
    //heroDragStateRef = state;
    //ensureHeroDragListeners();
    //if (!heroDrag.unit) return;
  function drawHeroDragPreview(g, state) {
    heroDragStateRef = state;
    ensureHeroDragListeners();
    if (state.relocatingUid) {
      var rList = state.deployedUnits || [];
      var rU = null;
      for (var k = 0; k < rList.length; k++) {
        if (rList[k].uid === state.relocatingUid) { rU = rList[k]; break; }
      }
      if (rU) {
        var tsR = (RR.DATA.WORLD && RR.DATA.WORLD.tileSize) || 80;
        g.save();
        g.strokeStyle = '#f5d782';
        g.lineWidth = 2.6;
        g.beginPath(); g.arc(rU.x, rU.y - 6, 26, 0, Math.PI * 2); g.stroke();
        g.fillStyle = 'rgba(245, 215, 130, 0.22)';
        g.fill();
        g.font = '700 10px "Trebuchet MS", sans-serif';
        g.textAlign = 'center';
        g.fillStyle = '#fff2c2';
        g.fillText('LIFTED · Tap empty tile', rU.x, rU.y - 36);
        if (state.hoverWorld && state.hoverWorld.active) {
          var sn = RR.UNITS.snapToTile ? RR.UNITS.snapToTile(state.hoverWorld.x, state.hoverWorld.y) : state.hoverWorld;
          var ok = RR.UNITS.canRelocateTo ? RR.UNITS.canRelocateTo(state, rU, sn.x, sn.y) : false;
          g.fillStyle = ok ? 'rgba(217, 184, 112, 0.22)' : 'rgba(184, 75, 62, 0.26)';
          g.strokeStyle = ok ? '#f0d890' : '#d45a4c';
          g.lineWidth = 2;
          g.fillRect(sn.x - tsR * 0.5 + 2, sn.y - tsR * 0.5 + 2, tsR - 4, tsR - 4);
          g.strokeRect(sn.x - tsR * 0.5 + 2, sn.y - tsR * 0.5 + 2, tsR - 4, tsR - 4);
        }
        g.restore();
      }
      return;
    }
    if (!heroDrag.unit) return;
    var u = heroDrag.unit;
    // Mobile 1.5s hold-to-lift charging ring
    if (heroDrag.holding) {
      var prog = Math.min(1, (Date.now() - heroDrag.holdStartMs) / 1500);
      g.save();
      g.strokeStyle = 'rgba(240, 216, 144, 0.35)';
      g.lineWidth = 3;
      g.beginPath(); g.arc(u.x, u.y - 4, 28, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#f5d782';
      g.lineWidth = 3.5;
      g.beginPath(); g.arc(u.x, u.y - 4, 28, -Math.PI * 0.5, -Math.PI * 0.5 + prog * Math.PI * 2); g.stroke();
      g.restore();
      return;
    }
    if (!heroDrag.active) return;
    var def = RR.DATA.UNITS && RR.DATA.UNITS[u.key];
    if (!def) return;
    var snapped = RR.UNITS.snapToTile ? RR.UNITS.snapToTile(heroDrag.worldX, heroDrag.worldY) : { x: heroDrag.worldX, y: heroDrag.worldY };
    var valid = RR.UNITS.canRelocateTo ? RR.UNITS.canRelocateTo(state, u, snapped.x, snapped.y) : false;
    var ts = (RR.DATA.WORLD && RR.DATA.WORLD.tileSize) || 80;
    var st = RR.UNITS.getStatsAtLevel(u.key, u.level || 1);
    g.save();
    // Lifted golden halo around dragged hero
    g.strokeStyle = '#f5d782';
    g.lineWidth = 2.6;
    g.beginPath(); g.arc(heroDrag.worldX, heroDrag.worldY - 12, 22, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(245, 215, 130, 0.22)';
    g.fill();
    // Dashed reposition guide line
    g.strokeStyle = valid ? '#ebd07c' : '#d45a4c';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath(); g.moveTo(u.x, u.y); g.lineTo(snapped.x, snapped.y); g.stroke();
    g.setLineDash([]);
    // Target tile highlight
    g.fillStyle = valid ? 'rgba(217, 184, 112, 0.24)' : 'rgba(184, 75, 62, 0.28)';
    g.strokeStyle = valid ? '#f0d890' : '#d45a4c';
    g.lineWidth = 2.2;
    g.fillRect(snapped.x - ts * 0.5 + 2, snapped.y - ts * 0.5 + 2, ts - 4, ts - 4);
    g.strokeRect(snapped.x - ts * 0.5 + 2, snapped.y - ts * 0.5 + 2, ts - 4, ts - 4);
    // Range ring preview at target tile
    drawRangeCircle(g, snapped.x, snapped.y, st.range, valid ? def.rangeColour : '#b84b3e', false, true);
    g.restore();
  }

  /* === ANCHOR: RENDERER_EXPORTS === */
  RR.RENDERER = {
    buildMapCache: buildMapCache,
    initParticles: initParticles,
    updateParticles: updateParticles,
    renderUnitPortraitDataUrl: renderUnitPortraitDataUrl,
    render: render
  };
})(window.RR = window.RR || {});
