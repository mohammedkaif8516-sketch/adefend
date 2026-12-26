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

  function update(state, dt) {
    /* === ANCHOR: COMBAT_UPDATE === */
    void state;
    void dt;
  }

  RR.COMBAT = {
    distance: distance,
    canTarget: canTarget,
    update: update
  };
})(window.RR = window.RR || {});