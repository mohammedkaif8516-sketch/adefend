(function (RR) {
  'use strict';

  /* === ANCHOR: STATE_CREATE === */
  function createInitialState() {
    var econ = RR.DATA.ECONOMY.starting;
    return {
      phase: 7,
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
      showPaths: true,
      village: {
        hp: RR.DATA.VILLAGE.maxHp,
        maxHp: RR.DATA.VILLAGE.maxHp,
        hurtFlash: 0
      },
      activeEnemies: [],
      nextEntityId: 1,
      testSpawnCounter: 0,
      towers: [],
      projectiles: [],
      impactEffects: [],
      selectedPadId: null,
      previewTowerKey: null,
      wave: {
        current: 0,
        total: RR.DATA.WAVES.length,
        status: 'ready',
        spawnQueue: [],
        spawnTimer: 0,
        countdown: 0,
        villageHpAtStart: RR.DATA.VILLAGE.maxHp,
        kills: 0
      },
      siegeClears: 0,
      floatingTexts: [],
      toast: { text: '', timer: 0 },
      deployedUnits: [],
      placingUnitKey: null,
      hoverWorld: { x: 640, y: 480, active: false },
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
    if (entity.kind === 'tower') {
      return RR.DATA.TOWERS[entity.key] || null;
    }
    if (entity.faction === 'ally') {
      return RR.DATA.UNITS[entity.key] || null;
    }
    return RR.DATA.ENEMIES[entity.key] || null;
  }

  function getSelectedEntity(state) {
    if (!state.selectedUid) return null;
    for (var u = 0; u < state.deployedUnits.length; u++) {
      if (state.deployedUnits[u].uid === state.selectedUid) {
        return state.deployedUnits[u];
      }
    }
    for (var t = 0; t < state.towers.length; t++) {
      if (state.towers[t].uid === state.selectedUid) {
        return state.towers[t];
      }
    }
    for (var j = 0; j < state.activeEnemies.length; j++) {
      if (state.activeEnemies[j].uid === state.selectedUid) {
        return state.activeEnemies[j];
      }
    }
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