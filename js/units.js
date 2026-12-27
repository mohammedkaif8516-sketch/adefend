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

  var GROUND_ROSTER = ['villager', 'druid', 'alchemist', 'archmage', 'elementalist', 'runesmith', 'enchantress', 'seer', 'exorcist', 'hedge_witch', 'sorceress', 'summoner', 'young_dragon', 'paladin', 'chronomancer', 'valkyrie'];

  function getDeployableGroundKeys() {
    return GROUND_ROSTER.slice();
  }

  function getUnitCount(state, unitKey) {
    var n = 0;
    for (var i = 0; i < state.deployedUnits.length; i++) {
      if (state.deployedUnits[i].key === unitKey) n++;
    }
    return n;
  }

  function getUnitCap(unitKey) {
    var caps = RR.DATA.UNIT_CAPS || {};
    return typeof caps[unitKey] === 'number' ? caps[unitKey] : 4;
  }

  /* TILE_SNAP_PLACEMENT */
  function snapToTile(x, y) {
    var ts = (RR.DATA.WORLD && RR.DATA.WORLD.tileSize) || 80;
    return {
      x: Math.floor(x / ts) * ts + ts * 0.5,
      y: Math.floor(y / ts) * ts + ts * 0.5
    };
  }

  function canPlaceAt(state, x, y, unitKey) {
    var snapped = snapToTile(x, y);
    x = snapped.x;
    y = snapped.y;
    if (unitKey && getUnitCount(state, unitKey) >= getUnitCap(unitKey)) return false;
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
    if (!def) return null;
    var snapped = snapToTile(x, y);
    x = snapped.x;
    y = snapped.y;
    if (getUnitCount(state, unitKey) >= getUnitCap(unitKey)) {
      state.toast.text = def.name + ' limit reached (' + getUnitCap(unitKey) + ' max)';
      state.toast.timer = 1.8;
      return null;
    }
    if (!canPlaceAt(state, x, y, unitKey)) return null;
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
      statueTimer: 0,
      statueMax: 0,
      hurtFlash: 0,
      regenDelay: 0,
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
      if (state.records) {
        state.records.upgrades++;
        state.records.daily.upgrades++;
        if (nextLv > state.records.maxUnitLevel) state.records.maxUnitLevel = nextLv;
      }
      RR.AUDIO.playUpgrade(nextLv === 8);
      return true;
    }
    return false;
  }

  /* EPIC1_VILLAGE_UNITS */
  function pickUnitTarget(unit, def, enemies, rangeMult) {
    var best = null;
    var bestScore = -Infinity;
    var rMult = rangeMult || 1;
    for (var i = 0; i < enemies.length; i++) {
      var foe = enemies[i];
      if (foe.hp <= 0) continue;
      //var fDef = RR.STATE.getEntityDef(foe);
      //if (!fDef || !RR.COMBAT.canTarget(def.targetType, fDef.type)) continue;
      var fDef = RR.STATE.getEntityDef(foe);
      if (!fDef) continue;
      var dist = RR.COMBAT.distance(unit.x, unit.y, foe.x, foe.y);
      var uStats = getStatsAtLevel(unit.key, unit.level);
      if (dist > uStats.range * rMult) continue;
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

  function initRaid(state) {
    var cfg = RR.DATA.RAID;
    var ch = RR.ENEMIES.getCurrentChapter(state);
    var lairHp = ch && ch.lairHp ? ch.lairHp : cfg.lairMaxHp;
    state.raid.lairHp = lairHp;
    state.raid.lairMaxHp = lairHp;
    state.raid.lairHurtFlash = 0;
    state.raid.raiders = [];
    state.raid.garrisonTimer = 3.2;
    state.raid.status = 'running';
    state.raid.lootNodes = cfg.lootNodes.map(function (n) {
      return {
        id: n.id, kind: n.kind, name: n.name, x: n.x, y: n.y,
        hp: n.hp, maxHp: n.hp, gold: n.gold, nectar: n.nectar, hitFlash: 0
      };
    });
    state.activeEnemies = [];
    state.projectiles = [];
    state.impactEffects = [];
    state.toast.text = 'Night Raid! Tap heroes in the dock to march on the Warlock\'s Lair';
    state.toast.timer = 3.2;
  }

  function spawnRaider(state, unitKey) {
    if (state.mode !== 'raid' || state.raid.status !== 'running') return null;
    var def = getDefinition(unitKey);
    if (!def || !RR.ECONOMY.spend(state, def.cost)) return null;
    var pathId = def.type === 'flying' ? 'air' : (state.raid.spawnLaneToggle++ % 2 === 0 ? 'main' : 'north');
    var route = RR.DATA.PATHS[pathId] || RR.DATA.PATHS.main;
    var rev = route.waypoints.slice().reverse();
    var start = rev[0];
    var raider = {
      uid: 'raid_' + state.nextEntityId++,
      kind: 'raider',
      faction: 'ally',
      key: unitKey,
      waypoints: rev,
      waypointIndex: 1,
      x: start.x,
      y: start.y,
      facing: 1,
      hp: def.stats.hp,
      maxHp: def.stats.hp,
      speed: def.type === 'flying' ? 74 : (unitKey === 'villager' ? 66 : 56),
      cooldown: 0,
      attackFlash: 0,
      animSeed: Math.random() * 6.28,
      isActive: true
    };
    state.raid.raiders.push(raider);
    RR.AUDIO.playUiClick(470);
    return raider;
  }

  function updateRaiders(state, dt) {
    if (state.raid.lairHurtFlash > 0) {
      state.raid.lairHurtFlash = Math.max(0, state.raid.lairHurtFlash - dt);
    }
    if (state.raid.status !== 'running') return;
    var cfg = RR.DATA.RAID;

    // Garrison periodically spawns enemy defenders from the Lair
    state.raid.garrisonTimer -= dt;
    if (state.raid.garrisonTimer <= 0 && state.activeEnemies.length < 7) {
      state.raid.garrisonTimer = cfg.garrisonInterval;
      var pool = ['goblin', 'skeleton', 'gargoyle'];
      var pick = pool[Math.floor(Math.random() * pool.length)];
      var pId = pick === 'gargoyle' ? 'air' : (Math.random() > 0.45 ? 'main' : 'north');
      RR.ENEMIES.spawn(state, pick, pId);
    }

    var aliveRaiders = [];
    var uiDirty = false;
    for (var i = 0; i < state.raid.raiders.length; i++) {
      var r = state.raid.raiders[i];
      if (r.hp <= 0) continue;
      var def = getDefinition(r.key);
      if (!def) continue;
      if (r.cooldown > 0) r.cooldown -= dt;
      if (r.attackFlash > 0) r.attackFlash = Math.max(0, r.attackFlash - dt * 4);

      // 1. Check for enemy defender in range
      var targetEnemy = null;
      var bestDist = def.stats.range;
      for (var e = 0; e < state.activeEnemies.length; e++) {
        var foe = state.activeEnemies[e];
        if (foe.hp <= 0) continue;
        var fDef = RR.STATE.getEntityDef(foe);
        if (!fDef || !RR.COMBAT.canTarget(def.targetType, fDef.type)) continue;
        var d = RR.COMBAT.distance(r.x, r.y, foe.x, foe.y);
        if (d <= bestDist) {
          bestDist = d;
          targetEnemy = foe;
        }
      }

      // 2. Check for Raid Chest or Supply Cart in range
      var targetLoot = null;
      if (!targetEnemy) {
        for (var l = 0; l < state.raid.lootNodes.length; l++) {
          var node = state.raid.lootNodes[l];
          if (node.hp <= 0) continue;
          if (RR.COMBAT.distance(r.x, r.y, node.x, node.y) <= Math.max(90, def.stats.range * 0.75)) {
            targetLoot = node;
            break;
          }
        }
      }

      // 3. Check for Warlock Lair in range
      var lairDist = RR.COMBAT.distance(r.x, r.y, cfg.lairX, cfg.lairY);
      var hitLair = !targetEnemy && !targetLoot && lairDist <= Math.max(105, def.stats.range);

      if (targetEnemy || targetLoot || hitLair) {
        if (r.cooldown <= 0) {
          r.cooldown = 1 / def.stats.attackSpeed;
          r.attackFlash = 1;
          if (targetEnemy) {
            r.facing = targetEnemy.x < r.x ? -1 : 1;
            state.projectiles.push({
              x: r.x, y: r.y - 12, targetUid: targetEnemy.uid, tx: targetEnemy.x, ty: targetEnemy.y,
              speed: 380, damage: def.stats.damage, splash: r.key === 'alchemist' ? 48 : 0,
              pierceArmour: r.key !== 'villager', colour: def.rangeColour, style: r.key
            });
          } else if (targetLoot) {
            r.facing = targetLoot.x < r.x ? -1 : 1;
            targetLoot.hp = Math.max(0, targetLoot.hp - def.stats.damage);
            targetLoot.hitFlash = 0.2;
            state.impactEffects.push({ x: targetLoot.x, y: targetLoot.y, r: 22, colour: def.rangeColour, life: 0.22, maxLife: 0.22 });
            if (targetLoot.hp <= 0) {
              RR.ECONOMY.earn(state, { gold: targetLoot.gold, nectar: targetLoot.nectar });
              state.floatingTexts.push({
                x: targetLoot.x, y: targetLoot.y - 24,
                text: '+' + targetLoot.gold + 'g +' + targetLoot.nectar + 'n!',
                colour: '#f0d27a', life: 1.4, maxLife: 1.4
              });
              RR.AUDIO.playUiClick(580);
              uiDirty = true;
            }
          } else if (hitLair) {
            r.facing = 1;
            state.raid.lairHp = Math.max(0, state.raid.lairHp - def.stats.damage);
            state.raid.lairHurtFlash = 0.3;
            state.impactEffects.push({ x: cfg.lairX, y: cfg.lairY, r: 42, colour: def.rangeColour, life: 0.28, maxLife: 0.28 });
            RR.AUDIO.playUiClick(210);
            if (state.raid.lairHp <= 0) {
              state.raid.status = 'victory';
              RR.ECONOMY.earn(state, cfg.victoryReward);
              RR.ENEMIES.awardChapterStars(state, 3);
              state.toast.text = 'Warlock\'s Lair Destroyed! +' + cfg.victoryReward.gold + 'g +' + cfg.victoryReward.diamonds + '◆';
              state.toast.timer = 3.5;
              RR.AUDIO.playUiClick(640);
              uiDirty = true;
            }
          }
        }
      } else {
        // March along waypoints toward the Warlock Lair
        var wp = r.waypoints[r.waypointIndex];
        if (wp) {
          var dx = wp.x - r.x;
          var dy = wp.y - r.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          var step = r.speed * dt;
          if (Math.abs(dx) > 0.5) r.facing = dx < 0 ? -1 : 1;
          if (dist <= step) {
            r.x = wp.x;
            r.y = wp.y;
            r.waypointIndex++;
          } else {
            r.x += (dx / dist) * step;
            r.y += (dy / dist) * step;
          }
        }
      }

      // Enemy counter-damage when close to a raider
      for (var c = 0; c < state.activeEnemies.length; c++) {
        var en = state.activeEnemies[c];
        if (en.hp <= 0) continue;
        if (RR.COMBAT.distance(r.x, r.y, en.x, en.y) <= 58) {
          var eDef = RR.STATE.getEntityDef(en);
          r.hp -= (eDef ? eDef.stats.damage : 12) * 0.55 * dt;
        }
      }
      if (r.hp > 0) aliveRaiders.push(r);
    }
    state.raid.raiders = aliveRaiders;
    for (var ln = 0; ln < state.raid.lootNodes.length; ln++) {
      if (state.raid.lootNodes[ln].hitFlash > 0) {
        state.raid.lootNodes[ln].hitFlash = Math.max(0, state.raid.lootNodes[ln].hitFlash - dt);
      }
    }
    if (uiDirty) RR.UI.sync(state);
  }

  function update(state, dt) {
    /* === ANCHOR: UNITS_UPDATE === */
    /* EPIC2_SYNERGIES_LOGIC */
    computeHeroSynergies(state);
    if (state.mode === 'raid') {
      updateRaiders(state, dt);
    }
    updateSpecialistsAndSummons(state, dt);
    for (var i = 0; i < state.deployedUnits.length; i++) {
      var u = state.deployedUnits[i];
      var def = getDefinition(u.key);
      if (!def) continue;
      if (u.hurtFlash > 0) u.hurtFlash = Math.max(0, u.hurtFlash - dt);
      if (u.statueTimer > 0) {
        var sunLv = (state.villageLevels && state.villageLevels.sunmeadow) || 1;
        u.statueTimer = Math.max(0, u.statueTimer - dt * (1 + (sunLv - 1) * 0.12));
        if (u.statueTimer <= 0) {
          u.statueTimer = 0;
          u.hp = u.maxHp;
          u.cooldown = 0;
          state.floatingTexts.push({
            x: u.x, y: u.y - 34, text: 'Restored!', colour: '#ebd07c', life: 1.2, maxLife: 1.2
          });
          RR.AUDIO.playUiClick(520);
          RR.STATE.savePreferences(state);
        }
        continue;
      }
      /* HERO_OUT_OF_COMBAT_REGEN */
      if (u.regenDelay > 0) {
        u.regenDelay = Math.max(0, u.regenDelay - dt);
      } else if (u.hp > 0 && u.hp < u.maxHp) {
        var sunRegenLv = (state.villageLevels && state.villageLevels.sunmeadow) || 1;
        var regenRate = Math.max(3, u.maxHp * 0.025) * (1 + (sunRegenLv - 1) * 0.25);
        u.hp = Math.min(u.maxHp, u.hp + regenRate * dt);
      }
      if (u.curseTimer > 0) u.curseTimer = Math.max(0, u.curseTimer - dt);
      if (u.weakenTimer > 0) u.weakenTimer = Math.max(0, u.weakenTimer - dt);
      if (u.silenceTimer > 0) {
        u.silenceTimer = Math.max(0, u.silenceTimer - dt);
        continue;
      }
      /* HERO_SPECIAL_COOLDOWNS */
      if (u.specialCooldown > 0) u.specialCooldown = Math.max(0, u.specialCooldown - dt * (u.synCdMult || 1));
      if (u.cooldown > 0) u.cooldown -= dt * (u.curseTimer > 0 ? 0.55 : 1);
      if (u.attackFlash > 0) u.attackFlash = Math.max(0, u.attackFlash - dt * 4);
      if (u.key === 'villager' && u.roleMode === 'worker') continue;
      if (u.cooldown <= 0 && state.activeEnemies.length > 0) {
        var hwLv = (state.villageLevels && state.villageLevels.highwatch) || 1;
        var target = pickUnitTarget(u, def, state.activeEnemies, (1 + (hwLv - 1) * 0.06) * (u.synRangeMult || 1));
        if (target) {
          var lv = u.level || 1;
          var st = getStatsAtLevel(u.key, lv);
          u.shotCount = (u.shotCount || 0) + 1;
          var isUlt = lv >= 8 && u.shotCount % 4 === 0;
          u.facing = target.x < u.x ? -1 : 1;
          u.cooldown = 1 / (st.attackSpeed * (u.synSpdMult || 1));
          u.attackFlash = 1;
          var baseSplash = u.key === 'alchemist' ? (lv >= 3 ? 70 : 54) : (u.key === 'young_dragon' ? (lv >= 3 ? 86 : 68) : (u.key === 'paladin' ? (lv >= 3 ? 68 : 50) : (u.key === 'chronomancer' && lv >= 5 ? 44 : 0)));
          if (u.key === 'archmage' && lv >= 3) baseSplash = Math.max(baseSplash, 32);
          if (u.key === 'elementalist' && lv >= 3) baseSplash = Math.max(baseSplash, 46);
          if (isUlt) baseSplash = Math.max(baseSplash + 24, 64);
          var specialReady = !(u.specialCooldown > 0);
          var specialCds = {
            enchantress: 4.5,
            seer: 4.0,
            alchemist: 3.5,
            hedge_witch: 3.5,
            druid: 3.0,
            exorcist: 3.0,
            elementalist: 2.5,
            chronomancer: 3.2,
            paladin: 3.5
          };
          if (specialReady && specialCds[u.key]) {
            u.specialCooldown = specialCds[u.key];
          }
          var chainCnt = (u.key === 'sorceress' ? (lv >= 8 ? 5 : (lv >= 5 ? 4 : (lv >= 3 ? 3 : 2))) : 0) + (u.synChainBonus || 0);
          var proj = {
            x: u.x,
            y: u.y - 14,
            targetUid: target.uid,
            tx: target.x,
            ty: target.y,
            speed: u.key === 'villager' ? 300 : (u.key === 'sorceress' ? 270 : 230),
            damage: Math.round((isUlt ? st.damage * 1.65 : st.damage) * (u.synDmgMult || 1) * (u.weakenTimer > 0 ? 0.7 : 1)),
            splash: baseSplash,
            splashAll: u.key === 'young_dragon' || isUlt,
            chainCount: chainCnt,
            pierceArmour: u.key === 'archmage' || u.key === 'elementalist' || u.key === 'sorceress' || u.key === 'hedge_witch' || u.key === 'young_dragon' || u.key === 'enchantress' || u.key === 'seer' || u.key === 'exorcist' || u.key === 'summoner' || u.key === 'chronomancer' || u.key === 'valkyrie' || (u.key === 'villager' && lv >= 3),
            slow: (u.key === 'chronomancer' && specialReady) ? (lv >= 3 ? 4.2 : 3.2) : ((u.key === 'druid' && specialReady) ? (lv >= 3 ? 3.2 : 2.2) : (u.key === 'archmage' && lv >= 5 ? 1.0 : 0)),
            armourShred: (u.key === 'alchemist' && specialReady) ? (lv >= 5 ? 9 : 5) : (u.key === 'valkyrie' ? (lv >= 3 ? 8 : 5) : (u.key === 'young_dragon' && lv >= 5 ? 5 : 0)),
            charm: (u.key === 'enchantress' && specialReady) ? (lv >= 3 ? 3.2 : 2.2) : 0,
            mark: (u.key === 'seer' && specialReady) ? (lv >= 3 ? 6.0 : 4.2) : 0,
            antiUndead: u.key === 'exorcist' && specialReady,
            shatter: u.key === 'runesmith',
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
          if (specialReady && (u.key === 'hedge_witch' || (u.key === 'druid' && lv >= 5) || (u.key === 'paladin' && lv >= 5))) {
            var healAmt = u.key === 'hedge_witch' ? (lv >= 3 ? 30 : 18) : 14;
            var allies = state.deployedUnits.concat(state.towers);
            for (var h = 0; h < allies.length; h++) {
              var ally = allies[h];
              if (RR.COMBAT.distance(u.x, u.y, ally.x, ally.y) <= st.range) {
                if (!(ally.statueTimer > 0) && ally.hp < ally.maxHp) ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
                if (u.key === 'hedge_witch' && lv >= 5 && ally.curseTimer > 0) ally.curseTimer = 0;
              }
            }
          }
          if (specialReady && u.key === 'elementalist') {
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

  function updateSpecialistsAndSummons(state, dt) {
    // 1. Runesmith places runic traps; Summoner calls Spirit Wolves
    for (var i = 0; i < state.deployedUnits.length; i++) {
      var u = state.deployedUnits[i];
      if (u.statueTimer > 0) continue;
      var lv = u.level || 1;
      if (u.key === 'runesmith') {
        u.trapTimer = (typeof u.trapTimer === 'number' ? u.trapTimer : 2.5) - dt;
        var maxTraps = lv >= 5 ? 3 : 2;
        var ownedTraps = 0;
        for (var t = 0; t < state.runicTraps.length; t++) {
          if (state.runicTraps[t].ownerUid === u.uid) ownedTraps++;
        }
        if (u.trapTimer <= 0 && ownedTraps < maxTraps) {
          u.trapTimer = 5.5;
          var angle = (ownedTraps * 2.1) + u.animSeed;
          state.runicTraps.push({
            ownerUid: u.uid,
            x: u.x + Math.cos(angle) * 44,
            y: u.y + Math.sin(angle) * 32,
            damage: Math.round(getStatsAtLevel('runesmith', lv).damage * 2.1),
            radius: 56,
            life: 24
          });
        }
      } else if (u.key === 'summoner') {
        u.wolfTimer = (typeof u.wolfTimer === 'number' ? u.wolfTimer : 2.0) - dt;
        var maxWolves = lv >= 3 ? 2 : 1;
        var ownedWolves = 0;
        for (var w = 0; w < state.spiritWolves.length; w++) {
          if (state.spiritWolves[w].ownerUid === u.uid) ownedWolves++;
        }
        if (u.wolfTimer <= 0 && ownedWolves < maxWolves) {
          u.wolfTimer = 6.0;
          state.spiritWolves.push({
            ownerUid: u.uid,
            homeX: u.x,
            homeY: u.y,
            x: u.x + 18,
            y: u.y + 8,
            facing: 1,
            damage: Math.round(getStatsAtLevel('summoner', lv).damage * (lv >= 5 ? 1.15 : 0.85)),
            cooldown: 0,
            life: 22
          });
        }
      }
    }

    // 2. Detonate Runic Traps when ground enemies step near them
    var activeTraps = [];
    for (var tr = 0; tr < state.runicTraps.length; tr++) {
      var trap = state.runicTraps[tr];
      trap.life -= dt;
      if (trap.life <= 0) continue;
      var triggered = false;
      for (var e = 0; e < state.activeEnemies.length; e++) {
        var foe = state.activeEnemies[e];
        if (foe.hp <= 0) continue;
        var fDef = RR.STATE.getEntityDef(foe);
        if (fDef && fDef.type === 'ground' && RR.COMBAT.distance(trap.x, trap.y, foe.x, foe.y) <= 34) {
          triggered = true;
          break;
        }
      }
      if (triggered) {
        for (var k = 0; k < state.activeEnemies.length; k++) {
          var en = state.activeEnemies[k];
          if (en.hp <= 0) continue;
          if (RR.COMBAT.distance(trap.x, trap.y, en.x, en.y) <= trap.radius) {
            var shatterBonus = en.frostTimer > 0 ? 1.5 : 1.0;
            en.hp = Math.max(0, en.hp - Math.round(trap.damage * shatterBonus));
            en.slowTimer = Math.max(en.slowTimer || 0, 2.2);
            en.hitFlash = 0.22;
            if (shatterBonus > 1) {
              en.frostTimer = 0;
              state.floatingTexts.push({ x: en.x, y: en.y - 34, text: 'Shatter!', colour: '#9cd4e6', life: 1.0, maxLife: 1.0 });
            }
          }
        }
        state.impactEffects.push({ x: trap.x, y: trap.y, r: trap.radius, colour: '#4e9ba1', life: 0.32, maxLife: 0.32 });
        RR.AUDIO.playUiClick(300);
      } else {
        activeTraps.push(trap);
      }
    }
    state.runicTraps = activeTraps;

    // 3. Spirit Wolves chase and bite nearby ground enemies
    var activeWolves = [];
    for (var sw = 0; sw < state.spiritWolves.length; sw++) {
      var wolf = state.spiritWolves[sw];
      wolf.life -= dt;
      if (wolf.life <= 0) continue;
      if (wolf.cooldown > 0) wolf.cooldown -= dt;
      var prey = null;
      var bestD = 180;
      for (var p = 0; p < state.activeEnemies.length; p++) {
        var fo = state.activeEnemies[p];
        if (fo.hp <= 0) continue;
        var fd = RR.STATE.getEntityDef(fo);
        if (!fd || fd.type !== 'ground') continue;
        var d = RR.COMBAT.distance(wolf.homeX, wolf.homeY, fo.x, fo.y);
        if (d < bestD) {
          bestD = d;
          prey = fo;
        }
      }
      var goalX = prey ? prey.x : wolf.homeX + 20;
      var goalY = prey ? prey.y : wolf.homeY + 10;
      var dx = goalX - wolf.x;
      var dy = goalY - wolf.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (Math.abs(dx) > 1) wolf.facing = dx < 0 ? -1 : 1;
      if (prey && dist <= 26) {
        if (wolf.cooldown <= 0) {
          wolf.cooldown = 0.85;
          prey.hp = Math.max(0, prey.hp - wolf.damage);
          prey.hitFlash = 0.16;
          state.impactEffects.push({ x: prey.x, y: prey.y - 6, r: 16, colour: '#9c7fd1', life: 0.2, maxLife: 0.2 });
        }
      } else if (dist > 4) {
        var spd = 115 * dt;
        wolf.x += (dx / dist) * Math.min(dist, spd);
        wolf.y += (dy / dist) * Math.min(dist, spd);
      }
      activeWolves.push(wolf);
    }
    state.spiritWolves = activeWolves;
  }

  function computeHeroSynergies(state) {
    var defs = (RR.DATA && RR.DATA.HERO_SYNERGIES) || [];
    var units = state.deployedUnits || [];
    for (var i = 0; i < units.length; i++) {
      units[i].synDmgMult = 1;
      units[i].synSpdMult = 1;
      units[i].synRangeMult = 1;
      units[i].synCdMult = 1;
      units[i].synChainBonus = 0;
      units[i].synColours = [];
      units[i].synNames = [];
    }
    var links = [];
    var maxDist = 148;
    for (var a = 0; a < units.length; a++) {
      var ua = units[a];
      if (ua.statueTimer > 0) continue;
      for (var b = a + 1; b < units.length; b++) {
        var ub = units[b];
        if (ub.statueTimer > 0) continue;
        if (RR.COMBAT.distance(ua.x, ua.y, ub.x, ub.y) > maxDist) continue;
        for (var s = 0; s < defs.length; s++) {
          var syn = defs[s];
          var match = (ua.key === syn.pair[0] && ub.key === syn.pair[1]) ||
            (ua.key === syn.pair[1] && ub.key === syn.pair[0]);
          if (!match) continue;
          links.push({ id: syn.id, name: syn.name, colour: syn.colour, ax: ua.x, ay: ua.y, bx: ub.x, by: ub.y });
          var pairUnits = [ua, ub];
          for (var p = 0; p < 2; p++) {
            var pu = pairUnits[p];
            if (pu.synNames.indexOf(syn.name) === -1) {
              pu.synNames.push(syn.name);
              pu.synColours.push(syn.colour);
              pu.synDmgMult = Math.min(1.8, pu.synDmgMult * (syn.dmgMult || 1));
              pu.synSpdMult = Math.min(1.6, pu.synSpdMult * (syn.spdMult || 1));
              pu.synRangeMult = Math.min(1.35, pu.synRangeMult * (syn.rangeMult || 1));
              pu.synCdMult = Math.min(1.6, pu.synCdMult * (syn.cdMult || 1));
              pu.synChainBonus += (syn.chainBonus || 0);
              if (syn.cleanse && pu.curseTimer > 0) pu.curseTimer = 0;
            }
          }
        }
      }
    }
    state.activeSynergies = links;
  }

  function canRelocateTo(state, unit, x, y) {
    if (!unit || unit.statueTimer > 0) return false;
    var snapped = snapToTile(x, y);
    if (Math.abs(snapped.x - unit.x) < 4 && Math.abs(snapped.y - unit.y) < 4) return true;
    return canPlaceAt(state, snapped.x, snapped.y, null);
  }

  function relocate(state, unit, x, y) {
    if (!canRelocateTo(state, unit, x, y)) return false;
    var snapped = snapToTile(x, y);
    if (Math.abs(snapped.x - unit.x) < 4 && Math.abs(snapped.y - unit.y) < 4) return false;
    unit.x = snapped.x;
    unit.y = snapped.y;
    state.impactEffects.push({
      x: unit.x, y: unit.y + 8, r: 34, colour: '#ebd07c', life: 0.28, maxLife: 0.28
    });
    RR.AUDIO.playUiClick(520);
    RR.STATE.savePreferences(state);
    RR.UI.sync(state);
    return true;
  }

  RR.UNITS = {
    getDefinition: getDefinition,
    listAll: listAll,
    getDeployableGroundKeys: getDeployableGroundKeys,
    snapToTile: snapToTile,
    /* DRAG_DROP_HEROES */
    canRelocateTo: canRelocateTo,
    relocate: relocate,
    canPlaceAt: canPlaceAt,
    getStatsAtLevel: getStatsAtLevel,
    getUpgradeCost: getUpgradeCost,
    getMilestoneText: getMilestoneText,
    upgrade: upgrade,
    initRaid: initRaid,
    spawnRaider: spawnRaider,
    getUnitCount: getUnitCount,
    getUnitCap: getUnitCap,
    deploy: deploy,
    dismiss: dismiss,
    update: update
  };
})(window.RR = window.RR || {});
