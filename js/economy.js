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

  RR.ECONOMY = {
    canAfford: canAfford,
    spend: spend,
    earn: earn
  };
})(window.RR = window.RR || {});