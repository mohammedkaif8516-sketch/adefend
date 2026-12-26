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

  function update(state, dt) {
    /* === ANCHOR: ENEMIES_UPDATE === */
    void state;
    void dt;
  }

  RR.ENEMIES = {
    getDefinition: getDefinition,
    listAll: listAll,
    update: update
  };
})(window.RR = window.RR || {});