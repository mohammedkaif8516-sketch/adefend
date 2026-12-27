(function (RR) {
  'use strict';

  /* === ANCHOR: RUNES_CORE === */
  var RUNE_TYPES = {
    circle: { id: 'circle', name: 'Ward Circle' },
    zigzag: { id: 'zigzag', name: 'Lightning Zigzag' },
    triangle: { id: 'triangle', name: 'Ember Triangle' },
    line: { id: 'line', name: 'Frost Wall' }
  };

  function init(state) {
    state.runeCooldowns = { circle: 0, zigzag: 0, triangle: 0, line: 0 };
    state.activeRuneZones = [];
    state.runeStroke = [];
  }

  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    var lenSq = dx * dx + dy * dy;
    if (lenSq < 1) return RR.COMBAT.distance(px, py, ax, ay);
    var t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    return RR.COMBAT.distance(px, py, ax + t * dx, ay + t * dy);
  }

  function recognizeStroke(points, durationMs) {
    if (!points || points.length < 4) return null;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    var totalLen = 0;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (i > 0) {
        totalLen += RR.COMBAT.distance(points[i - 1].x, points[i - 1].y, p.x, p.y);
      }
    }
    if (totalLen < 35) return null;

    var first = points[0];
    var last = points[points.length - 1];
    var endDist = RR.COMBAT.distance(first.x, first.y, last.x, last.y);
    var boxW = Math.max(1, maxX - minX);
    var boxH = Math.max(1, maxY - minY);
    var diag = Math.sqrt(boxW * boxW + boxH * boxH);
    var cx = (minX + maxX) * 0.5;
    var cy = (minY + maxY) * 0.5;

    // Count sharp direction changes (corners) along sampled segments
    var corners = 0;
    var step = Math.max(1, Math.floor(points.length / 18));
    var prevAng = null;
    for (var s = step; s < points.length; s += step) {
      var dx = points[s].x - points[s - step].x;
      var dy = points[s].y - points[s - step].y;
      if (dx * dx + dy * dy < 16) continue;
      var ang = Math.atan2(dy, dx);
      if (prevAng !== null) {
        var diff = Math.abs(ang - prevAng);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff > 0.95) corners++;
      }
      prevAng = ang;
    }

    var closed = endDist < Math.max(48, diag * 0.42);
    var straightness = endDist / totalLen;
    var type = 'line';
    var neatness = 0.7;

    if (straightness > 0.84) {
      type = 'line';
      neatness = Math.min(1, straightness);
    } else if (closed) {
      // Distinguish circle (smooth radius) vs triangle (2-4 sharp corners)
      var avgR = 0;
      for (var r = 0; r < points.length; r++) {
        avgR += RR.COMBAT.distance(points[r].x, points[r].y, cx, cy);
      }
      avgR /= points.length;
      var variance = 0;
      for (var v = 0; v < points.length; v++) {
        var dr = RR.COMBAT.distance(points[v].x, points[v].y, cx, cy) - avgR;
        variance += dr * dr;
      }
      var relStd = avgR > 1 ? Math.sqrt(variance / points.length) / avgR : 1;
      if (corners >= 2 && relStd > 0.16) {
        type = 'triangle';
        neatness = Math.max(0.55, 1 - Math.abs(corners - 3) * 0.15);
      } else {
        type = 'circle';
        neatness = Math.max(0.55, 1 - relStd * 1.4);
      }
    } else if (corners >= 2) {
      type = 'zigzag';
      neatness = Math.min(1, 0.65 + Math.min(3, corners) * 0.12);
    } else {
      type = 'line';
      neatness = Math.max(0.5, straightness);
    }

    // Faster, neater strokes yield 0.85x .. 1.55x spell power
    var speedScore = durationMs < 650 ? 1.0 : (durationMs < 1300 ? 0.78 : 0.55);
    var quality = Number((0.85 + neatness * 0.42 + speedScore * 0.28).toFixed(2));
    return { type: type, x: cx, y: cy, quality: Math.min(1.55, quality), first: first, last: last };
  }

  function castRune(state, type, x, y, quality, endpoints) {
    var cfg = RR.DATA.RUNES[type];
    if (!cfg) return false;
    if (state.runeCooldowns[type] > 0) {
      state.toast.text = cfg.name + ' recharging (' + Math.ceil(state.runeCooldowns[type]) + 's)';
      state.toast.timer = 1.6;
      RR.AUDIO.playUiClick(190);
      RR.UI.sync(state);
      return false;
    }
    var q = quality || 1.0;
    /* EPIC1_HIGHWATCH_CD */
    /* EPIC3_TEMPEST_RUNES */
    var hwLv = (state.villageLevels && state.villageLevels.highwatch) || 1;
    var tempestMult = (state.realmEvent && state.realmEvent.id === 'arcane_tempest') ? 0.5 : 1.0;
    state.runeCooldowns[type] = Number((cfg.cooldown * Math.max(0.6, 1 - (hwLv - 1) * 0.08) * tempestMult).toFixed(2));

    if (type === 'circle') {
      // Ward: heal & cleanse allies + create protective ward ring
      var rad = cfg.radius * (0.9 + q * 0.12);
      var heal = Math.round(cfg.heal * q);
      var allies = state.deployedUnits.concat(state.towers);
      for (var i = 0; i < allies.length; i++) {
        if (RR.COMBAT.distance(x, y, allies[i].x, allies[i].y) <= rad) {
          if (allies[i].hp < allies[i].maxHp) allies[i].hp = Math.min(allies[i].maxHp, allies[i].hp + heal);
          allies[i].curseTimer = 0;
        }
      }
      state.activeRuneZones.push({
        type: 'ward', x: x, y: y, radius: rad, life: cfg.duration * q, maxLife: cfg.duration * q, colour: cfg.colour
      });
      RR.AUDIO.playUiClick(520);
    } else if (type === 'zigzag') {
      // Lightning: strike up to maxTargets foes near (x, y) with chain arcs
      var dmg = Math.round(cfg.damage * q);
      var hits = [];
      for (var e = 0; e < state.activeEnemies.length; e++) {
        var foe = state.activeEnemies[e];
        if (foe.hp <= 0) continue;
        var d = RR.COMBAT.distance(x, y, foe.x, foe.y);
        if (d <= cfg.radius * 1.2) hits.push({ foe: foe, dist: d });
      }
      hits.sort(function (a, b) { return a.dist - b.dist; });
      var prevX = x, prevY = y - 60;
      for (var h = 0; h < Math.min(cfg.maxTargets, hits.length); h++) {
        var target = hits[h].foe;
        /* EPIC4_RUNE_SHATTER */
        if (target.barrierHp > 0) {
          target.barrierHp = Math.max(0, target.barrierHp - Math.round(dmg * 2.5));
          if (target.barrierHp <= 0) {
            target.slowTimer = Math.max(target.slowTimer || 0, 2.5);
            state.floatingTexts.push({ x: target.x, y: target.y - 46, text: 'BARRIER SHATTERED!', colour: '#f0d890', life: 1.4, maxLife: 1.4 });
          }
        } else {
          target.hp = Math.max(0, target.hp - dmg);
        }
        target.hitFlash = 0.22;
        state.impactEffects.push({
          type: 'chain', x: prevX, y: prevY, tx: target.x, ty: target.y - 8, colour: cfg.colour, life: 0.3, maxLife: 0.3
        });
        prevX = target.x;
        prevY = target.y - 8;
      }
      state.activeRuneZones.push({
        type: 'lightning_rune',
        x: x,
        y: y,
        radius: cfg.radius * 0.85,
        damage: Math.round(dmg * 0.45),
        tickTimer: 1.0,
        life: 4.5 * q,
        maxLife: 4.5 * q,
        colour: cfg.colour
      });
      state.impactEffects.push({ x: x, y: y, r: 64, colour: cfg.colour, life: 0.28, maxLife: 0.28 });
      RR.AUDIO.playUiClick(620);
    } else if (type === 'triangle') {
      // Fire: ember blast + burn
      var fRad = cfg.radius * (0.9 + q * 0.14);
      var fDmg = Math.round(cfg.damage * q);
      for (var f = 0; f < state.activeEnemies.length; f++) {
        var en = state.activeEnemies[f];
        if (en.hp <= 0) continue;
        if (RR.COMBAT.distance(x, y, en.x, en.y) <= fRad) {
          if (en.barrierHp > 0) {
            en.barrierHp = Math.max(0, en.barrierHp - Math.round(fDmg * 2.5));
            if (en.barrierHp <= 0) {
              en.slowTimer = Math.max(en.slowTimer || 0, 2.5);
              state.floatingTexts.push({ x: en.x, y: en.y - 46, text: 'BARRIER SHATTERED!', colour: '#f0d890', life: 1.4, maxLife: 1.4 });
            }
          } else {
            en.hp = Math.max(0, en.hp - fDmg);
          }
          en.burnTimer = Math.max(en.burnTimer || 0, cfg.burnDuration * q);
          en.hitFlash = 0.24;
        }
      }
      state.activeRuneZones.push({
        type: 'fire_rune',
        x: x,
        y: y,
        radius: fRad * 0.78,
        dps: Math.round(24 * q),
        tickTimer: 0.7,
        life: 5.0 * q,
        maxLife: 5.0 * q,
        colour: cfg.colour
      });
      state.impactEffects.push({ x: x, y: y, r: fRad, colour: cfg.colour, life: 0.38, maxLife: 0.38 });
      RR.AUDIO.playUiClick(240);
    } else if (type === 'line') {
      // Frost Wall: barrier along stroke (or vertical bar on tap)
      var ax = endpoints ? endpoints.first.x : x;
      var ay = endpoints ? endpoints.first.y : y - cfg.length * 0.5;
      var bx = endpoints ? endpoints.last.x : x;
      var by = endpoints ? endpoints.last.y : y + cfg.length * 0.5;
      state.activeRuneZones.push({
        type: 'frost_wall', ax: ax, ay: ay, bx: bx, by: by, dps: cfg.dps * q, life: cfg.duration * q, maxLife: cfg.duration * q, colour: cfg.colour
      });
      RR.AUDIO.playUiClick(440);
    }

    /* EPIC6_HOURGLASS_RELIC */
    if (state.relics && state.relics.runic_hourglass && state.activeRuneZones.length > 0) {
      var zLast = state.activeRuneZones[state.activeRuneZones.length - 1];
      zLast.life = Number((zLast.life * 1.35).toFixed(2));
      zLast.maxLife = Number((zLast.maxLife * 1.35).toFixed(2));
    }
    state.floatingTexts.push({
      x: x,
      y: y - 24,
      text: cfg.name + (q > 1.05 ? ' (' + q.toFixed(1) + 'x!)' : ''),
      colour: cfg.colour,
      life: 1.3,
      maxLife: 1.3
    });
    if (state.records) {
      state.records.runesCast++;
      state.records.daily.runesCast++;
    }
    RR.UI.sync(state);
    return true;
  }

  function finishStroke(state) {
    var pts = state.runeStroke;
    var dur = performance.now() - state.runeStartTime;
    state.runeStroke = [];
    var res = recognizeStroke(pts, dur);
    if (!res) return false;
    return castRune(state, res.type, res.x, res.y, res.quality, { first: res.first, last: res.last });
  }

  function update(state, dt) {
    var cdKeys = Object.keys(state.runeCooldowns);
    var cdChanged = false;
    for (var i = 0; i < cdKeys.length; i++) {
      var k = cdKeys[i];
      if (state.runeCooldowns[k] > 0) {
        var prev = Math.ceil(state.runeCooldowns[k]);
        state.runeCooldowns[k] = Math.max(0, state.runeCooldowns[k] - dt);
        if (Math.ceil(state.runeCooldowns[k]) !== prev) cdChanged = true;
      }
    }
    var alive = [];
    for (var z = 0; z < state.activeRuneZones.length; z++) {
      var zone = state.activeRuneZones[z];
      zone.life -= dt;
      if (zone.life <= 0) continue;
      if (zone.type === 'frost_wall') {
        for (var e = 0; e < state.activeEnemies.length; e++) {
          var foe = state.activeEnemies[e];
          if (foe.hp <= 0) continue;
          if (pointToSegmentDist(foe.x, foe.y, zone.ax, zone.ay, zone.bx, zone.by) <= 28) {
            foe.slowTimer = Math.max(foe.slowTimer || 0, 1.2);
            foe.frostTimer = Math.max(foe.frostTimer || 0, 1.5);
            foe.hp = Math.max(0, foe.hp - zone.dps * dt);
          }
        }
      } else if (zone.type === 'ward') {
        for (var w = 0; w < state.activeEnemies.length; w++) {
          var wf = state.activeEnemies[w];
          if (RR.COMBAT.distance(zone.x, zone.y, wf.x, wf.y) <= zone.radius) {
            wf.slowTimer = Math.max(wf.slowTimer || 0, 0.6);
          }
        }
        zone.healTick = (typeof zone.healTick === 'number' ? zone.healTick : 1.1) - dt;
        if (zone.healTick <= 0) {
          zone.healTick = 1.2;
          var allies = state.deployedUnits.concat(state.towers);
          for (var a = 0; a < allies.length; a++) {
            if (RR.COMBAT.distance(zone.x, zone.y, allies[a].x, allies[a].y) <= zone.radius) {
              if (allies[a].hp < allies[a].maxHp) allies[a].hp = Math.min(allies[a].maxHp, allies[a].hp + 12);
              allies[a].curseTimer = 0;
            }
          }
        }
      } else if (zone.type === 'lightning_rune') {
        zone.tickTimer -= dt;
        if (zone.tickTimer <= 0) {
          zone.tickTimer = 1.1;
          var nearest = null;
          var bestD = zone.radius;
          for (var le = 0; le < state.activeEnemies.length; le++) {
            var lf = state.activeEnemies[le];
            if (lf.hp <= 0) continue;
            var ld = RR.COMBAT.distance(zone.x, zone.y, lf.x, lf.y);
            if (ld <= bestD) {
              bestD = ld;
              nearest = lf;
            }
          }
          if (nearest) {
            nearest.hp = Math.max(0, nearest.hp - zone.damage);
            nearest.hitFlash = 0.2;
            state.impactEffects.push({
              type: 'chain', x: zone.x, y: zone.y, tx: nearest.x, ty: nearest.y - 8, colour: zone.colour, life: 0.25, maxLife: 0.25
            });
          }
        }
      } else if (zone.type === 'fire_rune') {
        zone.tickTimer -= dt;
        if (zone.tickTimer <= 0) {
          zone.tickTimer = 0.75;
          var burnedAny = false;
          for (var fe = 0; fe < state.activeEnemies.length; fe++) {
            var ff = state.activeEnemies[fe];
            if (ff.hp <= 0) continue;
            if (RR.COMBAT.distance(zone.x, zone.y, ff.x, ff.y) <= zone.radius) {
              ff.hp = Math.max(0, ff.hp - Math.round(zone.dps * 0.75));
              ff.burnTimer = Math.max(ff.burnTimer || 0, 2.5);
              ff.hitFlash = 0.16;
              burnedAny = true;
            }
          }
          if (burnedAny) {
            state.impactEffects.push({ x: zone.x, y: zone.y, r: zone.radius, colour: zone.colour, life: 0.28, maxLife: 0.28 });
          }
        }
      }
      alive.push(zone);
    }
    state.activeRuneZones = alive;
    if (cdChanged) RR.UI.sync(state);
  }

  RR.RUNES = {
    RUNE_TYPES: RUNE_TYPES,
    init: init,
    recognizeStroke: recognizeStroke,
    castRune: castRune,
    finishStroke: finishStroke,
    update: update
  };
})(window.RR = window.RR || {});