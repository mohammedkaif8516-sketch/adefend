(function (RR) {
  'use strict';

  /* === ANCHOR: COMBAT_CORE === */
  function distance(ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function canTarget(attackerTargetType, defenderType) {
    if (attackerTargetType === 'both') return true;
    if (attackerTargetType === 'air') return defenderType === 'flying';
    return defenderType === 'ground';
  }

  function getPadById(padId) {
    var pads = RR.DATA.BUILD_PADS;
    for (var i = 0; i < pads.length; i++) {
      if (pads[i].id === padId) return pads[i];
    }
    return null;
  }

  function getTowerOnPad(state, padId) {
    for (var i = 0; i < state.towers.length; i++) {
      if (state.towers[i].padId === padId) return state.towers[i];
    }
    return null;
  }

  function buildTower(state, padId, towerKey) {
    var pad = getPadById(padId);
    var def = RR.DATA.TOWERS[towerKey];
    if (!pad || !def) return null;
    if (getTowerOnPad(state, padId)) return null;
    if (!RR.ECONOMY.spend(state, def.cost)) return null;
    var tower = {
      uid: 'twr_' + state.nextEntityId++,
      kind: 'tower',
      faction: 'ally',
      key: towerKey,
      padId: padId,
      x: pad.x,
      y: pad.y,
      cooldown: 0,
      priority: 'first',
      recoil: 0,
      isActive: true
    };
    state.towers.push(tower);
    state.selectedPadId = null;
    state.previewTowerKey = null;
    state.selectedUid = tower.uid;
    RR.AUDIO.playUiClick(480);
    return tower;
  }

  function sellTower(state, towerUid) {
    for (var i = 0; i < state.towers.length; i++) {
      if (state.towers[i].uid === towerUid) {
        var def = RR.DATA.TOWERS[state.towers[i].key];
        if (def && def.cost) {
          RR.ECONOMY.earn(state, { gold: Math.round((def.cost.gold || 0) * 0.7) });
        }
        state.towers.splice(i, 1);
        if (state.selectedUid === towerUid) state.selectedUid = null;
        RR.AUDIO.playUiClick(240);
        return true;
      }
    }
    return false;
  }

  function pickTarget(tower, def, enemies) {
    var best = null;
    var bestScore = -Infinity;
    for (var i = 0; i < enemies.length; i++) {
      var foe = enemies[i];
      if (foe.hp <= 0) continue;
      var fDef = RR.STATE.getEntityDef(foe);
      if (!fDef || !canTarget(def.targetType, fDef.type)) continue;
      var dist = distance(tower.x, tower.y, foe.x, foe.y);
      if (dist > def.stats.range) continue;
      var score = 0;
      if (tower.priority === 'strongest') {
        score = foe.hp;
      } else if (tower.priority === 'closest') {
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

  function applyDamage(foe, rawDamage, pierceArmour, extra, state) {
    var def = RR.STATE.getEntityDef(foe);
    var baseArmour = def ? (def.stats.armour || 0) : 0;
    if (extra && extra.armourShred) {
      foe.armourShred = Math.min(baseArmour, (foe.armourShred || 0) + extra.armourShred);
    }
    var armour = Math.max(0, baseArmour - (foe.armourShred || 0));
    var dmg = rawDamage;
    if (extra && extra.element) {
      var combo = (extra.element === 'fire' && foe.frostTimer > 0) || (extra.element === 'frost' && foe.burnTimer > 0);
      if (combo) {
        dmg = Math.round(dmg * 1.55);
        foe.burnTimer = 0;
        foe.frostTimer = 0;
        foe.slowTimer = Math.max(foe.slowTimer || 0, 2.0);
        if (state) {
          state.floatingTexts.push({
            x: foe.x,
            y: foe.y - 34,
            text: 'Steam!',
            colour: '#d8d2c3',
            life: 0.9,
            maxLife: 0.9
          });
        }
      } else if (extra.element === 'fire') {
        foe.burnTimer = 3.2;
      } else if (extra.element === 'frost') {
        foe.frostTimer = 3.2;
        foe.slowTimer = Math.max(foe.slowTimer || 0, 1.4);
      }
    }
    if (extra && extra.slow) {
      foe.slowTimer = Math.max(foe.slowTimer || 0, extra.slow);
    }
    if (extra && extra.mark) {
      foe.markTimer = Math.max(foe.markTimer || 0, extra.mark);
      if (foe.isDecoy) {
        foe.hp = 0;
        if (state) {
          state.floatingTexts.push({ x: foe.x, y: foe.y - 28, text: 'Dispelled!', colour: '#e8e2d5', life: 0.9, maxLife: 0.9 });
        }
        return;
      }
    }
    /* BOSS_CHARM_IMMUNE */
    if (extra && extra.charm) {
      var isBossFoe = foe.key === 'warlock' || foe.key === 'elder_dragon' || foe.key === 'void_sovereign' ||
        foe.key === 'abyssal_behemoth' || foe.key === 'dread_seraph' || foe.key === 'eclipse_overlord';
      if (!isBossFoe) {
        foe.charmTimer = Math.max(foe.charmTimer || 0, extra.charm);
      }
    }
    if (foe.markTimer > 0) {
      dmg = Math.round(dmg * 1.25);
    }
    if (extra && extra.shatter && foe.frostTimer > 0) {
      dmg = Math.round(dmg * 1.5);
      foe.frostTimer = 0;
      if (state) {
        state.floatingTexts.push({ x: foe.x, y: foe.y - 34, text: 'Shatter!', colour: '#9cd4e6', life: 0.9, maxLife: 0.9 });
      }
    }
    if (extra && extra.antiUndead && (foe.key === 'skeleton' || foe.key === 'wraith' || foe.key === 'necromancer')) {
      dmg = Math.round(dmg * 2.2);
      foe.banished = true;
      if (state && foe.markTimer > 0) {
        state.floatingTexts.push({ x: foe.x, y: foe.y - 34, text: 'Banish!', colour: '#ebe096', life: 0.9, maxLife: 0.9 });
      }
    }
    var mitigated = pierceArmour ? dmg : Math.max(2, dmg - armour * 0.6);
    // Wraiths resist physical (non-armour-piercing) attacks
    if ((foe.key === 'wraith' || foe.key === 'soul_reaper') && !pierceArmour) {
      mitigated = Math.max(2, Math.round(mitigated * 0.5));
    }
    // Petrified Gargoyles shrug off 75% of incoming damage
    if (foe.stoneTimer > 0) {
      mitigated = Math.max(1, Math.round(mitigated * 0.25));
    }
    foe.hp = Math.max(0, foe.hp - mitigated);
    foe.hitFlash = 0.16;
  }

  function update(state, dt) {
    /* === ANCHOR: COMBAT_UPDATE === */
    // 1. Update towers & fire projectiles
    for (var i = 0; i < state.towers.length; i++) {
      var tw = state.towers[i];
      var def = RR.DATA.TOWERS[tw.key];
      if (!def) continue;
      if (tw.curseTimer > 0) tw.curseTimer = Math.max(0, tw.curseTimer - dt);
      if (tw.cooldown > 0) tw.cooldown -= dt * (tw.curseTimer > 0 ? 0.55 : 1);
      if (tw.recoil > 0) tw.recoil = Math.max(0, tw.recoil - dt * 4);
      if (tw.cooldown <= 0 && state.activeEnemies.length > 0) {
        var target = pickTarget(tw, def, state.activeEnemies);
        if (target) {
          tw.cooldown = 1 / def.stats.attackSpeed;
          tw.recoil = 1;
          state.projectiles.push({
            x: tw.x,
            y: tw.y - 24,
            targetUid: target.uid,
            tx: target.x,
            ty: target.y,
            speed: def.stats.projectileSpeed,
            damage: def.stats.damage,
            splash: def.stats.splash,
            pierceArmour: def.stats.pierceArmour,
            colour: def.rangeColour,
            style: tw.key
          });
          if (tw.key === 'watchtower') RR.AUDIO.playArrow();
          else RR.AUDIO.playSpell(tw.key);
        }
      }
    }

    // 2. Move projectiles & resolve hits
    /* COMBAT_CLARITY_PROJ */
    var aliveProj = [];
    for (var p = 0; p < state.projectiles.length; p++) {
      var pr = state.projectiles[p];
      if (pr.fromEnemy) {
        var uTgt = null;
        for (var ui = 0; ui < state.deployedUnits.length; ui++) {
          if (state.deployedUnits[ui].uid === pr.targetUnitUid) {
            uTgt = state.deployedUnits[ui];
            break;
          }
        }
        if (uTgt) { pr.tx = uTgt.x; pr.ty = uTgt.y - 10; }
        var edx = pr.tx - pr.x;
        var edy = pr.ty - pr.y;
        var edist = Math.sqrt(edx * edx + edy * edy);
        var estep = pr.speed * dt;
        if (edist <= estep + 5) {
          if (uTgt && uTgt.hp > 0 && !(uTgt.statueTimer > 0)) {
            uTgt.hp = Math.max(0, uTgt.hp - pr.damage);
            uTgt.hurtFlash = 0.28;
            uTgt.regenDelay = 3.0;
            state.floatingTexts.push({
              x: uTgt.x, y: uTgt.y - 26, text: '-' + pr.damage, colour: pr.colour, life: 0.75, maxLife: 0.75
            });
            if (uTgt.hp <= 0) {
              var statueDur = 30 + Math.floor(Math.random() * 31);
              uTgt.statueTimer = statueDur;
              uTgt.statueMax = statueDur;
              uTgt.hp = 0;
              state.floatingTexts.push({
                x: uTgt.x, y: uTgt.y - 36, text: 'Statued (' + statueDur + 's)!', colour: '#c2c7d0', life: 1.5, maxLife: 1.5
              });
              RR.AUDIO.playUiClick(165);
              RR.STATE.savePreferences(state);
              RR.UI.sync(state);
            }
          }
          state.impactEffects.push({
            x: pr.tx, y: pr.ty, r: 18, colour: pr.colour, life: 0.3, maxLife: 0.3
          });
        } else {
          pr.prevX = pr.x; pr.prevY = pr.y;
          if (!pr.trail) pr.trail = [];
          pr.trail.push({ x: pr.x, y: pr.y });
          if (pr.trail.length > 6) pr.trail.shift();
          pr.x += (edx / edist) * estep;
          pr.y += (edy / edist) * estep;
          aliveProj.push(pr);
        }
        continue;
      }
      var tgt = null;
      for (var e = 0; e < state.activeEnemies.length; e++) {
        if (state.activeEnemies[e].uid === pr.targetUid) {
          tgt = state.activeEnemies[e];
          break;
        }
      }
      if (tgt) {
        pr.tx = tgt.x;
        pr.ty = tgt.y - 8;
      }
      var dx = pr.tx - pr.x;
      var dy = pr.ty - pr.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var step = pr.speed * dt;
      if (dist <= step + 4) {
        if (pr.splash > 0) {
          for (var k = 0; k < state.activeEnemies.length; k++) {
            var foe = state.activeEnemies[k];
            var fDef = RR.STATE.getEntityDef(foe);
            if (fDef && (pr.splashAll || fDef.type === 'ground') && distance(pr.tx, pr.ty, foe.x, foe.y) <= pr.splash) {
              applyDamage(foe, pr.damage, pr.pierceArmour, pr, state);
            }
          }
        } else if (tgt) {
          applyDamage(tgt, pr.damage, pr.pierceArmour, pr, state);
          if (pr.chainCount > 0) {
            var chained = 0;
            var prevX = tgt.x;
            var prevY = tgt.y - 8;
            for (var c = 0; c < state.activeEnemies.length && chained < pr.chainCount; c++) {
              var other = state.activeEnemies[c];
              if (other.uid === tgt.uid || other.hp <= 0) continue;
              if (distance(prevX, prevY, other.x, other.y) <= 135) {
                applyDamage(other, Math.round(pr.damage * 0.7), true, pr, state);
                state.impactEffects.push({
                  type: 'chain',
                  x: prevX,
                  y: prevY,
                  tx: other.x,
                  ty: other.y - 8,
                  colour: pr.colour,
                  life: 0.22,
                  maxLife: 0.22
                });
                prevX = other.x;
                prevY = other.y - 8;
                chained++;
              }
            }
          }
        }
        state.impactEffects.push({
          x: pr.tx,
          y: pr.ty,
          r: pr.splash > 0 ? pr.splash : 16,
          colour: pr.colour,
          life: 0.25,
          maxLife: 0.25
        });
      } else {
        pr.prevX = pr.x;
        pr.prevY = pr.y;
        if (!pr.trail) pr.trail = [];
        pr.trail.push({ x: pr.x, y: pr.y });
        if (pr.trail.length > 6) pr.trail.shift();
        pr.x += (dx / dist) * step;
        pr.y += (dy / dist) * step;
        aliveProj.push(pr);
      }
    }
    state.projectiles = aliveProj;

    // 3. Prune defeated enemies, award gold & tick hit flashes
    var survivors = [];
    var needsUiSync = false;
    for (var s = 0; s < state.activeEnemies.length; s++) {
      var en = state.activeEnemies[s];
      if (en.hitFlash > 0) en.hitFlash = Math.max(0, en.hitFlash - dt);
      if (en.hp > 0) {
        survivors.push(en);
      } else if (en.key === 'skeleton' && !en.reassembled && !(en.burnTimer > 0) && !en.banished) {
        en.reassembled = true;
        en.hp = Math.round(en.maxHp * 0.45);
        en.slowTimer = 0.8;
        state.floatingTexts.push({
          x: en.x, y: en.y - 30, text: 'Reassemble!', colour: '#dfd7c3', life: 1.0, maxLife: 1.0
        });
        RR.AUDIO.playUiClick(260);
        survivors.push(en);
      } else {
        var eDef = RR.STATE.getEntityDef(en);
        if (eDef && eDef.rewards) {
          var gGain = eDef.rewards.gold || 0;
          var dGain = eDef.rewards.diamonds || 0;
          RR.ECONOMY.earn(state, { gold: gGain, diamonds: dGain });
          state.wave.kills++;
          if (state.records) {
            state.records.kills++;
            state.records.daily.kills++;
          }
          RR.GRIMOIRE.tryDropFromEnemy(state, en);
          state.deathEffects.push({
            key: en.key,
            x: en.x,
            y: en.y,
            facing: en.facing,
            flying: eDef && eDef.type === 'flying',
            life: 0.45,
            maxLife: 0.45
          });
          state.floatingTexts.push({
            x: en.x,
            y: en.y - 24,
            text: '+' + gGain + 'g' + (dGain > 0 ? ' +' + dGain + '◆' : ''),
            colour: '#e8c776',
            life: 1.0,
            maxLife: 1.0
          });
          RR.AUDIO.playGold();
          needsUiSync = true;
        }
        if (state.selectedUid === en.uid) {
          state.selectedUid = null;
          needsUiSync = true;
        }
      }
    }
    state.activeEnemies = survivors;
    if (needsUiSync) RR.UI.sync(state);

    // Tick floating gold popups & toast timer
    var aliveTxt = [];
    for (var ft = 0; ft < state.floatingTexts.length; ft++) {
      var item = state.floatingTexts[ft];
      item.life -= dt;
      item.y -= 26 * dt;
      if (item.life > 0) aliveTxt.push(item);
    }
    if (aliveTxt.length > 18) aliveTxt = aliveTxt.slice(aliveTxt.length - 18);
    state.floatingTexts = aliveTxt;
    if (state.toast.timer > 0) {
      state.toast.timer = Math.max(0, state.toast.timer - dt);
      if (state.toast.timer === 0) RR.UI.sync(state);
    }

    // 4. Tick impact rings & death collapse animations
    var aliveFx = [];
    for (var f = 0; f < state.impactEffects.length; f++) {
      var fx = state.impactEffects[f];
      fx.life -= dt;
      if (fx.life > 0) aliveFx.push(fx);
    }
    if (aliveFx.length > 24) aliveFx = aliveFx.slice(aliveFx.length - 24);
    state.impactEffects = aliveFx;
    var aliveDeaths = [];
    for (var d = 0; d < state.deathEffects.length; d++) {
      var de = state.deathEffects[d];
      de.life -= dt;
      if (de.life > 0) aliveDeaths.push(de);
    }
    state.deathEffects = aliveDeaths;
  }

  RR.COMBAT = {
    distance: distance,
    canTarget: canTarget,
    getPadById: getPadById,
    getTowerOnPad: getTowerOnPad,
    buildTower: buildTower,
    sellTower: sellTower,
    update: update
  };
})(window.RR = window.RR || {});