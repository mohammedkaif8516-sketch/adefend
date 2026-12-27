(function (RR) {
  'use strict';

  /* === ANCHOR: ENEMIES_CORE === */
  function getDefinition(key) {
    return RR.DATA.ENEMIES[key] || null;
  }

  function listAll() {
    return Object.keys(RR.DATA.ENEMIES).map(function (k) {
      return RR.DATA.ENEMIES[k];
    });
  }

  function spawn(state, key, pathId) {
    /* CYCLE1_SINGLE_LANE */
    var def = getDefinition(key);
    var isCycleOne = (state.waveCycle || 1) <= 1;
    var chosenPath = pathId;
    if (isCycleOne) {
      chosenPath = (def && def.type === 'flying') ? 'air' : 'main';
    } else if (pathId === 'air' && Math.random() < 0.45 && RR.DATA.PATHS.air_south) {
      chosenPath = 'air_south';
    } else if (pathId === 'main' || pathId === 'north') {
      var gLanes = ['main', 'north', 'mid', 'south', 'spire_lane'];
      chosenPath = gLanes[state.nextEntityId % gLanes.length];
    }
    var route = RR.DATA.PATHS[chosenPath] || RR.DATA.PATHS[pathId] || RR.DATA.PATHS.main;
    if (!def || !route || !route.waypoints.length) return null;
    var start = route.waypoints[0];
    var uid = 'foe_' + state.nextEntityId++;
    var ch = getCurrentChapter(state);
   // var cyc = state.waveCycle || 1;
    //var cycleMult = 1 + (cyc - 1) * 0.35;
    var cyc = state.waveCycle || 1;
    var cycleMult = 1 + (cyc - 1) * 0.55;
    /* COMBAT_CLARITY_ENEMIES */
    /* DEADLY_ENDGAME_FOES */
    var isBoss = key === 'warlock' || key === 'elder_dragon' || key === 'void_sovereign' ||
      key === 'abyssal_behemoth' || key === 'dread_seraph' || key === 'eclipse_overlord';
    var normalHpBoost = isBoss ? 1.0 : 1.6;
    var hpScaled = Math.round(def.stats.hp * (ch && ch.hpScale ? ch.hpScale : 1) * cycleMult * normalHpBoost);
    var foe = {
      uid: uid,
      faction: 'enemy',
      key: key,
      pathId: route.id,
      waypointIndex: 1,
      x: start.x,
      y: start.y,
      facing: -1,
      hp: hpScaled,
      maxHp: hpScaled,
      speed: def.stats.speed,
      animSeed: Math.random() * 6.28,
      walkPhase: 0,
      villageDamage: isBoss ? (key === 'eclipse_overlord' ? 5 : 3) : 1,
      abilityCooldown: 3.5,
      reassembled: false,
      stoneUsed: false,
      stoneTimer: 0,
      targetsUnits: Math.random() < 0.6,
      attackCooldown: 0,
      isBoss: isBoss,
      barrierUsed: false,
      barrierHp: 0,
      barrierMax: 0,
      barrierType: (key === 'elder_dragon' || key === 'dread_seraph' || key === 'eclipse_overlord') ? 'fire' : 'frost',
      telegraphCooldown: 7.5,
      isActive: true
    };
    state.activeEnemies.push(foe);
    return foe;
  }

  function spawnTestFoe(state) {
    var roster = ['hag', 'hexer', 'illusionist', 'elder_dragon', 'gem_golem', 'warlock'];
    var idx = state.testSpawnCounter++;
    var key = roster[idx % roster.length];
    var def = getDefinition(key);
    var pathId = def && def.type === 'flying' ? 'air' : (idx % 2 === 0 ? 'main' : 'north');
    return spawn(state, key, pathId);
  }

  function update(state, dt) {
    /* === ANCHOR: ENEMIES_UPDATE === */
    /* EPIC4_BOSS_PHASES */
    updateBossTelegraphs(state, dt);
    /* VILLAGE_SLOW_REGEN */
    if (typeof state.lastVillageHp !== 'number') state.lastVillageHp = state.village.hp;
    if (state.village.hp < state.lastVillageHp) {
      state.villageRegenDelay = 8.0;
      state.villageRegenProgress = 0;
    }
    state.lastVillageHp = state.village.hp;
    if (state.village.hp > 0 && state.village.hp < state.village.maxHp) {
      if (state.villageRegenDelay > 0) {
        state.villageRegenDelay = Math.max(0, state.villageRegenDelay - dt);
      } else {
        var sunLv = (state.villageLevels && state.villageLevels.sunmeadow) || 1;
        var regenInterval = Math.max(10, 20 - (sunLv - 1) * 2.5);
        state.villageRegenProgress = (state.villageRegenProgress || 0) + dt;
        if (state.villageRegenProgress >= regenInterval) {
          state.villageRegenProgress -= regenInterval;
          state.village.hp = Math.min(state.village.maxHp, state.village.hp + 1);
          state.lastVillageHp = state.village.hp;
          state.floatingTexts.push({
            x: 310, y: 445,
            text: '+1 Village HP',
            colour: '#8cd47e', life: 1.4, maxLife: 1.4
          });
          RR.STATE.savePreferences(state);
          RR.UI.sync(state);
        }
      }
    }
    if (state.village.hurtFlash > 0) {
      state.village.hurtFlash = Math.max(0, state.village.hurtFlash - dt);
    }
    var remaining = [];
    var villageChanged = false;
    for (var i = 0; i < state.activeEnemies.length; i++) {
      var foe = state.activeEnemies[i];
      var route = RR.DATA.PATHS[foe.pathId] || RR.DATA.PATHS.main;
      var wp = route.waypoints[foe.waypointIndex];
      if (!wp) {
        state.village.hp = Math.max(0, state.village.hp - foe.villageDamage);
        state.village.hurtFlash = 0.5;
        villageChanged = true;
        if (state.selectedUid === foe.uid) {
          state.selectedUid = null;
        }
        RR.AUDIO.playUiClick(145);
        continue;
      }
      var dx = wp.x - foe.x;
      var dy = wp.y - foe.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (foe.slowTimer > 0) foe.slowTimer = Math.max(0, foe.slowTimer - dt);
      if (foe.burnTimer > 0) foe.burnTimer = Math.max(0, foe.burnTimer - dt);
      if (foe.frostTimer > 0) foe.frostTimer = Math.max(0, foe.frostTimer - dt);
      if (foe.markTimer > 0) foe.markTimer = Math.max(0, foe.markTimer - dt);
      if (foe.charmTimer > 0) {
        foe.charmTimer = Math.max(0, foe.charmTimer - dt);
        // Charmed enemies turn on nearby allies
        for (var ch = 0; ch < state.activeEnemies.length; ch++) {
          var peer = state.activeEnemies[ch];
          if (peer.uid !== foe.uid && peer.hp > 0 && RR.COMBAT.distance(foe.x, foe.y, peer.x, peer.y) <= 68) {
            peer.hp = Math.max(0, peer.hp - 18 * dt);
          }
        }
      }
      // Boss Phase 2: Raise Rune Barrier at 50% HP & Telegraph Tile Strikes
      if (foe.isBoss && foe.hp > 0) {
        if (!foe.barrierUsed && foe.hp <= foe.maxHp * 0.5) {
          foe.barrierUsed = true;
          foe.barrierMax = Math.round(foe.maxHp * 0.25);
          foe.barrierHp = foe.barrierMax;
          var shCol = foe.barrierType === 'fire' ? '#e88b4a' : '#75c6e0';
          state.impactEffects.push({ x: foe.x, y: foe.y - 6, r: 58, colour: shCol, life: 0.42, maxLife: 0.42 });
          state.floatingTexts.push({ x: foe.x, y: foe.y - 46, text: 'RUNE BARRIER!', colour: shCol, life: 1.5, maxLife: 1.5 });
          RR.AUDIO.playUiClick(200);
        }
        foe.telegraphCooldown = (typeof foe.telegraphCooldown === 'number' ? foe.telegraphCooldown : 7.5) - dt;
        if (foe.telegraphCooldown <= 0 && state.deployedUnits.length > 0) {
          foe.telegraphCooldown = 8.2;
          if (!state.bossTelegraphs) state.bossTelegraphs = [];
          var liveHeroes = state.deployedUnits.filter(function (u) { return u.hp > 0 && !(u.statueTimer > 0); });
          liveHeroes.sort(function (a, b) {
            return RR.COMBAT.distance(foe.x, foe.y, a.x, a.y) - RR.COMBAT.distance(foe.x, foe.y, b.x, b.y);
          });
          var pickCount = Math.min(2, liveHeroes.length);
          var tCol = foe.barrierType === 'fire' ? '#e05846' : '#a85cc9';
          var cycDmg = 48 + ((state.waveCycle || 1) - 1) * 16;
          for (var tp = 0; tp < pickCount; tp++) {
            state.bossTelegraphs.push({
              x: liveHeroes[tp].x,
              y: liveHeroes[tp].y,
              radius: 44,
              timer: 2.2,
              maxTimer: 2.2,
              damage: cycDmg,
              colour: tCol
            });
          }
          if (pickCount > 0) {
            state.floatingTexts.push({ x: foe.x, y: foe.y - 44, text: 'Boss Strike Incoming!', colour: tCol, life: 1.2, maxLife: 1.2 });
            RR.AUDIO.playUiClick(165);
          }
        }
      }
      // Troll & Plague Colossus: Regenerate unless burning
      if ((foe.key === 'troll' || foe.key === 'plague_colossus') && foe.hp > 0 && foe.hp < foe.maxHp && !(foe.burnTimer > 0)) {
        foe.hp = Math.min(foe.maxHp, foe.hp + (foe.key === 'plague_colossus' ? 18 : 9) * dt);
      }
      // Deadly Boss Auras (Abyssal Behemoth, Dread Seraph, Eclipse Overlord)
      if ((foe.key === 'abyssal_behemoth' || foe.key === 'dread_seraph' || foe.key === 'eclipse_overlord') && foe.hp > 0) {
        foe.abilityCooldown -= dt;
        if (foe.abilityCooldown <= 0) {
          foe.abilityCooldown = foe.key === 'eclipse_overlord' ? 4.8 : 5.5;
          var bTargets = state.towers.concat(state.deployedUnits);
          var bRad = foe.key === 'eclipse_overlord' ? 235 : 195;
          for (var bt = 0; bt < bTargets.length; bt++) {
            if (RR.COMBAT.distance(foe.x, foe.y, bTargets[bt].x, bTargets[bt].y) <= bRad) {
              if (foe.key === 'abyssal_behemoth') bTargets[bt].weakenTimer = Math.max(bTargets[bt].weakenTimer || 0, 3.8);
              else bTargets[bt].curseTimer = Math.max(bTargets[bt].curseTimer || 0, 3.8);
            }
          }
          var bCol = foe.key === 'eclipse_overlord' ? '#d48a3b' : (foe.key === 'dread_seraph' ? '#c9493b' : '#a34368');
          var bTxt = foe.key === 'eclipse_overlord' ? 'Eclipse Cataclysm!' : (foe.key === 'dread_seraph' ? 'Crimson Decree!' : 'Abyssal Quake!');
          state.impactEffects.push({ x: foe.x, y: foe.y, r: 125, colour: bCol, life: 0.45, maxLife: 0.45 });
          state.floatingTexts.push({ x: foe.x, y: foe.y - 44, text: bTxt, colour: bCol, life: 1.25, maxLife: 1.25 });
          RR.AUDIO.playUiClick(150);
        }
      }
      // Gargoyle: Turn to Stone once below 45% HP
      if (foe.key === 'gargoyle' && !foe.stoneUsed && foe.hp > 0 && foe.hp < foe.maxHp * 0.45) {
        foe.stoneUsed = true;
        foe.stoneTimer = 3.2;
        state.floatingTexts.push({
          x: foe.x, y: foe.y - 34, text: 'Stone Form!', colour: '#c2c0cc', life: 1.0, maxLife: 1.0
        });
      }
      if (foe.stoneTimer > 0) {
        foe.stoneTimer = Math.max(0, foe.stoneTimer - dt);
        foe.hp = Math.min(foe.maxHp, foe.hp + foe.maxHp * 0.08 * dt);
      }
      // Necromancer: Raise Fallen skeleton on its path
      if (foe.key === 'necromancer' && foe.hp > 0) {
        foe.abilityCooldown -= dt;
        if (foe.abilityCooldown <= 0) {
          foe.abilityCooldown = 6.5;
          var raised = spawn(state, 'skeleton', foe.pathId);
          if (raised) {
            raised.x = foe.x - 18;
            raised.y = foe.y + 4;
            raised.waypointIndex = foe.waypointIndex;
            raised.reassembled = true;
          }
          state.floatingTexts.push({
            x: foe.x, y: foe.y - 34, text: 'Raise Fallen!', colour: '#a9c49e', life: 1.1, maxLife: 1.1
          });
          RR.AUDIO.playUiClick(210);
        }
      }
      // Warlock: Hex Curse slows nearby defenders & towers
      if (foe.key === 'warlock' && foe.hp > 0) {
        foe.abilityCooldown -= dt;
        if (foe.abilityCooldown <= 0) {
          foe.abilityCooldown = 5.0;
          var wDef = getDefinition('warlock');
          var cursedAny = false;
          var allies = state.towers.concat(state.deployedUnits);
          for (var a = 0; a < allies.length; a++) {
            if (RR.COMBAT.distance(foe.x, foe.y, allies[a].x, allies[a].y) <= wDef.stats.range) {
              allies[a].curseTimer = 4.0;
              cursedAny = true;
            }
          }
          if (cursedAny) {
            state.floatingTexts.push({
              x: foe.x, y: foe.y - 36, text: 'Hex Curse!', colour: '#c78bb8', life: 1.1, maxLife: 1.1
            });
            RR.AUDIO.playUiClick(175);
          }
        }
      }
      // Hag: Wither Brew weakens nearby defenders
      if (foe.key === 'hag' && foe.hp > 0) {
        foe.abilityCooldown -= dt;
        if (foe.abilityCooldown <= 0) {
          foe.abilityCooldown = 5.5;
          for (var hw = 0; hw < state.deployedUnits.length; hw++) {
            if (RR.COMBAT.distance(foe.x, foe.y, state.deployedUnits[hw].x, state.deployedUnits[hw].y) <= 165) {
              state.deployedUnits[hw].weakenTimer = 4.0;
            }
          }
          state.floatingTexts.push({ x: foe.x, y: foe.y - 34, text: 'Wither Brew!', colour: '#a6ba77', life: 1.0, maxLife: 1.0 });
        }
      }
      // Hexer: Silence Sigil briefly silences arcane casters
      if (foe.key === 'hexer' && foe.hp > 0) {
        foe.abilityCooldown -= dt;
        if (foe.abilityCooldown <= 0) {
          foe.abilityCooldown = 6.0;
          for (var hx = 0; hx < state.deployedUnits.length; hx++) {
            var du = state.deployedUnits[hx];
            if (du.key !== 'villager' && du.key !== 'runesmith' && RR.COMBAT.distance(foe.x, foe.y, du.x, du.y) <= 170) {
              du.silenceTimer = 2.6;
            }
          }
          state.floatingTexts.push({ x: foe.x, y: foe.y - 34, text: 'Silence!', colour: '#c98c7d', life: 1.0, maxLife: 1.0 });
        }
      }
      // Illusionist: Mirror Decoy conjures a phantom ahead on the road
      if (foe.key === 'illusionist' && !foe.isDecoy && foe.hp > 0) {
        foe.abilityCooldown -= dt;
        if (foe.abilityCooldown <= 0) {
          foe.abilityCooldown = 7.0;
          var decoy = spawn(state, 'illusionist', foe.pathId);
          if (decoy) {
            decoy.isDecoy = true;
            decoy.x = foe.x - 26;
            decoy.y = foe.y + 6;
            decoy.waypointIndex = foe.waypointIndex;
            decoy.hp = 45;
            decoy.maxHp = 45;
            decoy.villageDamage = 0;
          }
          state.floatingTexts.push({ x: foe.x, y: foe.y - 34, text: 'Mirror Decoy!', colour: '#9eb4db', life: 1.0, maxLife: 1.0 });
        }
      }
      // Elder Dragon: Cinder Tempest scorches nearby defenders
      if (foe.key === 'elder_dragon' && foe.hp > 0) {
        foe.abilityCooldown -= dt;
        if (foe.abilityCooldown <= 0) {
          foe.abilityCooldown = 5.2;
          var targets = state.towers.concat(state.deployedUnits);
          for (var ed = 0; ed < targets.length; ed++) {
            if (RR.COMBAT.distance(foe.x, foe.y, targets[ed].x, targets[ed].y) <= 215) {
              targets[ed].curseTimer = Math.max(targets[ed].curseTimer || 0, 3.0);
            }
          }
          state.impactEffects.push({ x: foe.x, y: foe.y, r: 120, colour: '#c24d36', life: 0.42, maxLife: 0.42 });
          state.floatingTexts.push({ x: foe.x, y: foe.y - 42, text: 'Cinder Tempest!', colour: '#e88b5a', life: 1.2, maxLife: 1.2 });
          RR.AUDIO.playUiClick(155);
        }
      }
      // 60% of enemies engage nearby active defenders and drain their HP
      var engagingUnit = false;
      if (foe.targetsUnits && foe.hp > 0 && !(foe.stoneTimer > 0) && !(foe.charmTimer > 0) && state.deployedUnits.length > 0) {
        var fDef = getDefinition(foe.key);
        var aggroRange = Math.max(85, (fDef && fDef.stats && fDef.stats.range) ? fDef.stats.range : 70);
        var targetUnit = null;
        var bestUnitDist = aggroRange;
        for (var duIdx = 0; duIdx < state.deployedUnits.length; duIdx++) {
          var du = state.deployedUnits[duIdx];
          if (du.statueTimer > 0 || du.hp <= 0) continue;
          var uDef = RR.STATE.getEntityDef(du);
          if (!uDef || !RR.COMBAT.canTarget((fDef && fDef.targetType) || 'both', uDef.type)) continue;
          var uDist = RR.COMBAT.distance(foe.x, foe.y, du.x, du.y);
          if (uDist <= bestUnitDist) {
            bestUnitDist = uDist;
            targetUnit = du;
          }
        }
        if (targetUnit) {
          engagingUnit = true;
          foe.engagedUnitUid = targetUnit.uid;
          foe.facing = targetUnit.x < foe.x ? -1 : 1;
          foe.attackCooldown = Math.max(0, (foe.attackCooldown || 0) - dt);
          if (foe.attackCooldown <= 0) {
            foe.attackCooldown = 1.35;
            //var rawDmg = (fDef && fDef.stats && fDef.stats.damage) ? fDef.stats.damage : 14;
            var dmgCycleMult = 1 + ((state.waveCycle || 1) - 1) * 0.30;
            var rawDmg = Math.round(((fDef && fDef.stats && fDef.stats.damage) ? fDef.stats.damage : 14) * dmgCycleMult);
            var uStats = RR.UNITS.getStatsAtLevel(targetUnit.key, targetUnit.level || 1);
            var uArmour = uStats ? (uStats.armour || 0) : 0;
            var dealt = Math.max(4, Math.round(rawDmg - uArmour * 0.5));
            state.projectiles.push({
              fromEnemy: true,
              x: foe.x,
              y: foe.y - 10,
              targetUnitUid: targetUnit.uid,
              tx: targetUnit.x,
              ty: targetUnit.y - 10,
              speed: 155,
              damage: dealt,
              colour: (fDef && fDef.rangeColour) ? fDef.rangeColour : '#c95748',
              style: foe.key,
              trail: []
            });
            RR.AUDIO.playUiClick(230);
          }
        } else {
          foe.engagedUnitUid = null;
        }
      }
      var evSpeedMult = (state.realmEvent && state.realmEvent.id === 'blood_moon') ? 1.15 : 1.0;
      var effSpeed = (foe.stoneTimer > 0 || foe.charmTimer > 0 || engagingUnit) ? 0 : (foe.slowTimer > 0 ? foe.speed * 0.55 : foe.speed) * evSpeedMult;
      var step = effSpeed * dt;
      if (Math.abs(dx) > 0.5) {
        foe.facing = dx < 0 ? -1 : 1;
      }
      foe.walkPhase += dt * (foe.speed * 0.14);
      if (dist <= step) {
        foe.x = wp.x;
        foe.y = wp.y;
        foe.waypointIndex++;
      } else {
        foe.x += (dx / dist) * step;
        foe.y += (dy / dist) * step;
      }
      remaining.push(foe);
    }
    state.activeEnemies = remaining;
    // Check village defeat
    if (state.village.hp <= 0 && state.wave.status !== 'defeat') {
      state.wave.status = 'defeat';
      state.wave.spawnQueue = [];
      RR.AUDIO.playDefeat();
      villageChanged = true;
    }

    // Process active wave spawner & between-wave countdown
    if (state.wave.status === 'running') {
      if (state.wave.spawnQueue.length > 0) {
        state.wave.spawnTimer -= dt;
        if (state.wave.spawnTimer <= 0) {
          var nextItem = state.wave.spawnQueue.shift();
          spawn(state, nextItem.key, nextItem.path);
          state.wave.spawnTimer = nextItem.interval;
        }
      } else if (state.activeEnemies.length === 0) {
        completeCurrentWave(state);
        villageChanged = true;
      }
    } else if (state.wave.status === 'between') {
      state.wave.countdown -= dt;
      if (state.wave.countdown <= 0) {
        startNextWave(state, false);
        villageChanged = true;
      }
    }

    if (villageChanged) {
      RR.UI.sync(state);
    }
  }

  function getCurrentChapter(state) {
    var list = RR.DATA.CAMPAIGN || [];
    var id = state.campaign ? state.campaign.currentChapterId : 'ch1';
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || null;
  }

  function awardChapterStars(state, stars) {
    var ch = getCurrentChapter(state);
    if (!ch || !state.campaign) return;
    state.campaign.lastEarnedStars = stars;
    var prev = state.campaign.stars[ch.id] || 0;
    if (stars > prev) state.campaign.stars[ch.id] = stars;
    if (state.records) state.records.clears++;
    if (stars >= 3 && !state.campaign.threeStarAwarded[ch.id]) {
      state.campaign.threeStarAwarded[ch.id] = true;
      var dBonus = RR.DATA.ECONOMY.rewards.threeStarDiamonds;
      RR.ECONOMY.earn(state, { diamonds: dBonus });
      showToast(state, '3-Star Mastery! +' + dBonus + ' Diamonds', 3.2);
    }
  }

  function showToast(state, msg, duration) {
    state.toast.text = msg;
    state.toast.timer = duration || 2.8;
  }

  function startNextWave(state, isEarlyCall) {
    if (state.wave.status === 'running' || state.wave.status === 'victory' || state.wave.status === 'defeat') {
      return false;
    }
    var nextIndex = state.wave.current;
    var waveDef = RR.DATA.WAVES[nextIndex];
    if (!waveDef) return false;

    if (isEarlyCall && state.wave.status === 'between' && state.wave.countdown > 0.5) {
      var bonus = RR.DATA.ECONOMY.rewards.earlyCallBonus;
      RR.ECONOMY.earn(state, { gold: bonus });
      state.floatingTexts.push({
        x: RR.DATA.VILLAGE.gateX,
        y: RR.DATA.VILLAGE.gateY - 40,
        text: '+' + bonus + 'g Early Call',
        colour: '#e6c47a',
        life: 1.4,
        maxLife: 1.4
      });
    }

    state.wave.current = nextIndex + 1;
    state.wave.status = 'running';
    state.wave.villageHpAtStart = state.village.hp;
    state.wave.spawnQueue = [];
    for (var g = 0; g < waveDef.groups.length; g++) {
      var grp = waveDef.groups[g];
      for (var c = 0; c < grp.count; c++) {
        state.wave.spawnQueue.push({
          key: grp.key,
          path: grp.path,
          interval: grp.interval
        });
      }
    }
    /* EPIC3_EVENTS_WAVE */
    state.realmEvent = null;
    var evPool = (RR.DATA && RR.DATA.REALM_EVENTS) || [];
    if (evPool.length && state.wave.current % 3 === 0) {
      var evIdx = (Math.floor(state.wave.current / 3) - 1) % evPool.length;
      state.realmEvent = evPool[evIdx];
      if (state.realmEvent.id === 'eclipse_dusk') {
        state.wave.spawnQueue.push({ key: 'dread_knight', path: 'main', interval: 1.1 });
        state.wave.spawnQueue.push({ key: 'cinder_wyvern', path: 'air', interval: 1.2 });
      }
    }
   // state.phoenixUsedThisWave = false;
   // state.wave.spawnTimer = 0.2;
    /* HORDE_WAVE_SCALING */
    var bossKeys = {
      warlock: 1, elder_dragon: 1, void_sovereign: 1,
      abyssal_behemoth: 1, dread_seraph: 1, eclipse_overlord: 1
    };
    var hordeMult = Math.min(4, 2.5 + ((state.waveCycle || 1) - 1) * 0.5);
    var boostedQueue = [];
    for (var hq = 0; hq < state.wave.spawnQueue.length; hq++) {
      var item = state.wave.spawnQueue[hq];
      if (bossKeys[item.key]) {
        boostedQueue.push(item);
      } else {
        var copies = Math.floor(hordeMult) + (Math.random() < (hordeMult % 1) ? 1 : 0);
        var fastInt = Math.max(0.22, (item.interval || 0.8) * 0.45);
        for (var hc = 0; hc < copies; hc++) {
          boostedQueue.push({ key: item.key, path: item.path, interval: fastInt });
        }
      }
    }
    state.wave.spawnQueue = boostedQueue;
    state.phoenixUsedThisWave = false;
    state.wave.spawnTimer = 0.2;
    var evTag = state.realmEvent ? (' · ' + state.realmEvent.name + '!') : '';
    showToast(state, 'Wave ' + state.wave.current + ': ' + waveDef.name + evTag, 3.0);
    RR.AUDIO.playUiClick(460);
    RR.UI.sync(state);
    return true;
  }

  function completeCurrentWave(state) {
    var waveDef = RR.DATA.WAVES[state.wave.current - 1];
    var clearGold = waveDef ? waveDef.clearGold : RR.DATA.ECONOMY.rewards.waveClearBase;
    if (state.siegeClears > 0) {
      clearGold = Math.round(clearGold * RR.DATA.ECONOMY.rewards.replayGoldRatio);
    }
    var noHarm = state.village.hp >= state.wave.villageHpAtStart;
    var noHarmBonus = noHarm ? RR.DATA.ECONOMY.rewards.noHarmBonus : 0;
    if (state.realmEvent && state.realmEvent.id === 'eclipse_dusk') {
      clearGold += 180;
      if (state.grimoireDrops) {
        var pKeys = Object.keys((RR.DATA.GRIMOIRE && RR.DATA.GRIMOIRE.pages) || {});
        if (pKeys.length) {
          state.grimoireDrops.push({
            uid: 'drop_' + state.nextEntityId++,
            pageId: pKeys[Math.floor(Math.random() * pKeys.length)],
            x: 470, y: 485, life: 20
          });
        }
      }
    }
    state.realmEvent = null;
    RR.ECONOMY.earn(state, { gold: clearGold + noHarmBonus });
    state.floatingTexts.push({
      x: RR.DATA.VILLAGE.x,
      y: RR.DATA.VILLAGE.y - 82,
      text: '+' + (clearGold + noHarmBonus) + 'g' + (noHarm ? ' (No Harm!)' : ''),
      colour: '#e8c776',
      life: 1.8,
      maxLife: 1.8
    });
    RR.AUDIO.playUiClick(580);

    if (state.wave.current >= state.wave.total) {
      RR.AUDIO.playVictory();
      state.siegeClears++;
      var hpPct = state.village.maxHp > 0 ? state.village.hp / state.village.maxHp : 0;
      var stars = hpPct >= 1 ? 3 : (hpPct >= 0.6 ? 2 : 1);
      awardChapterStars(state, stars);
      state.waveCycle = (state.waveCycle || 1) + 1;
      state.wave.total = RR.DATA.WAVES.length;
      state.wave.current = 0;
      state.wave.status = 'ready';
      RR.ECONOMY.earn(state, { gold: 140, nectar: 10 });
      showToast(state, 'Cycle ' + state.waveCycle + ' Begins! (' + RR.DATA.WAVES.length + ' Waves) +140g', 3.6);
    } else {
      state.wave.status = 'between';
      state.wave.countdown = 12;
      showToast(state, 'Wave ' + state.wave.current + ' Cleared! +' + (clearGold + noHarmBonus) + 'g', 2.6);
    }
  }

  function resetSiege(state) {
    state.village.hp = state.village.maxHp;
    state.village.hurtFlash = 0;
    state.activeEnemies = [];
    state.projectiles = [];
    state.impactEffects = [];
    state.deathEffects = [];
    state.runicTraps = [];
    state.spiritWolves = [];
    state.activeRuneZones = [];
    state.grimoireDrops = [];
    state.bossTelegraphs = [];
    state.selectedUid = null;
    var ch = getCurrentChapter(state);
    state.wave.total = ch && ch.waveCount ? ch.waveCount : RR.DATA.WAVES.length;
    state.wave.current = 0;
    state.wave.status = 'ready';
    state.wave.spawnQueue = [];
    state.wave.countdown = 0;
    state.wave.kills = 0;
    showToast(state, 'Siege Ready — Place towers & start Wave 1', 2.6);
    RR.UI.sync(state);
  }

  function updateBossTelegraphs(state, dt) {
    if (!state.bossTelegraphs || !state.bossTelegraphs.length) return;
    var active = [];
    for (var i = 0; i < state.bossTelegraphs.length; i++) {
      var tg = state.bossTelegraphs[i];
      tg.timer -= dt;
      if (tg.timer > 0) {
        active.push(tg);
        continue;
      }
      // Detonate telegraphed boss strike
      state.impactEffects.push({ x: tg.x, y: tg.y, r: tg.radius + 14, colour: tg.colour, life: 0.42, maxLife: 0.42 });
      RR.AUDIO.playUiClick(140);
      for (var uIdx = 0; uIdx < state.deployedUnits.length; uIdx++) {
        var u = state.deployedUnits[uIdx];
        if (u.statueTimer > 0 || u.hp <= 0) continue;
        if (RR.COMBAT.distance(tg.x, tg.y, u.x, u.y) > tg.radius) continue;
        // Check if protected by an active Ward Rune
        var warded = false;
        var zones = state.activeRuneZones || [];
        for (var z = 0; z < zones.length; z++) {
          if (zones[z].type === 'ward' && RR.COMBAT.distance(zones[z].x, zones[z].y, u.x, u.y) <= zones[z].radius) {
            warded = true;
            break;
          }
        }
        if (warded) {
          state.floatingTexts.push({ x: u.x, y: u.y - 30, text: 'WARDED!', colour: '#ebd07c', life: 1.1, maxLife: 1.1 });
        } else {
          u.hp = Math.max(0, u.hp - tg.damage);
          u.hurtFlash = 0.35;
          u.regenDelay = 3.0;
          state.floatingTexts.push({ x: u.x, y: u.y - 28, text: '-' + tg.damage, colour: tg.colour, life: 0.9, maxLife: 0.9 });
          if (u.hp <= 0) {
            if (state.relics && state.relics.phoenix_feather && !state.phoenixUsedThisWave) {
              state.phoenixUsedThisWave = true;
              u.hp = u.maxHp;
              state.impactEffects.push({ x: u.x, y: u.y - 6, r: 58, colour: '#e88b4a', life: 0.45, maxLife: 0.45 });
              state.floatingTexts.push({ x: u.x, y: u.y - 38, text: 'PHOENIX REVIVE!', colour: '#f5c97a', life: 1.5, maxLife: 1.5 });
              RR.AUDIO.playUpgrade(true);
              continue;
            }
            var sDur = 30 + Math.floor(Math.random() * 31);
            u.statueTimer = sDur;
            u.statueMax = sDur;
            state.floatingTexts.push({ x: u.x, y: u.y - 38, text: 'Statued (' + sDur + 's)!', colour: '#c2c7d0', life: 1.5, maxLife: 1.5 });
            RR.STATE.savePreferences(state);
          }
        }
      }
    }
    state.bossTelegraphs = active;
  }

  RR.ENEMIES = {
    getDefinition: getDefinition,
    listAll: listAll,
    spawn: spawn,
    spawnTestFoe: spawnTestFoe,
    getCurrentChapter: getCurrentChapter,
    awardChapterStars: awardChapterStars,
    startNextWave: startNextWave,
    resetSiege: resetSiege,
    update: update
  };
})(window.RR = window.RR || {});
