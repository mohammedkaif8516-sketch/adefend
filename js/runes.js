(function (RR) {
  'use strict';

  /* === ANCHOR: RUNES_CORE === */
  var RUNE_TYPES = {
    circle: { id: 'circle', name: 'Ward Circle' },
    zigzag: { id: 'zigzag', name: 'Lightning Zigzag' },
    triangle: { id: 'triangle', name: 'Ember Triangle' },
    line: { id: 'line', name: 'Frost Wall' }
  };

  function init(state) {
    void state;
  }

  function update(state, dt) {
    void state;
    void dt;
  }

  RR.RUNES = {
    RUNE_TYPES: RUNE_TYPES,
    init: init,
    update: update
  };
})(window.RR = window.RR || {});