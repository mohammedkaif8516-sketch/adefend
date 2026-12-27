(function (RR) {
  'use strict';

  function getTodayKey() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  /* === ANCHOR: STATE_CREATE === */
  function createInitialState() {
    var econ = RR.DATA.ECONOMY.starting;
    return {
      phase: 20,
      mode: 'siege',
      timeOfDay: 'day',
      graphics: 'high',
      showAllRanges: true,
      showcaseOpen: false,
      paused: false,
      muted: false,
      manualPaused: false,
      rotatePaused: false,
      dockCollapsed: false,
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
      showcaseEntities: [],
      showPaths: false,
      village: {
        hp: RR.DATA.VILLAGE.maxHp,
        maxHp: RR.DATA.VILLAGE.maxHp,
        hurtFlash: 0
      },
      /* EPIC6_RELICS_STATE */
      villageLevels: { oakhaven: 1, sunmeadow: 1, briarford: 1, highwatch: 1 },
      relics: { phoenix_feather: false, runic_hourglass: false, kings_banner: false },
      phoenixUsedThisWave: false,
      barrageCooldown: 0,
      selectedVillageId: null,
      villageVolleyTimer: 3.5,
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
      gardenTimer: 4.0,
      runeMode: false,
      runeTapCast: null,
      runeStroke: [],
      runeStartTime: 0,
      runeCooldowns: { circle: 0, zigzag: 0, triangle: 0, line: 0 },
      activeRuneZones: [],
      grimoireOpen: false,
      grimoireHand: [],
      activeGrimoireCardId: null,
      grimoireDrops: [],
      raid: {
        lairHp: RR.DATA.RAID.lairMaxHp,
        lairMaxHp: RR.DATA.RAID.lairMaxHp,
        lairHurtFlash: 0,
        raiders: [],
        lootNodes: [],
        garrisonTimer: 3.5,
        spawnLaneToggle: 0,
        status: 'ready'
      },
      runicTraps: [],
      spiritWolves: [],
      campaign: {
        open: false,
        currentChapterId: 'ch1',
        stars: {},
        threeStarAwarded: {},
        lastEarnedStars: 0,
        storyChapterId: null
      },
      deathEffects: [],
      tutorial: {
        active: false,
        step: 0,
        completed: false
      },
      codex: {
        open: false,
        tab: 'codex'
      },
      records: {
        kills: 0,
        runesCast: 0,
        upgrades: 0,
        maxUnitLevel: 1,
        clears: 0,
        claimedAchievements: {},
        dailyDate: getTodayKey(),
        daily: { kills: 0, runesCast: 0, upgrades: 0 },
        claimedDaily: {}
      },
      gameSpeed: 1,
      menuOpen: false,
      debugMode: false,
      waveCycle: 1,
      /* === ANCHOR: STATE_EXTRA_FIELDS === */
      particles: []
    };
  }

  /* === ANCHOR: STATE_PERSISTENCE === */
  function loadPreferences(state) {
    try {
      var raw = localStorage.getItem(RR.DATA.WORLD.saveKey);
      if (!raw) {
        // Default phones to Low graphics on first visit for smooth battery-friendly play
        var isPhone = (navigator.maxTouchPoints > 0 || 'ontouchstart' in window) &&
          Math.min(window.screen.width || window.innerWidth, window.screen.height || window.innerHeight) <= 500;
        if (isPhone) state.graphics = 'low';
        state.tutorial.active = true;
        return;
      }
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
      if (typeof parsed.muted === 'boolean') {
        state.muted = parsed.muted;
      }
      if (parsed.currency) {
        if (typeof parsed.currency.gold === 'number') state.currency.gold = parsed.currency.gold;
        if (typeof parsed.currency.nectar === 'number') state.currency.nectar = parsed.currency.nectar;
        if (typeof parsed.currency.diamonds === 'number') state.currency.diamonds = parsed.currency.diamonds;
      }
      if (parsed.campaign) {
        if (parsed.campaign.currentChapterId) state.campaign.currentChapterId = parsed.campaign.currentChapterId;
        if (parsed.campaign.stars) state.campaign.stars = parsed.campaign.stars;
        if (parsed.campaign.threeStarAwarded) state.campaign.threeStarAwarded = parsed.campaign.threeStarAwarded;
      }
      if (typeof parsed.siegeClears === 'number') state.siegeClears = parsed.siegeClears;
      if (typeof parsed.tutorialCompleted === 'boolean') {
        state.tutorial.completed = parsed.tutorialCompleted;
        state.tutorial.active = !parsed.tutorialCompleted;
      }
      if (parsed.records) {
        var r = parsed.records;
        state.records.kills = r.kills || 0;
        state.records.runesCast = r.runesCast || 0;
        state.records.upgrades = r.upgrades || 0;
        state.records.maxUnitLevel = r.maxUnitLevel || 1;
        state.records.clears = r.clears || 0;
        state.records.claimedAchievements = r.claimedAchievements || {};
        if (r.dailyDate === getTodayKey()) {
          state.records.dailyDate = r.dailyDate;
          state.records.daily = r.daily || { kills: 0, runesCast: 0, upgrades: 0 };
          state.records.claimedDaily = r.claimedDaily || {};
        }
      }
      /* BOARD_PERSISTENCE */
      if (typeof parsed.waveCycle === 'number' && parsed.waveCycle >= 1) {
        state.waveCycle = parsed.waveCycle;
      }
      if (parsed.village && typeof parsed.village.hp === 'number') {
        state.village.hp = Math.max(1, Math.min(state.village.maxHp, parsed.village.hp));
      }
      if (parsed.villageLevels) {
        var vKeys = ['oakhaven', 'sunmeadow', 'briarford', 'highwatch'];
        for (var vi = 0; vi < vKeys.length; vi++) {
          var vk = vKeys[vi];
          if (typeof parsed.villageLevels[vk] === 'number') {
            state.villageLevels[vk] = Math.max(1, Math.min(5, parsed.villageLevels[vk]));
          }
        }
      }
      if (parsed.relics) {
        state.relics.phoenix_feather = !!parsed.relics.phoenix_feather;
        state.relics.runic_hourglass = !!parsed.relics.runic_hourglass;
        state.relics.kings_banner = !!parsed.relics.kings_banner;
      }
      /* ENEMY_PERSISTENCE */
      if (parsed.wave && typeof parsed.wave.current === 'number') {
        state.wave.current = Math.max(0, Math.min(state.wave.total, parsed.wave.current));
        state.wave.kills = parsed.wave.kills || 0;
        if (typeof parsed.wave.villageHpAtStart === 'number') {
          state.wave.villageHpAtStart = parsed.wave.villageHpAtStart;
        }
        if (Array.isArray(parsed.wave.spawnQueue)) {
          state.wave.spawnQueue = parsed.wave.spawnQueue.filter(function (q) {
            return q && q.key && RR.DATA.ENEMIES[q.key];
          });
        }
        state.wave.spawnTimer = typeof parsed.wave.spawnTimer === 'number' ? parsed.wave.spawnTimer : 0.2;
        var hasSavedEnemies = Array.isArray(parsed.activeEnemies) && parsed.activeEnemies.length > 0;
        if (parsed.wave.status === 'running' && (hasSavedEnemies || state.wave.spawnQueue.length > 0)) {
          state.wave.status = 'running';
          state.wave.countdown = 0;
        } else if (parsed.wave.status === 'between' && state.wave.current > 0) {
          state.wave.status = 'between';
          state.wave.countdown = typeof parsed.wave.countdown === 'number' ? parsed.wave.countdown : 12;
        } else {
          state.wave.status = state.wave.current > 0 ? 'between' : 'ready';
          state.wave.countdown = state.wave.current > 0 ? 12 : 0;
        }
      }
      var maxId = state.nextEntityId || 1;
      if (typeof parsed.nextEntityId === 'number' && parsed.nextEntityId > maxId) {
        maxId = parsed.nextEntityId;
      }
      if (Array.isArray(parsed.towers)) {
        state.towers = [];
        for (var ti = 0; ti < parsed.towers.length; ti++) {
          var stw = parsed.towers[ti];
          var tDef = stw && RR.DATA.TOWERS[stw.key];
          if (!tDef) continue;
          var tUid = stw.uid || ('tower_' + maxId++);
          var tNum = parseInt(String(tUid).replace(/[^0-9]/g, ''), 10);
          if (!isNaN(tNum) && tNum >= maxId) maxId = tNum + 1;
          state.towers.push({
            uid: tUid,
            kind: 'tower',
            faction: 'ally',
            padId: stw.padId,
            key: stw.key,
            x: stw.x,
            y: stw.y,
            hp: typeof stw.hp === 'number' ? stw.hp : tDef.stats.hp,
            maxHp: tDef.stats.hp,
            cooldown: 0,
            level: Math.max(1, Math.min(5, stw.level || 1)),
            totalGoldSpent: typeof stw.totalGoldSpent === 'number' ? stw.totalGoldSpent : (tDef.cost.gold || 0),
            priority: stw.priority || 'first',
            recoil: 0,
            curseTimer: 0,
            isActive: true
          });
        }
      }
      if (Array.isArray(parsed.deployedUnits)) {
        state.deployedUnits = [];
        for (var ui = 0; ui < parsed.deployedUnits.length; ui++) {
          var su = parsed.deployedUnits[ui];
          var uDef = su && RR.DATA.UNITS[su.key];
          if (!uDef) continue;
          var uLv = Math.max(1, Math.min(RR.DATA.UPGRADES.maxLevel, su.level || 1));
          var uMaxHp = Math.round(uDef.stats.hp * (RR.DATA.UPGRADES.hpMult[uLv - 1] || 1));
          var uUid = su.uid || ('unit_' + maxId++);
          var uNum = parseInt(String(uUid).replace(/[^0-9]/g, ''), 10);
          if (!isNaN(uNum) && uNum >= maxId) maxId = uNum + 1;
          state.deployedUnits.push({
            uid: uUid,
            kind: 'unit',
            faction: 'ally',
            key: su.key,
            x: su.x,
            y: su.y,
            facing: su.facing || 1,
            level: uLv,
            hp: typeof su.hp === 'number' ? Math.min(uMaxHp, su.hp) : uMaxHp,
            maxHp: uMaxHp,
            cooldown: 0,
            priority: su.priority || 'first',
            animSeed: Math.random() * 6.28,
            attackFlash: 0,
            elementNext: 'fire',
            shotCount: 0,
            totalGoldSpent: typeof su.totalGoldSpent === 'number' ? su.totalGoldSpent : (uDef.cost.gold || 0),
            roleMode: su.key === 'villager' ? (su.roleMode || 'militia') : null,
            harvestTimer: su.key === 'villager' ? 6.0 : 7.0,
            statueTimer: typeof su.statueTimer === 'number' ? Math.max(0, su.statueTimer) : 0,
            statueMax: typeof su.statueMax === 'number' ? Math.max(0, su.statueMax) : 0,
            hurtFlash: 0,
            isActive: true
          });
        }
      }
      if (Array.isArray(parsed.grimoireHand)) {
        state.grimoireHand = parsed.grimoireHand.filter(function (c) {
          return c && c.uid && c.pageId && RR.DATA.GRIMOIRE.pages[c.pageId];
        });
      }
      if (Array.isArray(parsed.activeEnemies)) {
        state.activeEnemies = [];
        for (var ei = 0; ei < parsed.activeEnemies.length; ei++) {
          var se = parsed.activeEnemies[ei];
          var eDef = se && RR.DATA.ENEMIES[se.key];
          if (!eDef || !(se.hp > 0)) continue;
          var eUid = se.uid || ('foe_' + maxId++);
          var eNum = parseInt(String(eUid).replace(/[^0-9]/g, ''), 10);
          if (!isNaN(eNum) && eNum >= maxId) maxId = eNum + 1;
          state.activeEnemies.push({
            uid: eUid,
            faction: 'enemy',
            key: se.key,
            pathId: se.pathId || 'main',
            waypointIndex: typeof se.waypointIndex === 'number' ? se.waypointIndex : 1,
            x: se.x,
            y: se.y,
            facing: se.facing || -1,
            hp: se.hp,
            maxHp: se.maxHp || eDef.stats.hp,
            speed: se.speed || eDef.stats.speed,
            animSeed: Math.random() * 6.28,
            walkPhase: se.walkPhase || 0,
            villageDamage: typeof se.villageDamage === 'number' ? se.villageDamage : 1,
            abilityCooldown: typeof se.abilityCooldown === 'number' ? se.abilityCooldown : 3.5,
            reassembled: !!se.reassembled,
            stoneUsed: !!se.stoneUsed,
            stoneTimer: se.stoneTimer || 0,
            targetsUnits: typeof se.targetsUnits === 'boolean' ? se.targetsUnits : (Math.random() < 0.6),
            attackCooldown: se.attackCooldown || 0,
            isDecoy: !!se.isDecoy,
            slowTimer: se.slowTimer || 0,
            burnTimer: se.burnTimer || 0,
            frostTimer: se.frostTimer || 0,
            markTimer: se.markTimer || 0,
            charmTimer: se.charmTimer || 0,
            armourShred: se.armourShred || 0,
            isActive: true
          });
        }
      }
      state.nextEntityId = maxId;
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
        timeOfDay: state.timeOfDay,
        muted: state.muted,
        currency: {
          gold: state.currency.gold,
          nectar: state.currency.nectar,
          diamonds: state.currency.diamonds
        },
        campaign: {
          currentChapterId: state.campaign.currentChapterId,
          stars: state.campaign.stars,
          threeStarAwarded: state.campaign.threeStarAwarded
        },
        siegeClears: state.siegeClears,
        tutorialCompleted: state.tutorial.completed,
        records: state.records,
        waveCycle: state.waveCycle || 1,
        nextEntityId: state.nextEntityId || 1,
        village: { hp: state.village.hp, maxHp: state.village.maxHp },
        villageLevels: state.villageLevels,
        relics: state.relics,
        wave: {
          current: state.wave.current,
          kills: state.wave.kills,
          status: state.wave.status,
          spawnQueue: state.wave.spawnQueue || [],
          spawnTimer: state.wave.spawnTimer || 0,
          countdown: state.wave.countdown || 0,
          villageHpAtStart: state.wave.villageHpAtStart
        },
        towers: state.towers.map(function (t) {
          return { uid: t.uid, padId: t.padId, key: t.key, x: t.x, y: t.y, hp: t.hp, priority: t.priority, level: t.level || 1, totalGoldSpent: t.totalGoldSpent || 0 };
        }),
        deployedUnits: state.deployedUnits.map(function (u) {
          return {
            uid: u.uid, key: u.key, x: u.x, y: u.y, facing: u.facing,
            level: u.level || 1, hp: u.hp, priority: u.priority,
            totalGoldSpent: u.totalGoldSpent || 0, roleMode: u.roleMode || null,
            statueTimer: u.statueTimer || 0, statueMax: u.statueMax || 0
          };
        }),
        grimoireHand: (state.grimoireHand || []).map(function (c) {
          return { uid: c.uid, pageId: c.pageId };
        }),
        activeEnemies: (state.activeEnemies || []).filter(function (e) {
          return e && e.hp > 0;
        }).map(function (e) {
          return {
            uid: e.uid, key: e.key, pathId: e.pathId, waypointIndex: e.waypointIndex,
            x: e.x, y: e.y, facing: e.facing, hp: e.hp, maxHp: e.maxHp, speed: e.speed,
            walkPhase: e.walkPhase || 0, villageDamage: e.villageDamage,
            abilityCooldown: e.abilityCooldown, reassembled: !!e.reassembled,
            stoneUsed: !!e.stoneUsed, stoneTimer: e.stoneTimer || 0,
            targetsUnits: !!e.targetsUnits, attackCooldown: e.attackCooldown || 0,
            isDecoy: !!e.isDecoy, slowTimer: e.slowTimer || 0, burnTimer: e.burnTimer || 0,
            frostTimer: e.frostTimer || 0, markTimer: e.markTimer || 0,
            charmTimer: e.charmTimer || 0, armourShred: e.armourShred || 0
          };
        })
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
    for (var i = 0; i < RR.DATA.SHOWCASE_ENTITIES.length; i++) {
      if (RR.DATA.SHOWCASE_ENTITIES[i].uid === state.selectedUid) {
        return RR.DATA.SHOWCASE_ENTITIES[i];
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