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
        var def = getDefinition(state.deployedUnits[i].key);
        if (def && def.cost) {
          RR.ECONOMY.earn(state, { gold: Math.round((def.cost.gold || 0) * 0.7) });
        }
        state.deployedUnits.splice(i, 1);
        if (state.selectedUid === uid) state.selectedUid = null;
        RR.AUDIO.playUiClick(240);
        return true;
      }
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
      if (dist > def.stats.range) continue;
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
      if (u.cooldown <= 0 && state.activeEnemies.length > 0) {
        var target = pickUnitTarget(u, def, state.activeEnemies);
        if (target) {
          u.facing = target.x < u.x ? -1 : 1;
          u.cooldown = 1 / def.stats.attackSpeed;
          u.attackFlash = 1;
          var proj = {
            x: u.x,
            y: u.y - 14,
            targetUid: target.uid,
            tx: target.x,
            ty: target.y,
            speed: u.key === 'villager' ? 520 : (u.key === 'sorceress' ? 430 : 350),
            damage: def.stats.damage,
            splash: u.key === 'alchemist' ? 54 : (u.key === 'young_dragon' ? 68 : 0),
            splashAll: u.key === 'young_dragon',
            chainCount: u.key === 'sorceress' ? 2 : 0,
            pierceArmour: u.key === 'archmage' || u.key === 'elementalist' || u.key === 'sorceress' || u.key === 'hedge_witch' || u.key === 'young_dragon',
            slow: u.key === 'druid' ? 2.2 : 0,
            armourShred: u.key === 'alchemist' ? 5 : 0,
            element: u.key === 'young_dragon' ? 'fire' : null,
            colour: def.rangeColour,
            style: u.key
          };
          // Hedge Witch gently mends nearby allies on cast
          if (u.key === 'hedge_witch') {
            for (var h = 0; h < state.deployedUnits.length; h++) {
              var ally = state.deployedUnits[h];
              if (ally.hp < ally.maxHp && RR.COMBAT.distance(u.x, u.y, ally.x, ally.y) <= def.stats.range) {
                ally.hp = Math.min(ally.maxHp, ally.hp + 18);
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
    deploy: deploy,
    dismiss: dismiss,
    update: update
  };
})(window.RR = window.RR || {});