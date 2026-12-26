(function (RR) {
  'use strict';

  /* === ANCHOR: STATE_CREATE === */
  function createInitialState() {
    var econ = RR.DATA.ECONOMY.starting;
    return {
      phase: 1,
      mode: 'siege',
      timeOfDay: 'day',
      graphics: 'high',
      showAllRanges: true,
      showcaseOpen: true,
      paused: false,
      elapsed: 0,
      fps: 60,
      selectedUid: null,
      currency: {
        gold: econ.gold,
        nectar: econ.nectar,
        diamonds: econ.diamonds
      },
      camera: {
        x: RR.DATA.WORLD.width * 0.5,
        y: RR.DATA.WORLD.height * 0.5,
        zoom: RR.DATA.WORLD.defaultZoom,
        targetX: RR.DATA.WORLD.width * 0.5,
        targetY: RR.DATA.WORLD.height * 0.5,
        targetZoom: RR.DATA.WORLD.defaultZoom
      },
      showcaseEntities: RR.DATA.SHOWCASE_ENTITIES.map(function (item, idx) {
        return {
          uid: item.uid,
          faction: item.faction,
          key: item.key,
          x: item.x,
          y: item.y,
          facing: item.facing,
          animSeed: idx * 1.37
        };
      }),
      /* === ANCHOR: STATE_EXTRA_FIELDS === */
      particles: []
    };
  }

  /* === ANCHOR: STATE_PERSISTENCE === */
  function loadPreferences(state) {
    try {
      var raw = localStorage.getItem(RR.DATA.WORLD.saveKey);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== RR.DATA.WORLD.saveVersion) return;
      if (parsed.graphics === 'high' || parsed.graphics === 'low') {
        state.graphics = parsed.graphics;
      }
      if (typeof parsed.showAllRanges === 'boolean') {
        state.showAllRanges = parsed.showAllRanges;
      }
      if (parsed.timeOfDay === 'day' || parsed.timeOfDay === 'night') {
        state.timeOfDay = parsed.timeOfDay;
      }
    } catch (err) {
      // Ignore storage errors in private browsing modes.
    }
  }

  function savePreferences(state) {
    try {
      var payload = {
        version: RR.DATA.WORLD.saveVersion,
        graphics: state.graphics,
        showAllRanges: state.showAllRanges,
        timeOfDay: state.timeOfDay
      };
      localStorage.setItem(RR.DATA.WORLD.saveKey, JSON.stringify(payload));
    } catch (err) {
      // Ignore quota/storage errors.
    }
  }

  /* === ANCHOR: STATE_HELPERS === */
  function getEntityDef(entity) {
    if (!entity) return null;
    if (entity.faction === 'ally') {
      return RR.DATA.UNITS[entity.key] || null;
    }
    return RR.DATA.ENEMIES[entity.key] || null;
  }

  function getSelectedEntity(state) {
    if (!state.selectedUid) return null;
    for (var i = 0; i < state.showcaseEntities.length; i++) {
      if (state.showcaseEntities[i].uid === state.selectedUid) {
        return state.showcaseEntities[i];
      }
    }
    return null;
  }

  RR.STATE = {
    createInitialState: createInitialState,
    loadPreferences: loadPreferences,
    savePreferences: savePreferences,
    getEntityDef: getEntityDef,
    getSelectedEntity: getSelectedEntity
  };
})(window.RR = window.RR || {});