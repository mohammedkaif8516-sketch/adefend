(function (RR) {
  'use strict';

  /* === ANCHOR: ECONOMY_CORE === */
  function canAfford(state, cost) {
    if (!cost) return true;
    return (
      state.currency.gold >= (cost.gold || 0) &&
      state.currency.nectar >= (cost.nectar || 0) &&
      state.currency.diamonds >= (cost.diamonds || 0)
    );
  }

  function spend(state, cost) {
    if (!canAfford(state, cost)) return false;
    state.currency.gold -= cost.gold || 0;
    state.currency.nectar -= cost.nectar || 0;
    state.currency.diamonds -= cost.diamonds || 0;
    return true;
  }

  function earn(state, reward) {
    if (!reward) return;
    state.currency.gold += reward.gold || 0;
    state.currency.nectar += reward.nectar || 0;
    state.currency.diamonds += reward.diamonds || 0;
  }

  function update(state, dt) {
    var changed = false;

    // 1. Enchanted Garden passive Nectar bloom
    var garden = RR.DATA.GARDEN;
    if (garden) {
      state.gardenTimer -= dt;
      if (state.gardenTimer <= 0) {
        state.gardenTimer = garden.interval;
        earn(state, { nectar: garden.nectarYield });
        state.floatingTexts.push({
          x: garden.x,
          y: garden.y - 24,
          text: '+' + garden.nectarYield + 'n Garden',
          colour: '#9cd18a',
          life: 1.2,
          maxLife: 1.2
        });
        changed = true;
      }
    }

    // 2. Druids gather Nectar & Villager Workers harvest Gold
    for (var i = 0; i < state.deployedUnits.length; i++) {
      var u = state.deployedUnits[i];
      var lv = u.level || 1;
      if (u.key === 'druid') {
        u.harvestTimer = (typeof u.harvestTimer === 'number' ? u.harvestTimer : 7.0) - dt;
        if (u.harvestTimer <= 0) {
          u.harvestTimer = 7.0;
          var nGain = lv >= 7 ? 4 : (lv >= 4 ? 3 : 2);
          earn(state, { nectar: nGain });
          state.floatingTexts.push({
            x: u.x,
            y: u.y - 28,
            text: '+' + nGain + 'n',
            colour: '#9cd18a',
            life: 1.0,
            maxLife: 1.0
          });
          changed = true;
        }
      } else if (u.key === 'villager' && u.roleMode === 'worker') {
        u.harvestTimer = (typeof u.harvestTimer === 'number' ? u.harvestTimer : 6.0) - dt;
        if (u.harvestTimer <= 0) {
          u.harvestTimer = 6.0;
          var gGain = 10 + (lv - 1) * 4;
          earn(state, { gold: gGain });
          state.floatingTexts.push({
            x: u.x,
            y: u.y - 28,
            text: '+' + gGain + 'g',
            colour: '#e8c776',
            life: 1.0,
            maxLife: 1.0
          });
          changed = true;
        }
      }
    }

    if (changed) RR.UI.sync(state);
  }

  RR.ECONOMY = {
    canAfford: canAfford,
    spend: spend,
    earn: earn,
    update: update
  };
})(window.RR = window.RR || {});