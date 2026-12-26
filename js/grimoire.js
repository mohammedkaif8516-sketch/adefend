(function (RR) {
  'use strict';

  /* === ANCHOR: GRIMOIRE_CORE === */
  function addPage(state, pageId) {
    var cfg = RR.DATA.GRIMOIRE;
    if (!cfg || !cfg.pages[pageId]) return null;
    if (state.grimoireHand.length >= cfg.maxHand) return null;
    var card = {
      uid: 'page_' + state.nextEntityId++,
      pageId: pageId
    };
    state.grimoireHand.push(card);
    return card;
  }

  function init(state) {
    state.grimoireHand = [];
    state.grimoireDrops = [];
    state.activeGrimoireCardId = null;
    addPage(state, 'page_ember_rain');
    addPage(state, 'page_militia');
  }

  function tryDropFromEnemy(state, foe) {
    var cfg = RR.DATA.GRIMOIRE;
    if (!cfg) return;
    var isSpecial = foe.key === 'warlock' || foe.key === 'gem_golem' || foe.key === 'elder_dragon';
    var chance = isSpecial ? 1.0 : cfg.baseDropChance;
    if (Math.random() > chance) return;
    var keys = Object.keys(cfg.pages);
    var pick = keys[Math.floor(Math.random() * keys.length)];
    state.grimoireDrops.push({
      x: foe.x,
      y: foe.y - 10,
      pageId: pick,
      life: 0.95,
      maxLife: 0.95
    });
  }

  function findCardIndex(state, cardUid) {
    for (var i = 0; i < state.grimoireHand.length; i++) {
      if (state.grimoireHand[i].uid === cardUid) return i;
    }
    return -1;
  }

  function selectOrCastCard(state, cardUid) {
    var idx = findCardIndex(state, cardUid);
    if (idx === -1) return false;
    var card = state.grimoireHand[idx];
    var def = RR.DATA.GRIMOIRE.pages[card.pageId];
    if (!def) return false;

    if (def.targetMode === 'instant') {
      if (def.id === 'page_ward_bell') {
        var allies = state.deployedUnits.concat(state.towers);
        for (var i = 0; i < allies.length; i++) {
          if (allies[i].hp < allies[i].maxHp) allies[i].hp = Math.min(allies[i].maxHp, allies[i].hp + def.heal);
          allies[i].curseTimer = 0;
        }
        state.toast.text = 'Sanctuary Bell: All allies mended & cleansed!';
        state.toast.timer = 2.2;
      } else if (def.id === 'page_gold_tome') {
        RR.ECONOMY.earn(state, { gold: def.gold, nectar: def.nectar });
        state.toast.text = 'Alchemist\'s Ledger: +' + def.gold + 'g & +' + def.nectar + 'n';
        state.toast.timer = 2.2;
      }
      state.grimoireHand.splice(idx, 1);
      state.activeGrimoireCardId = null;
      RR.AUDIO.playUiClick(560);
      RR.UI.sync(state);
      return true;
    }

    // Toggle targeted page selection
    state.activeGrimoireCardId = state.activeGrimoireCardId === cardUid ? null : cardUid;
    state.placingUnitKey = null;
    state.runeMode = false;
    state.runeTapCast = null;
    RR.AUDIO.playUiClick(410);
    RR.UI.sync(state);
    return true;
  }

  function castTargetedCard(state, cardUid, x, y) {
    var idx = findCardIndex(state, cardUid);
    if (idx === -1) {
      state.activeGrimoireCardId = null;
      return false;
    }
    var card = state.grimoireHand[idx];
    var def = RR.DATA.GRIMOIRE.pages[card.pageId];
    if (!def) return false;

    if (def.kind === 'summon') {
      if (!RR.UNITS.canPlaceAt(state, x, y, def.unitKey)) {
        state.toast.text = 'Cannot summon there — pick open meadow ground';
        state.toast.timer = 1.6;
        RR.AUDIO.playUiClick(180);
        RR.UI.sync(state);
        return false;
      }
      var uDef = RR.UNITS.getDefinition(def.unitKey);
      // Grant temporary gold to cover deploy cost so summon is free
      RR.ECONOMY.earn(state, uDef.cost);
      var summoned = RR.UNITS.deploy(state, def.unitKey, x, y);
      if (summoned) {
        summoned.totalGoldSpent = 0;
        state.floatingTexts.push({
          x: x, y: y - 32, text: def.name + '!', colour: def.colour, life: 1.2, maxLife: 1.2
        });
      }
    } else if (def.targetMode === 'area') {
      for (var e = 0; e < state.activeEnemies.length; e++) {
        var foe = state.activeEnemies[e];
        if (foe.hp <= 0) continue;
        if (RR.COMBAT.distance(x, y, foe.x, foe.y) <= def.radius) {
          foe.hp = Math.max(0, foe.hp - def.damage);
          foe.hitFlash = 0.22;
          if (def.id === 'page_ember_rain') foe.burnTimer = Math.max(foe.burnTimer || 0, 4.0);
          if (def.id === 'page_frost_nova') {
            foe.frostTimer = Math.max(foe.frostTimer || 0, 4.0);
            foe.slowTimer = Math.max(foe.slowTimer || 0, 4.0);
          }
        }
      }
      state.impactEffects.push({ x: x, y: y, r: def.radius, colour: def.colour, life: 0.4, maxLife: 0.4 });
      state.floatingTexts.push({
        x: x, y: y - 24, text: def.name + '!', colour: def.colour, life: 1.2, maxLife: 1.2
      });
      RR.AUDIO.playUiClick(def.id === 'page_ember_rain' ? 250 : 480);
    }

    state.grimoireHand.splice(idx, 1);
    state.activeGrimoireCardId = null;
    RR.UI.sync(state);
    return true;
  }

  function update(state, dt) {
    if (!state.grimoireDrops || !state.grimoireDrops.length) return;
    var remaining = [];
    var changed = false;
    for (var i = 0; i < state.grimoireDrops.length; i++) {
      var d = state.grimoireDrops[i];
      d.life -= dt;
      d.y -= 16 * dt;
      if (d.life <= 0) {
        var added = addPage(state, d.pageId);
        if (added) {
          var def = RR.DATA.GRIMOIRE.pages[d.pageId];
          state.floatingTexts.push({
            x: d.x, y: d.y, text: '+Page: ' + def.name, colour: '#f0dfb8', life: 1.3, maxLife: 1.3
          });
          changed = true;
        }
      } else {
        remaining.push(d);
      }
    }
    state.grimoireDrops = remaining;
    if (changed) RR.UI.sync(state);
  }

  RR.GRIMOIRE = {
    init: init,
    addPage: addPage,
    tryDropFromEnemy: tryDropFromEnemy,
    selectOrCastCard: selectOrCastCard,
    castTargetedCard: castTargetedCard,
    update: update
  };
})(window.RR = window.RR || {});