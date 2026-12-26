(function (RR) {
  'use strict';

  /* === ANCHOR: RENDERER_CACHE_STATE === */
  var mapCache = null;
  var staticSpriteCache = {};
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

    // 1. Base meadow & rocky highland gradient
    var baseGrad = g.createLinearGradient(0, 0, W, H);
    baseGrad.addColorStop(0, '#3c563a');
    baseGrad.addColorStop(0.55, '#465e3e');
    baseGrad.addColorStop(0.82, '#3d453b');
    baseGrad.addColorStop(1, '#33363b');
    g.fillStyle = baseGrad;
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

    // 4. Winding stream & enchanted pond cutting north-to-south
    drawStreamAndPond(g, P);

    // 5. Layered cobblestone & packed-earth road (village -> bridge -> warlock crags)
    drawBattleRoad(g, P, rand);

    // 6. Weathered stone bridge over the stream
    drawStoneBridge(g, 760, 480, P);

    // 7. Village ramparts, timber palisade, cottages & enchanted garden (West)
    drawVillageArea(g, P, rand);

    // 8. Warlock monoliths, fractured slate crags & dark gate (East)
    drawWarlockLairArea(g, P, rand);

    // 9. Populate tree canopy positions (trunks + static canopies baked; subtle sway in High mode)
    treePositions = [
      { x: 115, y: 145, r: 44, kind: 'oak' },
      { x: 215, y: 110, r: 38, kind: 'pine' },
      { x: 345, y: 135, r: 46, kind: 'oak' },
      { x: 520, y: 120, r: 40, kind: 'pine' },
      { x: 645, y: 145, r: 36, kind: 'oak' },
      { x: 910, y: 140, r: 42, kind: 'pine' },
      { x: 1055, y: 155, r: 38, kind: 'pine' },
      { x: 130, y: 805, r: 48, kind: 'oak' },
      { x: 290, y: 840, r: 42, kind: 'oak' },
      { x: 475, y: 825, r: 40, kind: 'pine' },
      { x: 635, y: 850, r: 44, kind: 'oak' },
      { x: 945, y: 820, r: 42, kind: 'pine' },
      { x: 1115, y: 845, r: 38, kind: 'pine' }
    ];
    for (var tr = 0; tr < treePositions.length; tr++) {
      drawTree(g, treePositions[tr], P);
    }

    drawScenicRocksAndBushes(g, P);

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

    // Gate opening along the road
    g.fillStyle = P.dirtMid;
    g.fillRect(398, 448, 38, 74);

    // Gatehouse stone pillars
    drawStoneTowerBase(g, 412, 434, 18, P);
    drawStoneTowerBase(g, 412, 536, 18, P);

    // Storybook cottages
    drawCottage(g, 200, 365, 92, 62, P.thatch, P);
    drawCottage(g, 165, 555, 104, 68, P.slateRoof, P);
    drawCottage(g, 295, 620, 82, 54, P.thatch, P);

    // Village well in courtyard
    g.fillStyle = 'rgba(20, 18, 15, 0.32)';
    g.beginPath();
    g.ellipse(310, 488, 22, 14, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = P.stoneMid;
    g.beginPath();
    g.arc(308, 482, 16, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = P.waterDeep;
    g.beginPath();
    g.arc(308, 482, 10, 0, Math.PI * 2);
    g.fill();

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
  function drawCharacter(g, key, facing, animPhase, isFlying) {
    g.save();
    var bob = Math.sin(animPhase * 2.4) * (isFlying ? 5.5 : 1.8);
    var breathe = 1 + Math.sin(animPhase * 2.4) * 0.025;

    // Grounded contact shadow (smaller and offset down for flying units)
    g.fillStyle = isFlying ? 'rgba(15, 18, 22, 0.28)' : 'rgba(16, 18, 15, 0.38)';
    g.beginPath();
    g.ellipse(0, isFlying ? 32 : 17, isFlying ? 18 : 16, isFlying ? 7 : 6.5, 0, 0, Math.PI * 2);
    g.fill();

    var sizeMult = (key === 'elder_dragon' || key === 'void_sovereign') ? 1.18 : 1.32;
    g.translate(0, (isFlying ? -10 : 0) + bob);
    g.scale(facing * sizeMult, breathe * sizeMult);
    drawLoreDetails(g, key, animPhase);

    if (key === 'archmage') {
      drawArchmage(g, animPhase);
    } else if (key === 'druid') {
      drawDruid(g, animPhase);
    } else if (key === 'young_dragon') {
      drawYoungDragon(g, animPhase);
    } else if (key === 'warlock') {
      drawWarlock(g, animPhase);
    } else if (key === 'goblin') {
      drawGoblin(g, animPhase);
    } else if (key === 'golem') {
      drawStoneGolem(g, animPhase);
    } else if (key === 'skeleton') {
      drawSkeleton(g, animPhase);
    } else if (key === 'troll') {
      drawTroll(g, animPhase);
    } else if (key === 'elementalist') {
      drawElementalist(g, animPhase);
    } else if (key === 'alchemist') {
      drawAlchemist(g, animPhase);
    } else if (key === 'villager') {
      drawVillager(g, animPhase);
    } else if (key === 'sorceress') {
      drawSorceress(g, animPhase);
    } else if (key === 'hedge_witch') {
      drawHedgeWitch(g, animPhase);
    } else if (key === 'wraith') {
      drawWraith(g, animPhase);
    } else if (key === 'harpy') {
      drawHarpy(g, animPhase);
    } else if (key === 'bat_swarm') {
      drawBatSwarm(g, animPhase);
    } else if (key === 'necromancer') {
      drawNecromancer(g, animPhase);
    } else if (key === 'gargoyle') {
      drawGargoyle(g, animPhase);
    } else if (key === 'gem_golem') {
      drawGemGolem(g, animPhase);
    } else if (key === 'enchantress') {
      drawEnchantress(g, animPhase);
    } else if (key === 'runesmith') {
      drawRunesmith(g, animPhase);
    } else if (key === 'seer') {
      drawSeer(g, animPhase);
    } else if (key === 'exorcist') {
      drawExorcist(g, animPhase);
    } else if (key === 'summoner') {
      drawSummoner(g, animPhase);
    } else if (key === 'hag') {
      drawHag(g, animPhase);
    } else if (key === 'hexer') {
      drawHexer(g, animPhase);
    } else if (key === 'illusionist') {
      drawIllusionist(g, animPhase);
    } else if (key === 'elder_dragon') {
      drawElderDragon(g, animPhase);
    } else if (key === 'blight_stalker') {
      drawBlightStalker(g, animPhase);
    } else if (key === 'cinder_wyvern') {
      drawCinderWyvern(g, animPhase);
    } else if (key === 'dread_knight') {
      drawDreadKnight(g, animPhase);
    } else if (key === 'void_sovereign') {
      drawVoidSovereign(g, animPhase);
    } else {
      drawArchmage(g, animPhase);
    }
    g.restore();
  }

  function drawArchmage(g, t) {
    // Layered twilight-blue & ochre cloak
    g.fillStyle = '#24354a';
    g.beginPath();
    g.moveTo(-13, 16);
    g.quadraticCurveTo(-15, -2, -7, -11);
    g.lineTo(8, -11);
    g.quadraticCurveTo(15, -2, 13, 16);
    g.closePath();
    g.fill();
    g.strokeStyle = '#17202b';
    g.lineWidth = 1.6;
    g.stroke();

    // Ochre embroidered hem & stole
    g.strokeStyle = '#c49a52';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-11, 14);
    g.lineTo(11, 14);
    g.moveTo(0, -8);
    g.lineTo(0, 14);
    g.stroke();

    // Head & silver beard
    g.fillStyle = '#d8b496';
    g.beginPath();
    g.arc(0, -14, 6.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#cfc9be';
    g.beginPath();
    g.moveTo(-5, -12);
    g.lineTo(5, -12);
    g.lineTo(1, -2);
    g.closePath();
    g.fill();

    // Wide-brimmed pointed wizard hat
    g.fillStyle = '#2e4159';
    g.beginPath();
    g.ellipse(0, -18, 12, 3.6, -0.08, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(-8, -18);
    g.lineTo(-2, -33);
    g.lineTo(7, -18);
    g.closePath();
    g.fill();
    g.strokeStyle = '#c49a52';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-7, -18);
    g.lineTo(7, -18);
    g.stroke();

    // Gnarled oak staff + restrained amber crystal
    var staffSway = Math.sin(t * 2.0) * 1.4;
    g.strokeStyle = '#5c3e26';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(13, 16);
    g.lineTo(15 + staffSway, -20);
    g.stroke();

    g.fillStyle = '#d49a45';
    g.beginPath();
    g.moveTo(15 + staffSway, -28);
    g.lineTo(19 + staffSway, -22);
    g.lineTo(15 + staffSway, -17);
    g.lineTo(11 + staffSway, -22);
    g.closePath();
    g.fill();
  }

  function drawDruid(g, t) {
    // Mossy hooded mantle
    g.fillStyle = '#335237';
    g.beginPath();
    g.moveTo(-13, 16);
    g.quadraticCurveTo(-14, -4, -6, -12);
    g.lineTo(7, -12);
    g.quadraticCurveTo(14, -4, 12, 16);
    g.closePath();
    g.fill();
    g.strokeStyle = '#1f3322';
    g.lineWidth = 1.6;
    g.stroke();

    // Leather sash & herb pouch
    g.strokeStyle = '#6e4d30';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(-8, -6);
    g.lineTo(8, 7);
    g.stroke();

    // Hooded head
    g.fillStyle = '#d4ae8e';
    g.beginPath();
    g.arc(0, -13, 5.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3e6140';
    g.beginPath();
    g.arc(0, -15, 7.2, Math.PI * 0.9, Math.PI * 2.1);
    g.fill();

    // Small wooden antlers on hood
    g.strokeStyle = '#6e5238';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-4, -20);
    g.lineTo(-9, -27);
    g.moveTo(-7, -24);
    g.lineTo(-4, -26);
    g.moveTo(4, -20);
    g.lineTo(9, -27);
    g.moveTo(7, -24);
    g.lineTo(4, -26);
    g.stroke();

    // Living branch staff with sprouting leaves
    var sway = Math.sin(t * 2.2) * 1.2;
    g.strokeStyle = '#5a4028';
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(12, 16);
    g.quadraticCurveTo(15, 0, 13 + sway, -19);
    g.stroke();

    g.fillStyle = '#6ea158';
    g.beginPath();
    g.ellipse(16 + sway, -20, 4.5, 2.4, -0.5, 0, Math.PI * 2);
    g.ellipse(10 + sway, -17, 4, 2.2, 0.5, 0, Math.PI * 2);
    g.fill();
  }

  function drawYoungDragon(g, t) {
    var wingLift = Math.sin(t * 5.2) * 11;

    // Back wing
    g.fillStyle = '#7d3428';
    g.beginPath();
    g.moveTo(-2, -6);
    g.lineTo(-18, -22 + wingLift * 0.7);
    g.lineTo(-28, -8 + wingLift);
    g.lineTo(-10, 2);
    g.closePath();
    g.fill();

    // Tail with spade tip
    g.strokeStyle = '#993e2e';
    g.lineWidth = 4.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-10, 4);
    g.quadraticCurveTo(-24, 12, -30, 4);
    g.stroke();

    // Scaled body & warm ochre belly
    g.fillStyle = '#a84432';
    g.beginPath();
    g.ellipse(0, 2, 15, 9.5, -0.15, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#c99b5b';
    g.beginPath();
    g.ellipse(2, 6, 10, 4.5, -0.1, 0, Math.PI * 2);
    g.fill();

    // Neck & horned head
    g.fillStyle = '#a84432';
    g.beginPath();
    g.moveTo(10, -2);
    g.lineTo(22, -10);
    g.lineTo(26, -5);
    g.lineTo(14, 5);
    g.closePath();
    g.fill();

    // Horns & amber eye
    g.strokeStyle = '#d4c3a3';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(16, -9);
    g.lineTo(11, -16);
    g.stroke();
    g.fillStyle = '#e6b85c';
    g.beginPath();
    g.arc(20, -7, 1.8, 0, Math.PI * 2);
    g.fill();

    // Front leathery wing
    g.fillStyle = '#b84c37';
    g.beginPath();
    g.moveTo(-1, -4);
    g.lineTo(-14, -27 - wingLift);
    g.lineTo(4, -20 - wingLift * 0.8);
    g.lineTo(8, -2);
    g.closePath();
    g.fill();
    g.strokeStyle = '#61251c';
    g.lineWidth = 1.4;
    g.stroke();
  }

  function drawWarlock(g, t) {
    // Tall plum-and-charcoal robe
    g.fillStyle = '#331d2f';
    g.beginPath();
    g.moveTo(-15, 18);
    g.lineTo(-10, -14);
    g.lineTo(10, -14);
    g.lineTo(15, 18);
    g.closePath();
    g.fill();
    g.strokeStyle = '#1c101a';
    g.lineWidth = 1.8;
    g.stroke();

    // Iron pauldrons
    g.fillStyle = '#575a61';
    g.beginPath();
    g.ellipse(-11, -10, 6, 4.2, -0.3, 0, Math.PI * 2);
    g.ellipse(11, -10, 6, 4.2, 0.3, 0, Math.PI * 2);
    g.fill();

    // Hooded visage & horned iron crown
    g.fillStyle = '#4a2843';
    g.beginPath();
    g.arc(0, -17, 8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1e161f';
    g.beginPath();
    g.arc(1, -16, 4.8, 0, Math.PI * 2);
    g.fill();
    // Subtle ember eyes
    g.fillStyle = '#d47442';
    g.fillRect(-1.5, -17, 2, 1.8);
    g.fillRect(2.5, -17, 2, 1.8);

    // Curved horns
    g.strokeStyle = '#73767d';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-5, -22);
    g.quadraticCurveTo(-12, -28, -9, -34);
    g.moveTo(5, -22);
    g.quadraticCurveTo(12, -28, 9, -34);
    g.stroke();

    // Dark iron crozier
    var pulse = Math.sin(t * 2.5) * 1.2;
    g.strokeStyle = '#404248';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(15, 18);
    g.lineTo(16, -22);
    g.arc(12, -24, 5, 0, Math.PI * 1.35, true);
    g.stroke();

    g.fillStyle = '#994b7d';
    g.beginPath();
    g.arc(12, -23 + pulse * 0.4, 3.2, 0, Math.PI * 2);
    g.fill();
  }

  function drawGoblin(g, t) {
    // Hunched leather tunic
    g.fillStyle = '#634932';
    g.beginPath();
    g.ellipse(0, 4, 9.5, 10, 0.1, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#38291b';
    g.lineWidth = 1.4;
    g.stroke();

    // Olive skin head & pointed ears
    g.fillStyle = '#6a7d47';
    g.beginPath();
    g.moveTo(-6, -10);
    g.lineTo(-15, -14);
    g.lineTo(-7, -5);
    g.moveTo(6, -10);
    g.lineTo(15, -14);
    g.lineTo(7, -5);
    g.fill();

    g.beginPath();
    g.arc(0, -9, 6.5, 0, Math.PI * 2);
    g.fill();

    // Eyes
    g.fillStyle = '#d6ad49';
    g.fillRect(1, -11, 2.2, 2);

    // Notched iron dagger
    var jab = Math.sin(t * 4) * 1.5;
    g.fillStyle = '#8b9094';
    g.beginPath();
    g.moveTo(8, 3);
    g.lineTo(19 + jab, -2);
    g.lineTo(11, 7);
    g.closePath();
    g.fill();
  }

  function drawStoneGolem(g, t) {
    var shift = Math.sin(t * 1.6) * 1.1;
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
    drawCharacter(g, key, 1, 0, isFlying);
    staticSpriteCache[key] = c;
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

    // 2. Subtle water ripples in High graphics mode
    if (state.graphics === 'high') {
      ctx.strokeStyle = 'rgba(182, 206, 212, 0.2)';
      ctx.lineWidth = 1.4;
      var rip = Math.sin(state.elapsed * 1.8) * 6;
      ctx.beginPath();
      ctx.moveTo(748, 220 + rip);
      ctx.lineTo(766, 220 + rip);
      ctx.moveTo(752, 610 - rip);
      ctx.lineTo(772, 610 - rip);
      ctx.moveTo(454, 682 + rip * 0.4);
      ctx.lineTo(482, 682 + rip * 0.4);
      ctx.stroke();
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
    drawDeployedUnits(ctx, state);
    drawRaidElements(ctx, state);
    drawPlacementPreview(ctx, state);
    drawVillageStatus(ctx, state);
    drawDeathEffects(ctx, state);
    drawActiveEnemies(ctx, state);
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
        drawCharacter(g, foe.key, foe.facing, foe.walkPhase + foe.animSeed, flying);
        g.restore();
      } else {
        var spr = getCachedStaticSprite(foe.key, flying);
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
        if (highlightPlinth) {
          g.strokeStyle = '#f0d89e';
          g.lineWidth = 1.8;
          g.beginPath();
          g.moveTo(pad.x - 6, pad.y); g.lineTo(pad.x + 6, pad.y);
          g.moveTo(pad.x, pad.y - 4.5); g.lineTo(pad.x, pad.y + 4.5);
          g.stroke();
        }
        g.restore();
      }
    }

    // Draw placed towers & their solid range rings
    for (var t = 0; t < state.towers.length; t++) {
      var tw = state.towers[t];
      var def = RR.DATA.TOWERS[tw.key];
      if (!def) continue;
      var isSel = state.selectedUid === tw.uid;
      if (state.showAllRanges || isSel) {
        drawRangeCircle(g, tw.x, tw.y, def.stats.range, def.rangeColour, false, isSel);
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
      drawTowerArt(g, tw);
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

  function drawTowerArt(g, tw) {
    g.save();
    g.translate(tw.x, tw.y - tw.recoil * 2.5);
    // Ground shadow
    g.fillStyle = 'rgba(16, 18, 15, 0.38)';
    g.beginPath();
    g.ellipse(4, 12, 23, 10, 0, 0, Math.PI * 2);
    g.fill();

    if (tw.key === 'watchtower') {
      // Stone foundation + timber turret + ochre banner
      g.fillStyle = '#5b5e63';
      g.fillRect(-15, -4, 30, 16);
      g.strokeStyle = '#33363b';
      g.lineWidth = 1.6;
      g.strokeRect(-15, -4, 30, 16);
      g.fillStyle = '#6e4e32';
      g.fillRect(-12, -26, 24, 22);
      g.strokeStyle = '#3e2a1a';
      g.strokeRect(-12, -26, 24, 22);
      // Pitched thatch roof
      g.fillStyle = '#b59050';
      g.beginPath();
      g.moveTo(-18, -25);
      g.lineTo(0, -40);
      g.lineTo(18, -25);
      g.closePath();
      g.fill();
      g.stroke();
    } else if (tw.key === 'arcane_spire') {
      // Tall slate-stone obelisk + suspended twilight crystal
      g.fillStyle = '#4f555e';
      g.beginPath();
      g.moveTo(-15, 12);
      g.lineTo(-10, -28);
      g.lineTo(10, -28);
      g.lineTo(15, 12);
      g.closePath();
      g.fill();
      g.strokeStyle = '#2a2e36';
      g.lineWidth = 1.6;
      g.stroke();
      // Twilight blue crystal
      g.fillStyle = '#6d8fb8';
      g.beginPath();
      g.moveTo(0, -44);
      g.lineTo(7, -34);
      g.lineTo(0, -26);
      g.lineTo(-7, -34);
      g.closePath();
      g.fill();
      g.strokeStyle = '#2b3e54';
      g.stroke();
    } else {
      // Ember Brazier: stout iron furnace & glowing matte coals
      g.fillStyle = '#4d4947';
      g.beginPath();
      g.moveTo(-17, 12);
      g.lineTo(-13, -18);
      g.lineTo(13, -18);
      g.lineTo(17, 12);
      g.closePath();
      g.fill();
      g.strokeStyle = '#292625';
      g.lineWidth = 1.8;
      g.stroke();
      // Iron bowl
      g.fillStyle = '#332e2c';
      g.beginPath();
      g.ellipse(0, -18, 16, 7, 0, 0, Math.PI * 2);
      g.fill();
      // Warm coals
      g.fillStyle = '#c46233';
      g.beginPath();
      g.ellipse(0, -19, 10, 4.2, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  function drawProjectilesAndEffects(g, state) {
    var isHigh = state.graphics === 'high';
    for (var i = 0; i < state.projectiles.length; i++) {
      var pr = state.projectiles[i];
      var ang = Math.atan2(pr.ty - pr.y, pr.tx - pr.x);
      g.save();
      // Restrained motion trail in High mode
      if (isHigh && typeof pr.prevX === 'number') {
        g.strokeStyle = pr.colour;
        g.globalAlpha = 0.42;
        g.lineWidth = pr.style === 'ember_brazier' || pr.style === 'young_dragon' ? 3.5 : 2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(pr.prevX, pr.prevY);
        g.lineTo(pr.x, pr.y);
        g.stroke();
        g.globalAlpha = 1;
      }
      g.translate(pr.x, pr.y);
      g.rotate(ang);
      if (pr.style === 'watchtower' || pr.style === 'villager') {
        // Fletched wooden arrow / dart
        g.strokeStyle = '#5c3e26';
        g.lineWidth = 2;
        g.beginPath(); g.moveTo(-7, 0); g.lineTo(6, 0); g.stroke();
        g.fillStyle = '#b5b9bd';
        g.beginPath(); g.moveTo(8, 0); g.lineTo(3, -2.5); g.lineTo(3, 2.5); g.closePath(); g.fill();
      } else if (pr.style === 'ember_brazier' || pr.style === 'alchemist' || pr.style === 'young_dragon') {
        // Lobbed ember / potion flask orb
        g.fillStyle = pr.colour;
        g.strokeStyle = '#2b221c';
        g.lineWidth = 1.3;
        g.beginPath(); g.arc(0, 0, pr.style === 'ember_brazier' ? 5.2 : 4.2, 0, Math.PI * 2); g.fill(); g.stroke();
      } else {
        // Faceted arcane bolt
        g.fillStyle = pr.colour;
        g.strokeStyle = '#241f1b';
        g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(7, 0); g.lineTo(0, -3.2); g.lineTo(-5, 0); g.lineTo(0, 3.2); g.closePath(); g.fill(); g.stroke();
      }
      g.restore();
    }
    for (var f = 0; f < state.impactEffects.length; f++) {
      var fx = state.impactEffects[f];
      var t = 1 - fx.life / fx.maxLife;
      g.save();
      if (fx.type === 'chain') {
        g.globalAlpha = (1 - t) * 0.85;
        g.strokeStyle = fx.colour;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(fx.x, fx.y);
        g.lineTo((fx.x + fx.tx) * 0.5, (fx.y + fx.ty) * 0.5 - 8);
        g.lineTo(fx.tx, fx.ty);
        g.stroke();
      } else {
        g.globalAlpha = (1 - t) * 0.55;
        g.strokeStyle = fx.colour;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(fx.x, fx.y, fx.r * (0.35 + t * 0.65), 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
    }
  }

  function drawSkeleton(g, t) {
    var rattle = Math.sin(t * 4.5) * 1.1;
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

  function drawTroll(g, t) {
    var lumber = Math.sin(t * 2.2) * 1.4;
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

  function drawElementalist(g, t) {
    // Split ember-and-slate cloak
    g.fillStyle = '#7a3f29';
    g.beginPath();
    g.moveTo(-12, 16);
    g.lineTo(-9, -11);
    g.lineTo(0, -11);
    g.lineTo(0, 16);
    g.closePath();
    g.fill();
    g.fillStyle = '#365166';
    g.beginPath();
    g.moveTo(0, 16);
    g.lineTo(0, -11);
    g.lineTo(9, -11);
    g.lineTo(12, 16);
    g.closePath();
    g.fill();
    // Hooded head
    g.fillStyle = '#d4ae8e';
    g.beginPath();
    g.arc(0, -14, 5.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#4d352d';
    g.beginPath();
    g.arc(0, -15.5, 7, Math.PI * 0.92, Math.PI * 2.08);
    g.fill();
    // Orbiting ember & frost stones
    var orb = Math.sin(t * 3.2) * 3;
    g.fillStyle = '#cc7839';
    g.beginPath();
    g.arc(13, -10 + orb, 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#73a8bd';
    g.beginPath();
    g.arc(-13, -10 - orb, 4, 0, Math.PI * 2);
    g.fill();
  }

  function drawAlchemist(g, t) {
    // Heavy leather apron & olive coat
    g.fillStyle = '#4a5738';
    g.beginPath();
    g.roundRect(-11, -10, 22, 26, 5);
    g.fill();
    g.fillStyle = '#6b4c32';
    g.fillRect(-7, -8, 14, 22);
    // Head + brass goggles
    g.fillStyle = '#d4ae8e';
    g.beginPath();
    g.arc(0, -14, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#b58d43';
    g.fillRect(-5, -16, 4.5, 3.2);
    g.fillRect(0.5, -16, 4.5, 3.2);
    // Bubbling lime flask in hand
    var bob = Math.sin(t * 3.5) * 1.3;
    g.fillStyle = '#8aa849';
    g.beginPath();
    g.arc(13, -2 + bob, 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#2f3b1a';
    g.lineWidth = 1.3;
    g.stroke();
  }

  function drawVillager(g, t) {
    // Tan homespun tunic & vest
    g.fillStyle = '#a88c65';
    g.beginPath();
    g.roundRect(-9, -8, 18, 24, 4);
    g.fill();
    g.fillStyle = '#6b5139';
    g.fillRect(-8, -6, 16, 12);
    // Head & cloth cap
    g.fillStyle = '#d8b496';
    g.beginPath();
    g.arc(0, -13, 5.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#7a6348';
    g.beginPath();
    g.arc(0, -15, 6.2, Math.PI, Math.PI * 2);
    g.fill();
    // Militia wooden spear
    var sway = Math.sin(t * 2.5) * 1.2;
    g.strokeStyle = '#5c3e26';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(10, 15);
    g.lineTo(13 + sway, -18);
    g.stroke();
    g.fillStyle = '#8b9094';
    g.beginPath();
    g.moveTo(13 + sway, -24);
    g.lineTo(16 + sway, -17);
    g.lineTo(10 + sway, -17);
    g.closePath();
    g.fill();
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
      var flying = def.type === 'flying';
      var lungeX = u.facing * u.attackFlash * 5;
      var lungeY = -u.attackFlash * 3;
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
      var lvScale = 1 + ((u.level || 1) - 1) * 0.022;
      if (state.graphics === 'high') {
        g.save();
        g.translate(u.x + lungeX, u.y + lungeY);
        g.scale(lvScale, lvScale);
        drawCharacter(g, u.key, u.facing, state.elapsed + u.animSeed, flying);
        g.restore();
      } else {
        var spr = getCachedStaticSprite(u.key, flying);
        g.save();
        g.translate(u.x + lungeX, u.y + lungeY);
        g.scale(u.facing * lvScale, lvScale);
        g.drawImage(spr, -48, -52);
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
    var hx = state.hoverWorld.x;
    var hy = state.hoverWorld.y;
    var valid = RR.UNITS.canPlaceAt(state, hx, hy, state.placingUnitKey);
    drawRangeCircle(g, hx, hy, def.stats.range, valid ? def.rangeColour : '#b84b3e', false, true);
    g.save();
    g.globalAlpha = 0.72;
    g.translate(hx, hy);
    drawCharacter(g, state.placingUnitKey, 1, 0, def.type === 'flying');
    g.restore();
  }

  function drawSorceress(g, t) {
    // Floating plum-magenta gown
    g.fillStyle = '#6b3557';
    g.beginPath();
    g.moveTo(-10, 15);
    g.quadraticCurveTo(-13, -3, -6, -11);
    g.lineTo(7, -11);
    g.quadraticCurveTo(13, -3, 10, 15);
    g.closePath();
    g.fill();
    g.strokeStyle = '#381a2d';
    g.lineWidth = 1.5;
    g.stroke();
    // Head & silver circlet
    g.fillStyle = '#d9b79c';
    g.beginPath();
    g.arc(0, -15, 5.6, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#d4c8b8';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(0, -16, 6, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
    // Orbiting magenta arcane wisp
    var ox = Math.cos(t * 3.4) * 14;
    var oy = Math.sin(t * 3.4) * 5 - 8;
    g.fillStyle = '#b0568e';
    g.beginPath();
    g.arc(ox, oy, 3.8, 0, Math.PI * 2);
    g.fill();
  }

  function drawHedgeWitch(g, t) {
    // Gnarled flying broomstick
    g.strokeStyle = '#5c3e26';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-20, 10);
    g.lineTo(18, 4);
    g.stroke();
    g.fillStyle = '#a8874c';
    g.beginPath();
    g.moveTo(-18, 10);
    g.lineTo(-28, 5);
    g.lineTo(-27, 15);
    g.closePath();
    g.fill();
    // Teal cloak & pointed hat
    g.fillStyle = '#346360';
    g.beginPath();
    g.moveTo(-9, 8);
    g.lineTo(-5, -10);
    g.lineTo(7, -10);
    g.lineTo(9, 8);
    g.closePath();
    g.fill();
    g.fillStyle = '#d6b193';
    g.beginPath();
    g.arc(1, -13, 5.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2a4f4d';
    g.beginPath();
    g.ellipse(1, -16, 11, 3, -0.1, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(-6, -16);
    g.lineTo(-1, -29);
    g.lineTo(6, -16);
    g.closePath();
    g.fill();
    // Hanging herb lantern
    var sway = Math.sin(t * 3) * 1.5;
    g.fillStyle = '#73b5a4';
    g.beginPath();
    g.arc(16 + sway, 9, 3.2, 0, Math.PI * 2);
    g.fill();
  }

  function drawWraith(g, t) {
    var drift = Math.sin(t * 3.2) * 2;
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

  function drawHarpy(g, t) {
    var flap = Math.sin(t * 7.2) * 10;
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

  function drawBatSwarm(g, t) {
    var offsets = [[-10, -6, 0], [8, -9, 1.6], [0, 4, 3.1]];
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

  function drawNecromancer(g, t) {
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

  function drawGargoyle(g, t) {
    var flap = Math.sin(t * 4.8) * 8;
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

  function drawGemGolem(g, t) {
    var shift = Math.sin(t * 1.6) * 1.1;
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

  function drawEnchantress(g, t) {
    g.fillStyle = '#8c4d66';
    g.beginPath();
    g.moveTo(-11, 16); g.lineTo(-7, -11); g.lineTo(7, -11); g.lineTo(11, 16); g.closePath();
    g.fill();
    g.fillStyle = '#d9b79c';
    g.beginPath(); g.arc(0, -14, 5.5, 0, Math.PI * 2); g.fill();
    var sway = Math.sin(t * 3) * 2;
    g.fillStyle = '#d98fa9';
    g.beginPath(); g.arc(12, -10 + sway, 4, 0, Math.PI * 2); g.fill();
  }

  function drawRunesmith(g, t) {
    g.fillStyle = '#4a535c';
    g.beginPath(); g.roundRect(-12, -9, 24, 25, 4); g.fill();
    g.fillStyle = '#6b4c32';
    g.fillRect(-8, -6, 16, 18);
    g.fillStyle = '#d4ae8e';
    g.beginPath(); g.arc(0, -13, 6, 0, Math.PI * 2); g.fill();
    // Runic hammer
    var swing = Math.sin(t * 2.4) * 1.5;
    g.strokeStyle = '#5c3e26'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(11, 14); g.lineTo(14 + swing, -14); g.stroke();
    g.fillStyle = '#4e9ba1';
    g.fillRect(9 + swing, -18, 11, 7);
  }

  function drawSeer(g, t) {
    g.fillStyle = '#b8b1a2';
    g.beginPath();
    g.moveTo(-12, 16); g.lineTo(-8, -11); g.lineTo(8, -11); g.lineTo(12, 16); g.closePath();
    g.fill();
    g.fillStyle = '#d4ae8e';
    g.beginPath(); g.arc(0, -14, 5.4, 0, Math.PI * 2); g.fill();
    // Floating eye-orb
    var bob = Math.sin(t * 2.8) * 2.2;
    g.fillStyle = '#e6e0d3';
    g.beginPath(); g.arc(13, -14 + bob, 4.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#344c63';
    g.beginPath(); g.arc(13, -14 + bob, 2, 0, Math.PI * 2); g.fill();
  }

  function drawExorcist(g, t) {
    g.fillStyle = '#454036';
    g.beginPath();
    g.moveTo(-11, 16); g.lineTo(-8, -11); g.lineTo(8, -11); g.lineTo(11, 16); g.closePath();
    g.fill();
    g.strokeStyle = '#d1c77f'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -9); g.lineTo(0, 14); g.stroke();
    g.fillStyle = '#d6b193';
    g.beginPath(); g.arc(0, -14, 5.4, 0, Math.PI * 2); g.fill();
    // Sanctified bronze bell
    var ring = Math.sin(t * 4) * 1.4;
    g.fillStyle = '#d1c77f';
    g.beginPath(); g.arc(12 + ring, -6, 4.5, Math.PI, 0); g.lineTo(16 + ring, 0); g.lineTo(8 + ring, 0); g.closePath(); g.fill();
  }

  function drawSummoner(g, t) {
    g.fillStyle = '#4d3b66';
    g.beginPath();
    g.moveTo(-12, 16); g.lineTo(-8, -12); g.lineTo(8, -12); g.lineTo(12, 16); g.closePath();
    g.fill();
    g.fillStyle = '#d4ae8e';
    g.beginPath(); g.arc(0, -15, 5.5, 0, Math.PI * 2); g.fill();
    // Violet spirit lantern
    var bob = Math.sin(t * 3) * 1.8;
    g.fillStyle = '#8e70bd';
    g.beginPath(); g.arc(13, -10 + bob, 4.2, 0, Math.PI * 2); g.fill();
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

  function drawHag(g, t) {
    g.fillStyle = '#3e472c';
    g.beginPath(); g.moveTo(-12, 16); g.quadraticCurveTo(-13, -4, -5, -11); g.lineTo(7, -11); g.lineTo(12, 16); g.closePath(); g.fill();
    g.fillStyle = '#7c8a62';
    g.beginPath(); g.arc(1, -13, 5.5, 0, Math.PI * 2); g.fill();
    var bub = Math.sin(t * 4) * 1.4;
    g.fillStyle = '#7d9646';
    g.beginPath(); g.arc(12, 2 + bub, 5, 0, Math.PI * 2); g.fill();
  }

  function drawHexer(g, t) {
    g.fillStyle = '#4f342d';
    g.beginPath(); g.moveTo(-11, 16); g.lineTo(-8, -11); g.lineTo(8, -11); g.lineTo(11, 16); g.closePath(); g.fill();
    g.fillStyle = '#c9b8a3';
    g.beginPath(); g.arc(0, -14, 5.5, 0, Math.PI * 2); g.fill();
    var rot = Math.sin(t * 3.2) * 2;
    g.strokeStyle = '#8f5d52'; g.lineWidth = 2;
    g.beginPath(); g.arc(13, -8 + rot, 5, 0, Math.PI * 2); g.stroke();
  }

  function drawIllusionist(g, t) {
    g.fillStyle = '#3c4b69';
    g.beginPath(); g.moveTo(-11, 16); g.lineTo(-7, -11); g.lineTo(7, -11); g.lineTo(11, 16); g.closePath(); g.fill();
    g.fillStyle = '#d4c2b2';
    g.beginPath(); g.arc(0, -14, 5.5, 0, Math.PI * 2); g.fill();
    var shim = Math.sin(t * 4.5) * 3;
    g.strokeStyle = '#8fa6cc'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, -4, 14 + shim * 0.4, 0, Math.PI * 2); g.stroke();
  }

  function drawElderDragon(g, t) {
    var wing = Math.sin(t * 3.8) * 14;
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
      // Subtle matte dust ring
      g.save();
      g.globalAlpha = Math.max(0, (1 - t) * 0.32);
      g.strokeStyle = '#c9bda5';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(d.x, d.y + 12, 10 + t * 18, 5 + t * 8, 0, 0, Math.PI * 2);
      g.stroke();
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
    drawCharacter(g, key, 1, 0, isFlying);
    var url = c.toDataURL('image/png');
    portraitCache[key] = url;
    return url;
  }

  function drawLoreDetails(g, key, t) {
    var p = 0.5 + 0.5 * Math.sin(t * 3.4);
    g.save();
    if (key === 'archmage' || key === 'sorceress') {
      // Orbiting arcane sigil ring
      g.strokeStyle = 'rgba(130, 178, 224, ' + (0.28 + p * 0.25).toFixed(2) + ')';
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(0, -14, 17 + p * 2, 0, Math.PI * 2); g.stroke();
    } else if (key === 'druid' || key === 'hedge_witch') {
      // Verdant moss-and-leaf ground circle
      g.fillStyle = 'rgba(84, 148, 88, ' + (0.16 + p * 0.12).toFixed(2) + ')';
      g.beginPath(); g.ellipse(0, 14, 17, 6, 0, 0, Math.PI * 2); g.fill();
    } else if (key === 'elementalist' || key === 'young_dragon' || key === 'runesmith') {
      // Forged ember / rune ground halo
      g.strokeStyle = 'rgba(212, 124, 66, ' + (0.26 + p * 0.22).toFixed(2) + ')';
      g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(0, 14, 16, 6, 0, 0, Math.PI * 2); g.stroke();
    } else if (key === 'exorcist' || key === 'seer') {
      // Sanctified / astral halo behind shoulders
      g.strokeStyle = 'rgba(224, 212, 148, ' + (0.3 + p * 0.22).toFixed(2) + ')';
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(0, -13, 13, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
  }

  function drawBlightStalker(g, t) {
    var stride = Math.sin(t * 7) * 3;
    g.fillStyle = '#2d3b26';
    g.beginPath(); g.moveTo(-13, 14); g.lineTo(-5, -10); g.lineTo(10, -8); g.lineTo(13, 14); g.closePath(); g.fill();
    g.fillStyle = '#587338';
    g.beginPath(); g.arc(4, -12, 5.5, 0, Math.PI * 2); g.fill();
    // Twin venom daggers
    g.strokeStyle = '#9ed45b'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(9, 2 + stride); g.lineTo(18, -4 + stride); g.stroke();
  }

  function drawCinderWyvern(g, t) {
    var wing = Math.sin(t * 5) * 10;
    g.fillStyle = '#5e2b1d';
    g.beginPath(); g.moveTo(-2, -4); g.lineTo(-24, -26 - wing); g.lineTo(4, -18 - wing * 0.6); g.lineTo(10, 0); g.closePath(); g.fill();
    g.fillStyle = '#8f3e24';
    g.beginPath(); g.ellipse(0, 2, 16, 9, -0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e09a48';
    g.beginPath(); g.arc(17, -4, 4.5, 0, Math.PI * 2); g.fill();
  }

  function drawDreadKnight(g, t) {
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

  function drawVoidSovereign(g, t) {
    var bob = Math.sin(t * 3) * 3;
    g.strokeStyle = '#8b5cb8'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(0, -4 + bob, 24, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#281b38';
    g.beginPath(); g.moveTo(-18, 20); g.lineTo(-10, -18 + bob); g.lineTo(10, -18 + bob); g.lineTo(18, 20); g.closePath(); g.fill();
    // Crown of obsidian horns
    g.fillStyle = '#c49ee8';
    g.beginPath(); g.moveTo(-8, -20 + bob); g.lineTo(-12, -31 + bob); g.lineTo(-3, -22 + bob); g.lineTo(0, -33 + bob); g.lineTo(3, -22 + bob); g.lineTo(12, -31 + bob); g.lineTo(8, -20 + bob); g.closePath(); g.fill();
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