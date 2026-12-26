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

  function update(state, dt) {
    /* === ANCHOR: UNITS_UPDATE === */
    void state;
    void dt;
  }

  RR.UNITS = {
    getDefinition: getDefinition,
    listAll: listAll,
    update: update
  };
})(window.RR = window.RR || {});