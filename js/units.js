(function (RR) {
  'use strict';

  /* === ANCHOR: UNITS_CORE === */
  function getDefinition(key) {
    return RR.DATA.UNITS[key] || null;
  }

  function listAll() {
    return Object.keys(RR.DATA.UNITS).map(function (k) {
      return RR.DATA.UNITS[k];
    });
  }

  var GROUND_ROSTER = ['villager', 'druid', 'alchemist', 'archmage', 'elementalist', 'hedge_witch', 'sorceress', 'young_dragon'];

  function getDeployableGroundKeys() {
    return GROUND_ROSTER.slice();
  }

  function canPlaceAt(state, x, y, unitKey) {
    var W = RR.DATA.WORLD.width;
    var H = RR.DATA.WORLD.height;
    if (x < 240 || x > W - 210 || y < 120 || y > H - 110) return false;
    var def = unitKey ? getDefinition(unitKey) : null;
    var isFlying = def && def.type === 'flying';
    // Ground units avoid river channel (except near bridge); flying units hover freely
    if (!isFlying && Math.abs(x - 760) < 42 && Math.abs(y - 480) > 48) return false;
    // Avoid overlapping existing towers or deployed units
    for (var i = 0; i < state.towers.length; i++) {
      if (RR.COMBAT.distance(x, y, state.towers[i].x, state.towers[i].y) < 38) return false;
    }
    for (var j = 0; j < state.deployedUnits.length; j++) {
      if (RR.COMBAT.distance(x, y, state.deployedUnits[j].x, state.deployedUnits[j].y) < 34) return false;
    }
    return true;
  }

  function deploy(state, unitKey, x, y) {
    var def = getDefinition(unitKey);
    if (!def || !canPlaceAt(state, x, y, unitKey)) return null;
    if (!RR.ECONOMY.spend(state, def.cost)) return null;
    var unit = {
      uid: 'unit_' + state.nextEntityId++,
      kind: 'unit',
      faction: 'ally',
      key: unitKey,
      x: x,
      y: y,
      facing: 1,
      level: 1,
      hp: def.stats.hp,
      maxHp: def.stats.hp,
      cooldown: 0,
      priority: 'first',
      animSeed: Math.random() * 6.28,
      attackFlash: 0,
      elementNext: 'fire',
      shotCount: 0,
      totalGoldSpent: def.cost.gold || 0,
      roleMode: unitKey === 'villager' ? 'militia' : null,
      harvestTimer: unitKey === 'villager' ? 6.0 : 7.0,
      isActive: true
    };
    state.deployedUnits.push(unit);
    state.placingUnitKey = null;
    state.selectedUid = unit.uid;
    RR.AUDIO.playUiClick(470);
    return unit;
  }

  function dismiss(state, uid) {
    for (var i = 0; i < state.deployedUnits.length; i++) {
      if (state.deployedUnits[i].uid === uid) {
        var spent = state.deployedUnits[i].totalGoldSpent || 0;
        if (spent > 0) {
          RR.ECONOMY.earn(state, { gold: Math.round(spent * 0.7) });
        }
        state.deployedUnits.splice(i, 1);
        if (state.selectedUid === uid) state.selectedUid = null;
        RR.AUDIO.playUiClick(240);
        return true;
      }
    }
    return false;
  }

  function getStatsAtLevel(unitKey, level) {
    var def = getDefinition(unitKey);
    if (!def) return null;
    var cfg = RR.DATA.UPGRADES;
    var lv = Math.max(1, Math.min(cfg.maxLevel, level || 1));
    var idx = lv - 1;
    return {
      hp: Math.round(def.stats.hp * cfg.hpMult[idx]),
      damage: Math.round(def.stats.damage * cfg.damageMult[idx]),
      range: Math.round(def.stats.range + cfg.rangeAdd[idx] + (unitKey === 'villager' && lv >= 3 ? 20 : 0)),
      attackSpeed: Number((def.stats.attackSpeed * cfg.speedMult[idx]).toFixed(2)),
      armour: def.stats.armour + Math.floor(idx * 0.8)
    };
  }

  function getUpgradeCost(unitKey, nextLevel) {
    var def = getDefinition(unitKey);
    var cfg = RR.DATA.UPGRADES;
    if (!def || nextLevel > cfg.maxLevel) return null;
    var row = cfg.costs[nextLevel];
    if (!row) return null;
    return {
      gold: Math.round((def.cost.gold || 60) * row.goldMult),
      nectar: row.nectar,
      diamonds: row.diamonds
    };
  }

  function getMilestoneText(unitKey, level) {
    var map = RR.DATA.UPGRADES.milestones[unitKey];
    if (!map) return '';
    if (level < 3) return 'Lv 3 Unlock: ' + map[3];
    if (level < 5) return 'Lv 5 Unlock: ' + map[5];
    if (level < 8) return 'Lv 8 Ultimate: ' + map[8];
    return 'Ascended Ultimate Active: ' + map[8];
  }

  function upgrade(state, uid) {
    for (var i = 0; i < state.deployedUnits.length; i++) {
      var u = state.deployedUnits[i];
      if (u.uid !== uid) continue;
      var nextLv = (u.level || 1) + 1;
      if (nextLv > RR.DATA.UPGRADES.maxLevel) return false;
      var cost = getUpgradeCost(u.key, nextLv);
      if (!cost || !RR.ECONOMY.spend(state, cost)) return false;
      u.level = nextLv;
      u.totalGoldSpent = (u.totalGoldSpent || 0) + (cost.gold || 0);
      var st = getStatsAtLevel(u.key, u.level);
      u.maxHp = st.hp;
      u.hp = st.hp;
      state.floatingTexts.push({
        x: u.x,
        y: u.y - 34,
        text: nextLv === 8 ? 'ASCENDED LV 8!' : 'Level ' + nextLv + '!',
        colour: nextLv === 8 ? '#f0d27a' : '#d9c598',
        life: 1.4,
        maxLife: 1.4
      });
      RR.AUDIO.playUiClick(nextLv === 8 ? 640 : 520);
      return true;
    }
    return false;
  }

  function pickUnitTarget(unit, def, enemies) {
    var best = null;
    var bestScore = -Infinity;
    for (var i = 0; i < enemies.length; i++) {
      var foe = enemies[i];
      if (foe.hp <= 0) continue;
      var fDef = RR.STATE.getEntityDef(foe);
      if (!fDef || !RR.COMBAT.canTarget(def.targetType, fDef.type)) continue;
      var dist = RR.COMBAT.distance(unit.x, unit.y, foe.x, foe.y);
      var uStats = getStatsAtLevel(unit.key, unit.level);
      if (dist > uStats.range) continue;
      var score = 0;
      if (unit.priority === 'strongest') {
        score = foe.hp;
      } else if (unit.priority === 'closest') {
        score = -dist;
      } else {
        score = foe.waypointIndex * 1000 - dist * 0.1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = foe;
      }
    }
    return best;
  }

  function update(state, dt) {
    /* === ANCHOR: UNITS_UPDATE === */
    for (var i = 0; i < state.deployedUnits.length; i++) {
      var u = state.deployedUnits[i];
      var def = getDefinition(u.key);
      if (!def) continue;
      if (u.curseTimer > 0) u.curseTimer = Math.max(0, u.curseTimer - dt);
      if (u.cooldown > 0) u.cooldown -= dt * (u.curseTimer > 0 ? 0.55 : 1);
      if (u.attackFlash > 0) u.attackFlash = Math.max(0, u.attackFlash - dt * 4);
      if (u.key === 'villager' && u.roleMode === 'worker') continue;
      if (u.cooldown <= 0 && state.activeEnemies.length > 0) {
        var target = pickUnitTarget(u, def, state.activeEnemies);
        if (target) {
          var lv = u.level || 1;
          var st = getStatsAtLevel(u.key, lv);
          u.shotCount = (u.shotCount || 0) + 1;
          var isUlt = lv >= 8 && u.shotCount % 4 === 0;
          u.facing = target.x < u.x ? -1 : 1;
          u.cooldown = 1 / st.attackSpeed;
          u.attackFlash = 1;
          var baseSplash = u.key === 'alchemist' ? (lv >= 3 ? 70 : 54) : (u.key === 'young_dragon' ? (lv >= 3 ? 86 : 68) : 0);
          if (u.key === 'archmage' && lv >= 3) baseSplash = Math.max(baseSplash, 32);
          if (u.key === 'elementalist' && lv >= 3) baseSplash = Math.max(baseSplash, 46);
          if (isUlt) baseSplash = Math.max(baseSplash + 24, 64);
          var chainCnt = u.key === 'sorceress' ? (lv >= 8 ? 5 : (lv >= 5 ? 4 : (lv >= 3 ? 3 : 2))) : 0;
          var proj = {
            x: u.x,
            y: u.y - 14,
            targetUid: target.uid,
            tx: target.x,
            ty: target.y,
            speed: u.key === 'villager' ? 520 : (u.key === 'sorceress' ? 430 : 365),
            damage: isUlt ? Math.round(st.damage * 1.65) : st.damage,
            splash: baseSplash,
            splashAll: u.key === 'young_dragon' || isUlt,
            chainCount: chainCnt,
            pierceArmour: u.key === 'archmage' || u.key === 'elementalist' || u.key === 'sorceress' || u.key === 'hedge_witch' || u.key === 'young_dragon' || (u.key === 'villager' && lv >= 3),
            slow: u.key === 'druid' ? (lv >= 3 ? 3.2 : 2.2) : (u.key === 'archmage' && lv >= 5 ? 1.0 : 0),
            armourShred: u.key === 'alchemist' ? (lv >= 5 ? 9 : 5) : (u.key === 'young_dragon' && lv >= 5 ? 5 : 0),
            element: u.key === 'young_dragon' ? 'fire' : null,
            colour: isUlt ? '#ebd07c' : def.rangeColour,
            style: u.key
          };
          if (isUlt) {
            state.floatingTexts.push({
              x: u.x, y: u.y - 30, text: 'Ultimate!', colour: '#f0d27a', life: 0.85, maxLife: 0.85
            });
          }
          // Hedge Witch & Lv 5 Druid mend nearby allies (and Lv 5 Hedge Witch cleanses curses)
          if (u.key === 'hedge_witch' || (u.key === 'druid' && lv >= 5)) {
            var healAmt = u.key === 'hedge_witch' ? (lv >= 3 ? 30 : 18) : 14;
            var allies = state.deployedUnits.concat(state.towers);
            for (var h = 0; h < allies.length; h++) {
              var ally = allies[h];
              if (RR.COMBAT.distance(u.x, u.y, ally.x, ally.y) <= st.range) {
                if (ally.hp < ally.maxHp) ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
                if (u.key === 'hedge_witch' && lv >= 5 && ally.curseTimer > 0) ally.curseTimer = 0;
              }
            }
          }
          if (u.key === 'elementalist') {
            proj.element = u.elementNext;
            proj.colour = u.elementNext === 'fire' ? '#cc7839' : '#6ea4b8';
            u.elementNext = u.elementNext === 'fire' ? 'frost' : 'fire';
          }
          state.projectiles.push(proj);
          RR.AUDIO.playUiClick(u.key === 'archmage' ? 510 : (u.key === 'alchemist' ? 280 : 390));
        }
      }
    }
  }

  RR.UNITS = {
    getDefinition: getDefinition,
    listAll: listAll,
    getDeployableGroundKeys: getDeployableGroundKeys,
    canPlaceAt: canPlaceAt,
    getStatsAtLevel: getStatsAtLevel,
    getUpgradeCost: getUpgradeCost,
    getMilestoneText: getMilestoneText,
    upgrade: upgrade,
    deploy: deploy,
    dismiss: dismiss,
    update: update
  };
})(window.RR = window.RR || {});