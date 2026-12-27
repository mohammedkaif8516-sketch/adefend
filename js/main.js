(function (RR) {
  'use strict';

  /* === ANCHOR: MAIN_VARS === */
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var state = RR.STATE.createInitialState();
  var keysDown = {};
  var pointers = {};
  var dragStart = null;
  var pinchStartDist = 0;
  var pinchStartZoom = 1;
  var didMovePointer = false;
  var longPressTimer = null;
  var longPressTriggered = false;
  var longPressOrigin = null;
  var lastFrameTime = 0;
  var lastLowRender = 0;
  var perfTimer = 0;
  var autoSaveTimer = 0;
  var perfFrames = 0;

  /* === ANCHOR: MAIN_CAMERA === */
  function getEffectiveDpr() {
    return state.graphics === 'low' ? 1 : Math.min(2, window.devicePixelRatio || 1);
  }

  function isTouchMobileOrTablet() {
    var hasTouch = (navigator.maxTouchPoints > 0) || ('ontouchstart' in window);
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return hasTouch && coarse;
  }

  function syncPauseState() {
    var shouldPause = document.hidden || state.manualPaused || state.rotatePaused;
    if (shouldPause !== state.paused) {
      state.paused = shouldPause;
      if (state.paused) {
        RR.AUDIO.suspend();
      } else {
        lastFrameTime = performance.now();
        lastLowRender = lastFrameTime;
        RR.AUDIO.resume();
      }
    }
    RR.UI.sync(state);
  }

  function updateOrientationGuard() {
    state.rotatePaused = isTouchMobileOrTablet() && window.innerHeight > window.innerWidth;
    syncPauseState();
  }

  function requestFullscreenLandscape() {
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    try {
      var p = req ? req.call(el) : null;
      if (p && typeof p.then === 'function') {
        p.then(function () {
          if (screen.orientation && typeof screen.orientation.lock === 'function') {
            screen.orientation.lock('landscape').catch(function () {});
          }
        }).catch(function () {});
      } else if (screen.orientation && typeof screen.orientation.lock === 'function') {
        screen.orientation.lock('landscape').catch(function () {});
      }
    } catch (err) {
      // Gracefully ignore on browsers without fullscreen/orientation lock (e.g. iOS Safari)
    }
  }

  function resizeCanvas() {
    var dpr = getEffectiveDpr();
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    clampCamera();
    updateOrientationGuard();
  }

  function getMinZoom() {
    var fitZoom = Math.max(
      window.innerWidth / RR.DATA.WORLD.width,
      window.innerHeight / RR.DATA.WORLD.height
    );
    return Math.max(RR.DATA.WORLD.minZoom, fitZoom);
  }

  function clampCamera() {
    var W = RR.DATA.WORLD.width;
    var H = RR.DATA.WORLD.height;
    var minZ = getMinZoom();
    var maxZ = Math.max(minZ, RR.DATA.WORLD.maxZoom);
    var cam = state.camera;
    cam.targetZoom = Math.max(minZ, Math.min(maxZ, cam.targetZoom));
    cam.zoom = Math.max(minZ, Math.min(maxZ, cam.zoom));

    var halfW = (window.innerWidth * 0.5) / cam.targetZoom;
    var halfH = (window.innerHeight * 0.5) / cam.targetZoom;
    cam.targetX = halfW * 2 >= W ? W * 0.5 : Math.max(halfW, Math.min(W - halfW, cam.targetX));
    cam.targetY = halfH * 2 >= H ? H * 0.5 : Math.max(halfH, Math.min(H - halfH, cam.targetY));

    var curHalfW = (window.innerWidth * 0.5) / cam.zoom;
    var curHalfH = (window.innerHeight * 0.5) / cam.zoom;
    cam.x = curHalfW * 2 >= W ? W * 0.5 : Math.max(curHalfW, Math.min(W - curHalfW, cam.x));
    cam.y = curHalfH * 2 >= H ? H * 0.5 : Math.max(curHalfH, Math.min(H - curHalfH, cam.y));
  }

  function screenToWorld(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var sx = clientX - rect.left;
    var sy = clientY - rect.top;
    var cam = state.camera;
    return {
      x: (sx - rect.width * 0.5) / cam.zoom + cam.x,
      y: (sy - rect.height * 0.5) / cam.zoom + cam.y
    };
  }

  function zoomAroundPoint(factor, clientX, clientY) {
    var before = screenToWorld(clientX, clientY);
    var minZ = getMinZoom();
    state.camera.targetZoom = Math.max(
      minZ,
      Math.min(Math.max(minZ, RR.DATA.WORLD.maxZoom), state.camera.targetZoom * factor)
    );
    var rect = canvas.getBoundingClientRect();
    var sx = clientX - rect.left;
    var sy = clientY - rect.top;
    state.camera.targetX = before.x - (sx - rect.width * 0.5) / state.camera.targetZoom;
    state.camera.targetY = before.y - (sy - rect.height * 0.5) / state.camera.targetZoom;
    clampCamera();
  }

  function resetCamera() {
    state.camera.targetX = RR.DATA.WORLD.width * 0.5;
    state.camera.targetY = RR.DATA.WORLD.height * 0.5;
    state.camera.targetZoom = RR.DATA.WORLD.defaultZoom;
    clampCamera();
  }

  function focusEntity(uid) {
    state.selectedUid = uid;
    RR.UI.sync(state);
  }

  /* === ANCHOR: MAIN_INPUT === */
  function cancelLongPress() {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
    longPressOrigin = null;
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    var lenSq = dx * dx + dy * dy;
    if (lenSq < 1) return RR.COMBAT.distance(px, py, ax, ay);
    var t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    return RR.COMBAT.distance(px, py, ax + t * dx, ay + t * dy);
  }

  function findContextTarget(wx, wy) {
    for (var u = 0; u < state.deployedUnits.length; u++) {
      if (RR.COMBAT.distance(wx, wy, state.deployedUnits[u].x, state.deployedUnits[u].y) <= 32) {
        return { kind: 'unit', ref: state.deployedUnits[u] };
      }
    }
    for (var t = 0; t < state.towers.length; t++) {
      if (RR.COMBAT.distance(wx, wy, state.towers[t].x, state.towers[t].y) <= 32) {
        return { kind: 'tower', ref: state.towers[t] };
      }
    }
    for (var w = 0; w < state.spiritWolves.length; w++) {
      if (RR.COMBAT.distance(wx, wy, state.spiritWolves[w].x, state.spiritWolves[w].y) <= 26) {
        return { kind: 'wolf', ref: state.spiritWolves[w], title: 'Spirit Wolf', desc: 'Summoned companion prowling and biting nearby ground foes.' };
      }
    }
    for (var tr = 0; tr < state.runicTraps.length; tr++) {
      if (RR.COMBAT.distance(wx, wy, state.runicTraps[tr].x, state.runicTraps[tr].y) <= 24) {
        return { kind: 'trap', ref: state.runicTraps[tr], title: 'Runic Trap', desc: 'Detonates on ground foes and triggers Shatter on frosted targets.' };
      }
    }
    for (var r = 0; r < state.activeRuneZones.length; r++) {
      var z = state.activeRuneZones[r];
      if (z.type === 'frost_wall') {
        if (distToSegment(wx, wy, z.ax, z.ay, z.bx, z.by) <= 26) {
          return { kind: 'rune', ref: z, title: 'Frost Wall', desc: 'Chills, slows, and damages enemies crossing the ice barrier.' };
        }
      } else if (RR.COMBAT.distance(wx, wy, z.x, z.y) <= Math.min(54, z.radius)) {
        var infoMap = {
          ward: ['Ward Rune', 'Heals and cleanses allies while slowing enemies inside.'],
          lightning_rune: ['Lightning Rune', 'Periodically zaps nearby enemies with chain lightning.'],
          fire_rune: ['Fire Rune', 'Pulses ember heat that burns and damages foes in range.']
        };
        var meta = infoMap[z.type] || ['Rune Effect', 'Active ground rune spell.'];
        return { kind: 'rune', ref: z, title: meta[0], desc: meta[1] };
      }
    }
    return null;
  }

  function handleCanvasTap(clientX, clientY) {
    var wp = screenToWorld(clientX, clientY);
    if (state.activeGrimoireCardId) {
      RR.GRIMOIRE.castTargetedCard(state, state.activeGrimoireCardId, wp.x, wp.y);
      return;
    }
    if (state.runeTapCast) {
      RR.RUNES.castRune(state, state.runeTapCast, wp.x, wp.y, 1.0, null);
      state.runeTapCast = null;
      RR.UI.sync(state);
      return;
    }
    if (state.placingUnitKey) {
      var placed = RR.UNITS.deploy(state, state.placingUnitKey, wp.x, wp.y);
      if (placed) {
        RR.STATE.savePreferences(state);
      } else {
        state.toast.text = 'Cannot deploy there — pick open meadow ground';
        state.toast.timer = 1.8;
        RR.AUDIO.playUiClick(180);
      }
      RR.UI.sync(state);
      return;
    }
    // 1. Check empty build pads first
    var pads = RR.DATA.BUILD_PADS;
    for (var p = 0; p < pads.length; p++) {
      if (RR.COMBAT.getTowerOnPad(state, pads[p].id)) continue;
      if (RR.COMBAT.distance(wp.x, wp.y, pads[p].x, pads[p].y) < 30) {
        state.selectedPadId = pads[p].id;
        state.previewTowerKey = 'watchtower';
        state.selectedUid = null;
        RR.AUDIO.playUiClick(440);
        RR.UI.sync(state);
        return;
      }
    }
    /* EPIC1_VILLAGE_TAP */
    // 1b. Check the 4 upgradeable villages
    if (RR.DATA.VILLAGES) {
      var vIds = Object.keys(RR.DATA.VILLAGES);
      for (var vi = 0; vi < vIds.length; vi++) {
        var vil = RR.DATA.VILLAGES[vIds[vi]];
        if (RR.COMBAT.distance(wp.x, wp.y, vil.x, vil.y) < 72) {
          state.selectedVillageId = vil.id;
          state.selectedUid = null;
          state.selectedPadId = null;
          state.previewTowerKey = null;
          RR.AUDIO.playUiClick(450);
          RR.UI.sync(state);
          return;
        }
      }
    }
    // 2. Otherwise check towers, active enemies, and showcase units
    state.selectedVillageId = null;
    state.selectedPadId = null;
    state.previewTowerKey = null;
    var best = null;
    var bestDist = 36;
    var pool = state.deployedUnits.concat(state.towers, state.activeEnemies, state.showcaseEntities);
    for (var i = 0; i < pool.length; i++) {
      var e = pool[i];
      var dist = RR.COMBAT.distance(wp.x, wp.y, e.x, e.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = e;
      }
    }
    state.selectedUid = best ? best.uid : null;
    RR.AUDIO.playUiClick(best ? 420 : 280);
    RR.UI.sync(state);
  }

  function bindInput() {
    document.addEventListener('pointerdown', function (ev) {
      if (RR.UI.isContextMenuOpen() && !ev.target.closest('#context-menu')) {
        RR.UI.closeContextMenu();
      }
    });

    canvas.addEventListener('pointerdown', function (ev) {
      if (ev.button === 2) return;
      canvas.setPointerCapture(ev.pointerId);
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(pointers);
      longPressTriggered = false;
      cancelLongPress();
      if (ids.length === 1) {
        longPressOrigin = { x: ev.clientX, y: ev.clientY };
        longPressTimer = setTimeout(function () {
          longPressTimer = null;
          if (Object.keys(pointers).length !== 1) return;
          var wpLp = screenToWorld(ev.clientX, ev.clientY);
          var hit = findContextTarget(wpLp.x, wpLp.y);
          if (hit) {
            longPressTriggered = true;
            didMovePointer = true;
            dragStart = null;
            state.runeStroke = [];
            RR.UI.openContextMenu(state, hit, ev.clientX, ev.clientY);
          }
        }, 500);
      }
      if (ids.length === 1 && state.runeMode) {
        var startW = screenToWorld(ev.clientX, ev.clientY);
        state.runeStroke = [startW];
        state.runeStartTime = performance.now();
        didMovePointer = true;
        return;
      }
      if (ids.length === 1) {
        dragStart = {
          x: ev.clientX,
          y: ev.clientY,
          camX: state.camera.targetX,
          camY: state.camera.targetY
        };
        didMovePointer = false;
        canvas.classList.add('dragging');
      } else if (ids.length === 2) {
        var p1 = pointers[ids[0]];
        var p2 = pointers[ids[1]];
        pinchStartDist = RR.COMBAT.distance(p1.x, p1.y, p2.x, p2.y);
        pinchStartZoom = state.camera.targetZoom;
        didMovePointer = true;
      }
    });

    canvas.addEventListener('pointermove', function (ev) {
      if (state.placingUnitKey) {
        var hw = screenToWorld(ev.clientX, ev.clientY);
        state.hoverWorld.x = hw.x;
        state.hoverWorld.y = hw.y;
        state.hoverWorld.active = true;
      }
      if (!pointers[ev.pointerId]) return;
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(pointers);

      if (ids.length > 1) cancelLongPress();
      if (longPressOrigin && RR.COMBAT.distance(longPressOrigin.x, longPressOrigin.y, ev.clientX, ev.clientY) > 8) {
        cancelLongPress();
      }
      if (longPressTriggered) return;
      if (ids.length === 2 && pinchStartDist > 0) {
        var p1 = pointers[ids[0]];
        var p2 = pointers[ids[1]];
        var dist = RR.COMBAT.distance(p1.x, p1.y, p2.x, p2.y);
        var ratio = dist / pinchStartDist;
        state.camera.targetZoom = Math.max(
          RR.DATA.WORLD.minZoom,
          Math.min(RR.DATA.WORLD.maxZoom, pinchStartZoom * ratio)
        );
        clampCamera();
        return;
      }

      if (ids.length === 1 && state.runeMode && state.runeStroke.length > 0) {
        var pt = screenToWorld(ev.clientX, ev.clientY);
        var prev = state.runeStroke[state.runeStroke.length - 1];
        if (RR.COMBAT.distance(prev.x, prev.y, pt.x, pt.y) > 6) {
          state.runeStroke.push(pt);
        }
        return;
      }
      if (ids.length === 1 && dragStart) {
        var dx = ev.clientX - dragStart.x;
        var dy = ev.clientY - dragStart.y;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
          didMovePointer = true;
        }
        state.camera.targetX = dragStart.camX - dx / state.camera.zoom;
        state.camera.targetY = dragStart.camY - dy / state.camera.zoom;
        clampCamera();
      }
    });

    function releasePointer(ev) {
      cancelLongPress();
      if (longPressTriggered) {
        delete pointers[ev.pointerId];
        if (Object.keys(pointers).length === 0) {
          longPressTriggered = false;
          dragStart = null;
          canvas.classList.remove('dragging');
        }
        return;
      }
      if (state.runeMode && state.runeStroke.length > 0) {
        RR.RUNES.finishStroke(state);
        delete pointers[ev.pointerId];
        return;
      }
      var wasSingleTap = !didMovePointer && Object.keys(pointers).length === 1;
      delete pointers[ev.pointerId];
      if (Object.keys(pointers).length === 0) {
        dragStart = null;
        pinchStartDist = 0;
        canvas.classList.remove('dragging');
        if (wasSingleTap) {
          handleCanvasTap(ev.clientX, ev.clientY);
        }
      }
    }

    canvas.addEventListener('pointerup', releasePointer);
    canvas.addEventListener('pointercancel', releasePointer);

    canvas.addEventListener(
      'wheel',
      function (ev) {
        ev.preventDefault();
        var factor = ev.deltaY < 0 ? 1.1 : 0.9;
        zoomAroundPoint(factor, ev.clientX, ev.clientY);
      },
      { passive: false }
    );

    window.addEventListener('keydown', function (ev) {
      keysDown[ev.key.toLowerCase()] = true;
      if (ev.key === '+' || ev.key === '=') {
        zoomAroundPoint(1.15, window.innerWidth * 0.5, window.innerHeight * 0.5);
      } else if (ev.key === '-') {
        zoomAroundPoint(0.86, window.innerWidth * 0.5, window.innerHeight * 0.5);
      } else if (ev.key === '0') {
        resetCamera();
      } else if (ev.key === 'Escape') {
        state.placingUnitKey = null;
        state.runeMode = false;
        state.runeTapCast = null;
        state.activeGrimoireCardId = null;
        state.selectedPadId = null;
        state.selectedUid = null;
        state.showcaseOpen = false;
        state.grimoireOpen = false;
        state.campaign.open = false;
        state.codex.open = false;
        state.menuOpen = false;
        RR.UI.closeContextMenu();
        RR.UI.sync(state);
      }
    });

    window.addEventListener('keyup', function (ev) {
      delete keysDown[ev.key.toLowerCase()];
    });

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('orientationchange', function () {
      setTimeout(resizeCanvas, 120);
    });

    // Desktop right-click opens context menu on units, towers, traps, wolves, or runes
    canvas.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
      var wp = screenToWorld(ev.clientX, ev.clientY);
      var hit = findContextTarget(wp.x, wp.y);
      if (hit) {
        RR.UI.openContextMenu(state, hit, ev.clientX, ev.clientY);
      } else {
        RR.UI.closeContextMenu();
      }
    });

    // Pause cleanly when browser tab is hidden & flush board save on exit/refresh
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) RR.STATE.savePreferences(state);
      syncPauseState();
    });
    window.addEventListener('beforeunload', function () {
      RR.STATE.savePreferences(state);
    });
    window.addEventListener('pagehide', function () {
      RR.STATE.savePreferences(state);
    });
  }

  /* === ANCHOR: MAIN_LOOP === */
  function focusTutorialStep() {
    if (!state.tutorial || !state.tutorial.active) return;
    var steps = RR.DATA.TUTORIAL_STEPS || [];
    var cur = steps[state.tutorial.step];
    if (cur && cur.worldTarget) {
      state.camera.targetX = cur.worldTarget.x;
      state.camera.targetY = cur.worldTarget.y;
      clampCamera();
    }
  }

  function checkTutorialProgress() {
    if (!state.tutorial || !state.tutorial.active) return;
    var steps = RR.DATA.TUTORIAL_STEPS || [];
    var cur = steps[state.tutorial.step];
    if (!cur || !cur.action) return;
    var done = false;
    if (cur.action === 'select_pad') {
      done = !!state.selectedPadId || state.towers.length > 0;
    } else if (cur.action === 'build_tower') {
      done = state.towers.length > 0;
    } else if (cur.action === 'pick_unit') {
      done = !!state.placingUnitKey || state.deployedUnits.length > 0;
    } else if (cur.action === 'deploy_unit') {
      done = state.deployedUnits.length > 0;
    } else if (cur.action === 'cast_rune') {
      done = (state.activeRuneZones && state.activeRuneZones.length > 0) ||
        (state.records && state.records.runesCast > (state.tutorial.startRunes || 0));
    } else if (cur.action === 'start_wave') {
      done = state.wave.current >= 1 || state.wave.status === 'running';
    }
    if (done) {
      RR.AUDIO.playGold();
      if (state.tutorial.step + 1 >= steps.length) {
        state.tutorial.active = false;
        state.tutorial.completed = true;
        state.toast.text = 'Tutorial Complete! Good luck, Archmage!';
        state.toast.timer = 2.6;
        RR.STATE.savePreferences(state);
      } else {
        state.tutorial.step++;
        focusTutorialStep();
      }
      RR.UI.sync(state);
    }
  }

  function updateCamera(dt) {
    var panSpeed = 480 / state.camera.zoom;
    if (keysDown['w'] || keysDown['arrowup']) state.camera.targetY -= panSpeed * dt;
    if (keysDown['s'] || keysDown['arrowdown']) state.camera.targetY += panSpeed * dt;
    if (keysDown['a'] || keysDown['arrowleft']) state.camera.targetX -= panSpeed * dt;
    if (keysDown['d'] || keysDown['arrowright']) state.camera.targetX += panSpeed * dt;
    clampCamera();

    var smooth = Math.min(1, dt * 12);
    state.camera.x += (state.camera.targetX - state.camera.x) * smooth;
    state.camera.y += (state.camera.targetY - state.camera.y) * smooth;
    state.camera.zoom += (state.camera.targetZoom - state.camera.zoom) * smooth;
    clampCamera();
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (state.paused) return;

    if (!lastFrameTime) lastFrameTime = now;

    // Enforce 30 FPS cap in Low graphics mode
    if (state.graphics === 'low' && now - lastLowRender < 1000 / 30) {
      return;
    }
    lastLowRender = now;

    var rawDt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    var dt = rawDt;
    var simDt = rawDt * (state.gameSpeed || 1);

    state.elapsed += simDt;
    updateCamera(rawDt);
    RR.RENDERER.updateParticles(state, simDt);
    RR.ECONOMY.update(state, simDt);
    RR.UNITS.update(state, simDt);
    RR.ENEMIES.update(state, simDt);
    RR.COMBAT.update(state, simDt);
    RR.GRIMOIRE.update(state, simDt);
    RR.RUNES.update(state, simDt);
    checkTutorialProgress();

    RR.RENDERER.render(ctx, canvas, state);

    perfFrames++;
    perfTimer += dt;
    autoSaveTimer += dt;
    if (autoSaveTimer >= 10) {
      autoSaveTimer = 0;
      RR.STATE.savePreferences(state);
    }
    if (perfTimer >= 0.45) {
      state.fps = perfFrames / perfTimer;
      perfFrames = 0;
      perfTimer = 0;
      RR.UI.syncPerf(state);
    }
  }

  /* === ANCHOR: MAIN_BOOT === */
  function boot() {
    RR.STATE.loadPreferences(state);
    RR.AUDIO.setMuted(state.muted);
    RR.RENDERER.buildMapCache();
    RR.RENDERER.initParticles(state);
    RR.GRIMOIRE.init(state);
    RR.RUNES.init(state);
    bindInput();
    var dprBoot = getEffectiveDpr();
    canvas.width = Math.floor(window.innerWidth * dprBoot);
    canvas.height = Math.floor(window.innerHeight * dprBoot);
    clampCamera();

    RR.UI.init(state, {
      onToggleTime: function () {
        state.timeOfDay = state.timeOfDay === 'day' ? 'night' : 'day';
        RR.STATE.savePreferences(state);
        RR.UI.sync(state);
      },
      onToggleRanges: function () {
        state.showAllRanges = !state.showAllRanges;
        RR.STATE.savePreferences(state);
        RR.UI.sync(state);
      },
      onToggleGraphics: function () {
        state.graphics = state.graphics === 'high' ? 'low' : 'high';
        RR.STATE.savePreferences(state);
        resizeCanvas();
        RR.UI.sync(state);
      },
      onToggleShowcase: function () {
        state.showcaseOpen = !state.showcaseOpen;
        if (state.showcaseOpen) {
          state.grimoireOpen = false;
          state.campaign.open = false;
          state.codex.open = false;
        }
        RR.UI.sync(state);
      },
      onZoomBy: function (factor) {
        zoomAroundPoint(factor, window.innerWidth * 0.5, window.innerHeight * 0.5);
      },
      onResetCamera: resetCamera,
      onSelectEntity: function (uid) {
        state.selectedUid = uid;
        if (!uid) state.selectedVillageId = null;
        RR.UI.sync(state);
      },
      onFocusEntity: focusEntity,
      onTogglePaths: function () {
        state.showPaths = !state.showPaths;
        RR.UI.sync(state);
      },
      onSpawnTestFoe: function () {
        RR.ENEMIES.spawnTestFoe(state);
        RR.UI.sync(state);
      },
      onPreviewTower: function (key) {
        state.previewTowerKey = key;
      },
      onBuildTower: function (key) {
        if (state.selectedPadId) {
          RR.COMBAT.buildTower(state, state.selectedPadId, key);
          RR.STATE.savePreferences(state);
          RR.UI.sync(state);
        }
      },
      onCloseBuildBar: function () {
        state.selectedPadId = null;
        state.previewTowerKey = null;
        RR.UI.sync(state);
      },
      onSetTowerPriority: function (priority) {
        var ent = RR.STATE.getSelectedEntity(state);
        if (ent && (ent.kind === 'tower' || ent.kind === 'unit')) {
          ent.priority = priority;
          RR.STATE.savePreferences(state);
          RR.UI.sync(state);
        }
      },
      onSellSelectedTower: function () {
        if (state.selectedUid) {
          if (!RR.COMBAT.sellTower(state, state.selectedUid)) {
            RR.UNITS.dismiss(state, state.selectedUid);
          }
          RR.STATE.savePreferences(state);
          RR.UI.sync(state);
        }
      },
      onSelectPlaceUnit: function (key) {
        if (state.mode === 'raid') {
          RR.UNITS.spawnRaider(state, key);
          RR.UI.sync(state);
          return;
        }
        state.placingUnitKey = state.placingUnitKey === key ? null : key;
        state.selectedPadId = null;
        state.selectedUid = null;
        RR.UI.sync(state);
      },
      onStartWave: function () {
        RR.ENEMIES.startNextWave(state, true);
      },
      onReplaySiege: function () {
        if (state.mode === 'raid') {
          RR.UNITS.initRaid(state);
          RR.UI.sync(state);
        } else {
          RR.ENEMIES.resetSiege(state);
        }
      },
      onUpgradeSelectedUnit: function () {
        if (state.selectedVillageId && RR.DATA.VILLAGES && RR.DATA.VILLAGES[state.selectedVillageId]) {
          var vDef = RR.DATA.VILLAGES[state.selectedVillageId];
          var curLv = (state.villageLevels && state.villageLevels[vDef.id]) || 1;
          if (curLv < vDef.maxLevel) {
            var vCost = { gold: Math.round(vDef.baseCost * Math.pow(1.75, curLv - 1)), nectar: 0, diamonds: 0 };
            if (RR.ECONOMY.spend(state, vCost)) {
              state.villageLevels[vDef.id] = curLv + 1;
              if (vDef.id === 'briarford') {
                state.village.hp = Math.min(state.village.maxHp, state.village.hp + 4);
              }
              state.floatingTexts.push({
                x: vDef.x, y: vDef.y - 44,
                text: vDef.name + ' Lv ' + (curLv + 1) + '!',
                colour: vDef.colour, life: 1.5, maxLife: 1.5
              });
              RR.AUDIO.playUpgrade(curLv + 1 >= vDef.maxLevel);
              RR.STATE.savePreferences(state);
              RR.UI.sync(state);
            }
          }
          return;
        }
        if (state.selectedUid && (RR.UNITS.upgrade(state, state.selectedUid) || RR.COMBAT.upgradeTower(state, state.selectedUid))) {
          RR.STATE.savePreferences(state);
          RR.UI.sync(state);
        }
      },
      onSetVillagerRole: function (role) {
        var ent = RR.STATE.getSelectedEntity(state);
        if (ent && ent.kind === 'unit' && ent.key === 'villager') {
          ent.roleMode = role;
          RR.STATE.savePreferences(state);
          RR.UI.sync(state);
        }
      },
      onToggleRuneMode: function () {
        state.runeMode = !state.runeMode;
        state.runeTapCast = null;
        state.placingUnitKey = null;
        state.runeStroke = [];
        RR.UI.sync(state);
      },
      onTapRune: function (type) {
        state.runeMode = false;
        state.placingUnitKey = null;
        state.runeTapCast = state.runeTapCast === type ? null : type;
        RR.UI.sync(state);
      },
      onToggleGrimoire: function () {
        state.grimoireOpen = !state.grimoireOpen;
        if (state.grimoireOpen) {
          state.showcaseOpen = false;
          state.campaign.open = false;
          state.codex.open = false;
        }
        RR.UI.sync(state);
      },
      onSelectGrimoireCard: function (cardUid) {
        RR.GRIMOIRE.selectOrCastCard(state, cardUid);
      },
      onTogglePause: function () {
        state.manualPaused = !state.manualPaused;
        syncPauseState();
      },
      onRequestFullscreen: requestFullscreenLandscape,
      onToggleDockCollapse: function () {
        state.dockCollapsed = !state.dockCollapsed;
        RR.UI.sync(state);
      },
      onToggleMode: function () {
        state.mode = state.mode === 'siege' ? 'raid' : 'siege';
        state.timeOfDay = state.mode === 'raid' ? 'night' : 'day';
        state.placingUnitKey = null;
        state.selectedPadId = null;
        state.selectedUid = null;
        if (state.mode === 'raid') {
          RR.UNITS.initRaid(state);
        } else {
          RR.ENEMIES.resetSiege(state);
        }
        RR.UI.sync(state);
      },
      onToggleCampaign: function () {
        state.campaign.open = !state.campaign.open;
        if (state.campaign.open) {
          state.showcaseOpen = false;
          state.grimoireOpen = false;
          state.codex.open = false;
        }
        RR.UI.sync(state);
      },
      onSelectChapter: function (chapterId) {
        var ch = null;
        for (var i = 0; i < RR.DATA.CAMPAIGN.length; i++) {
          if (RR.DATA.CAMPAIGN[i].id === chapterId) ch = RR.DATA.CAMPAIGN[i];
        }
        if (!ch) return;
        state.campaign.currentChapterId = ch.id;
        state.campaign.open = false;
        state.campaign.storyChapterId = ch.id;
        state.mode = ch.mode;
        state.timeOfDay = ch.mode === 'raid' ? 'night' : 'day';
        if (ch.mode === 'raid') {
          RR.UNITS.initRaid(state);
        } else {
          RR.ENEMIES.resetSiege(state);
        }
        RR.AUDIO.playUiClick(430);
        RR.UI.sync(state);
      },
      onCloseStory: function () {
        state.campaign.storyChapterId = null;
        RR.UI.sync(state);
      },
      onToggleAudio: function () {
        state.muted = !state.muted;
        RR.AUDIO.setMuted(state.muted);
        if (!state.muted) RR.AUDIO.playUiClick(440);
        RR.STATE.savePreferences(state);
        RR.UI.sync(state);
      },
      onToggleTutorial: function () {
        state.tutorial.active = !state.tutorial.active;
        if (state.tutorial.active) {
          state.tutorial.step = 0;
          state.tutorial.startRunes = state.records ? state.records.runesCast : 0;
          state.dockCollapsed = false;
          focusTutorialStep();
        }
        RR.UI.sync(state);
      },
      onTutorialStep: function (delta) {
        var max = (RR.DATA.TUTORIAL_STEPS || []).length;
        var next = state.tutorial.step + delta;
        if (next >= max) {
          state.tutorial.active = false;
          state.tutorial.completed = true;
          RR.STATE.savePreferences(state);
        } else {
          state.tutorial.step = Math.max(0, next);
          focusTutorialStep();
        }
        RR.UI.sync(state);
      },
      onTutorialSkip: function () {
        state.tutorial.active = false;
        state.tutorial.completed = true;
        RR.STATE.savePreferences(state);
        RR.UI.sync(state);
      },
      onToggleCodex: function () {
        state.codex.open = !state.codex.open;
        if (state.codex.open) {
          state.showcaseOpen = false;
          state.grimoireOpen = false;
          state.campaign.open = false;
        }
        RR.UI.sync(state);
      },
      onSelectCodexTab: function (tab) {
        state.codex.tab = tab;
        RR.UI.sync(state);
      },
      onToggleSpeed: function () {
        state.gameSpeed = state.gameSpeed === 1 ? 2 : 1;
        RR.UI.sync(state);
      },
      onToggleMenu: function () {
        state.menuOpen = !state.menuOpen;
        if (state.menuOpen) {
          state.showcaseOpen = false;
          state.grimoireOpen = false;
          state.campaign.open = false;
          state.codex.open = false;
        }
        RR.UI.sync(state);
      },
      onToggleDebug: function () {
        state.debugMode = !state.debugMode;
        RR.UI.sync(state);
      },
      onClaimQuest: function (kind, id) {
        var isDaily = kind === 'daily';
        var list = isDaily ? RR.DATA.DAILY_CHALLENGES : RR.DATA.ACHIEVEMENTS;
        var claimed = isDaily ? state.records.claimedDaily : state.records.claimedAchievements;
        if (claimed[id]) return;
        for (var i = 0; i < list.length; i++) {
          if (list[i].id !== id) continue;
          var val = isDaily ? (state.records.daily[list[i].stat] || 0) : (state.records[list[i].stat] || 0);
          if (val >= list[i].target) {
            claimed[id] = true;
            RR.ECONOMY.earn(state, list[i].reward);
            RR.AUDIO.playGold();
            RR.STATE.savePreferences(state);
            RR.UI.sync(state);
          }
          break;
        }
      }
    });

    updateOrientationGuard();
    requestAnimationFrame(tick);
  }

  boot();
})(window.RR = window.RR || {});