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
  var lastFrameTime = 0;
  var lastLowRender = 0;
  var perfTimer = 0;
  var perfFrames = 0;

  /* === ANCHOR: MAIN_CAMERA === */
  function resizeCanvas() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    clampCamera();
  }

  function clampCamera() {
    var W = RR.DATA.WORLD.width;
    var H = RR.DATA.WORLD.height;
    var cam = state.camera;
    cam.targetZoom = Math.max(RR.DATA.WORLD.minZoom, Math.min(RR.DATA.WORLD.maxZoom, cam.targetZoom));
    cam.zoom = Math.max(RR.DATA.WORLD.minZoom, Math.min(RR.DATA.WORLD.maxZoom, cam.zoom));

    var halfW = (window.innerWidth * 0.5) / cam.targetZoom;
    var halfH = (window.innerHeight * 0.5) / cam.targetZoom;

    if (halfW * 2 >= W) {
      cam.targetX = W * 0.5;
    } else {
      cam.targetX = Math.max(halfW - 60, Math.min(W - halfW + 60, cam.targetX));
    }

    if (halfH * 2 >= H) {
      cam.targetY = H * 0.5;
    } else {
      cam.targetY = Math.max(halfH - 60, Math.min(H - halfH + 60, cam.targetY));
    }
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
    state.camera.targetZoom = Math.max(
      RR.DATA.WORLD.minZoom,
      Math.min(RR.DATA.WORLD.maxZoom, state.camera.targetZoom * factor)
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
    var ent = RR.STATE.getSelectedEntity(state);
    if (ent) {
      state.camera.targetX = ent.x;
      state.camera.targetY = ent.y;
      state.camera.targetZoom = Math.max(state.camera.targetZoom, 1.15);
      clampCamera();
    }
    RR.UI.sync(state);
  }

  /* === ANCHOR: MAIN_INPUT === */
  function handleCanvasTap(clientX, clientY) {
    var wp = screenToWorld(clientX, clientY);
    if (state.placingUnitKey) {
      var placed = RR.UNITS.deploy(state, state.placingUnitKey, wp.x, wp.y);
      if (!placed) {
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
    // 2. Otherwise check towers, active enemies, and showcase units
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
    canvas.addEventListener('pointerdown', function (ev) {
      canvas.setPointerCapture(ev.pointerId);
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(pointers);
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
      }
    });

    window.addEventListener('keyup', function (ev) {
      delete keysDown[ev.key.toLowerCase()];
    });

    window.addEventListener('resize', resizeCanvas);

    // Pause cleanly when browser tab is hidden
    document.addEventListener('visibilitychange', function () {
      state.paused = document.hidden;
      if (!state.paused) {
        lastFrameTime = performance.now();
        lastLowRender = lastFrameTime;
      }
      RR.UI.sync(state);
    });
  }

  /* === ANCHOR: MAIN_LOOP === */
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

    var dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    state.elapsed += dt;
    updateCamera(dt);
    RR.RENDERER.updateParticles(state, dt);
    RR.UNITS.update(state, dt);
    RR.ENEMIES.update(state, dt);
    RR.COMBAT.update(state, dt);
    RR.GRIMOIRE.update(state, dt);
    RR.RUNES.update(state, dt);

    RR.RENDERER.render(ctx, canvas, state);

    perfFrames++;
    perfTimer += dt;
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
    RR.RENDERER.buildMapCache();
    RR.RENDERER.initParticles(state);
    RR.GRIMOIRE.init(state);
    RR.RUNES.init(state);
    resizeCanvas();
    bindInput();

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
        RR.UI.sync(state);
      },
      onToggleShowcase: function () {
        state.showcaseOpen = !state.showcaseOpen;
        RR.UI.sync(state);
      },
      onZoomBy: function (factor) {
        zoomAroundPoint(factor, window.innerWidth * 0.5, window.innerHeight * 0.5);
      },
      onResetCamera: resetCamera,
      onSelectEntity: function (uid) {
        state.selectedUid = uid;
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
          RR.UI.sync(state);
        }
      },
      onSellSelectedTower: function () {
        if (state.selectedUid) {
          if (!RR.COMBAT.sellTower(state, state.selectedUid)) {
            RR.UNITS.dismiss(state, state.selectedUid);
          }
          RR.UI.sync(state);
        }
      },
      onSelectPlaceUnit: function (key) {
        state.placingUnitKey = state.placingUnitKey === key ? null : key;
        state.selectedPadId = null;
        state.selectedUid = null;
        RR.UI.sync(state);
      },
      onStartWave: function () {
        RR.ENEMIES.startNextWave(state, true);
      },
      onReplaySiege: function () {
        RR.ENEMIES.resetSiege(state);
      }
    });

    requestAnimationFrame(tick);
  }

  boot();
})(window.RR = window.RR || {});