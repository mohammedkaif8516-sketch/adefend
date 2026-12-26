(function (RR) {
  'use strict';

  var els = {};

  var SUN_SVG =
    '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6">' +
    '<circle cx="10" cy="10" r="3.6"/>' +
    '<path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/>' +
    '</svg>';

  var MOON_SVG =
    '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6">' +
    '<path d="M14.8 12.6A5.8 5.8 0 0 1 7.4 5.2a5.8 5.8 0 1 0 7.4 7.4z"/>' +
    '</svg>';

  /* === ANCHOR: UI_INIT === */
  function init(state, handlers) {
    els = {
      resGold: document.getElementById('res-gold'),
      resNectar: document.getElementById('res-nectar'),
      resDiamonds: document.getElementById('res-diamonds'),
      btnTime: document.getElementById('btn-time-toggle'),
      iconTime: document.getElementById('icon-time'),
      labelTime: document.getElementById('label-time'),
      btnRanges: document.getElementById('btn-ranges-toggle'),
      btnGfx: document.getElementById('btn-gfx-toggle'),
      labelGfx: document.getElementById('label-gfx'),
      btnShowcase: document.getElementById('btn-showcase-toggle'),
      btnShowcaseClose: document.getElementById('btn-showcase-close'),
      showcasePanel: document.getElementById('showcase-panel'),
      showcaseList: document.getElementById('showcase-list'),
      btnZoomIn: document.getElementById('btn-zoom-in'),
      btnZoomOut: document.getElementById('btn-zoom-out'),
      btnZoomReset: document.getElementById('btn-zoom-reset'),
      perfFps: document.getElementById('perf-fps'),
      perfMode: document.getElementById('perf-mode'),
      perfZoom: document.getElementById('perf-zoom'),
      inspectorCard: document.getElementById('inspector-card'),
      inspSwatch: document.getElementById('insp-swatch'),
      inspName: document.getElementById('insp-name'),
      inspMeta: document.getElementById('insp-meta'),
      inspRole: document.getElementById('insp-role'),
      inspAbility: document.getElementById('insp-ability'),
      inspStats: document.getElementById('insp-stats'),
      btnInspClose: document.getElementById('btn-insp-close'),
      pauseBanner: document.getElementById('pause-banner'),
      resVillageHp: document.getElementById('res-village-hp'),
      villageHpPill: document.getElementById('village-hp-pill'),
      btnPaths: document.getElementById('btn-paths-toggle'),
      btnSpawnTest: document.getElementById('btn-spawn-test'),
      buildBar: document.getElementById('build-bar'),
      buildOptions: document.getElementById('build-options'),
      btnBuildClose: document.getElementById('btn-build-close'),
      inspTowerActions: document.getElementById('insp-tower-actions'),
      btnSellTower: document.getElementById('btn-sell-tower'),
      resWave: document.getElementById('res-wave'),
      btnStartWave: document.getElementById('btn-start-wave'),
      labelWaveBtn: document.getElementById('label-wave-btn'),
      waveToast: document.getElementById('wave-toast'),
      resultModal: document.getElementById('result-modal'),
      resultTitle: document.getElementById('result-title'),
      resultBody: document.getElementById('result-body'),
      btnReplaySiege: document.getElementById('btn-replay-siege'),
      unitDockList: document.getElementById('unit-dock-list'),
      dockHint: document.getElementById('dock-hint')
    };

    els.btnTime.addEventListener('click', function () {
      RR.AUDIO.playUiClick(360);
      handlers.onToggleTime();
    });
    els.btnRanges.addEventListener('click', function () {
      RR.AUDIO.playUiClick(390);
      handlers.onToggleRanges();
    });
    els.btnGfx.addEventListener('click', function () {
      RR.AUDIO.playUiClick(320);
      handlers.onToggleGraphics();
    });
    els.btnShowcase.addEventListener('click', function () {
      RR.AUDIO.playUiClick(350);
      handlers.onToggleShowcase();
    });
    els.btnShowcaseClose.addEventListener('click', function () {
      RR.AUDIO.playUiClick(300);
      handlers.onToggleShowcase();
    });
    els.btnZoomIn.addEventListener('click', function () {
      RR.AUDIO.playUiClick(410);
      handlers.onZoomBy(1.18);
    });
    els.btnZoomOut.addEventListener('click', function () {
      RR.AUDIO.playUiClick(310);
      handlers.onZoomBy(0.84);
    });
    els.btnZoomReset.addEventListener('click', function () {
      RR.AUDIO.playUiClick(340);
      handlers.onResetCamera();
    });
    els.btnInspClose.addEventListener('click', function () {
      RR.AUDIO.playUiClick(290);
      handlers.onSelectEntity(null);
    });
    els.btnPaths.addEventListener('click', function () {
      RR.AUDIO.playUiClick(355);
      handlers.onTogglePaths();
    });
    els.btnSpawnTest.addEventListener('click', function () {
      RR.AUDIO.playUiClick(430);
      handlers.onSpawnTestFoe();
    });
    els.btnBuildClose.addEventListener('click', function () {
      RR.AUDIO.playUiClick(280);
      handlers.onCloseBuildBar();
    });
    els.btnSellTower.addEventListener('click', function () {
      handlers.onSellSelectedTower();
    });
    var priBtns = els.inspTowerActions.querySelectorAll('[data-priority]');
    for (var p = 0; p < priBtns.length; p++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          RR.AUDIO.playUiClick(370);
          handlers.onSetTowerPriority(btn.dataset.priority);
        });
      })(priBtns[p]);
    }
    els.btnStartWave.addEventListener('click', function () {
      handlers.onStartWave();
    });
    els.btnReplaySiege.addEventListener('click', function () {
      RR.AUDIO.playUiClick(380);
      handlers.onReplaySiege();
    });
    buildTowerMenu(state, handlers);
    buildUnitDock(state, handlers);

    buildShowcaseList(state, handlers);
    sync(state);
  }

  /* === ANCHOR: UI_SHOWCASE_LIST === */
  function buildShowcaseList(state, handlers) {
    els.showcaseList.innerHTML = '';
    for (var i = 0; i < state.showcaseEntities.length; i++) {
      (function (ent) {
        var def = RR.STATE.getEntityDef(ent);
        if (!def) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'showcase-item';
        btn.dataset.uid = ent.uid;

        var dotClass = ent.faction === 'enemy' ? 'range-dot dashed' : 'range-dot';
        var factionLabel = ent.faction === 'enemy' ? 'Foe' : 'Ally';
        btn.innerHTML =
          '<span class="showcase-item-left">' +
            '<span class="' + dotClass + '" style="background:' + def.rangeColour + '"></span>' +
            '<span>' +
              '<span class="showcase-name">' + def.name + '</span>' +
              '<span class="showcase-tag">' + capitalize(def.type) + ' &middot; Range ' + def.stats.range + '</span>' +
            '</span>' +
          '</span>' +
          '<span class="faction-pill ' + ent.faction + '">' + factionLabel + '</span>';

        btn.addEventListener('click', function () {
          RR.AUDIO.playUiClick(380);
          handlers.onFocusEntity(ent.uid);
        });
        els.showcaseList.appendChild(btn);
      })(state.showcaseEntities[i]);
    }
  }

  /* === ANCHOR: UI_SYNC === */
  function sync(state) {
    els.resGold.textContent = state.currency.gold;
    els.resNectar.textContent = state.currency.nectar;
    els.resDiamonds.textContent = state.currency.diamonds;

    var isDay = state.timeOfDay === 'day';
    els.iconTime.innerHTML = isDay ? SUN_SVG : MOON_SVG;
    els.labelTime.textContent = isDay ? 'Day' : 'Night';
    els.btnTime.setAttribute('aria-pressed', isDay ? 'false' : 'true');

    els.btnRanges.setAttribute('aria-pressed', state.showAllRanges ? 'true' : 'false');

    var isHigh = state.graphics === 'high';
    els.labelGfx.textContent = isHigh ? 'High' : 'Low';
    els.btnGfx.setAttribute('aria-pressed', isHigh ? 'true' : 'false');

    els.btnShowcase.setAttribute('aria-pressed', state.showcaseOpen ? 'true' : 'false');
    els.showcasePanel.classList.toggle('hidden', !state.showcaseOpen);
    els.pauseBanner.classList.toggle('hidden', !state.paused);
    els.resVillageHp.textContent = state.village.hp + '/' + state.village.maxHp;
    els.villageHpPill.classList.toggle('hurt', state.village.hurtFlash > 0);
    els.btnPaths.setAttribute('aria-pressed', state.showPaths ? 'true' : 'false');
    els.resWave.textContent = 'Wave ' + state.wave.current + '/' + state.wave.total;
    var ws = state.wave.status;
    if (ws === 'ready') {
      els.labelWaveBtn.textContent = 'Start Wave 1';
      els.btnStartWave.disabled = false;
    } else if (ws === 'between') {
      els.labelWaveBtn.textContent = 'Early Call (+15g)';
      els.btnStartWave.disabled = false;
    } else if (ws === 'running') {
      els.labelWaveBtn.textContent = 'Wave ' + state.wave.current;
      els.btnStartWave.disabled = true;
    } else {
      els.labelWaveBtn.textContent = 'Finished';
      els.btnStartWave.disabled = true;
    }
    var showToast = state.toast.timer > 0 && !!state.toast.text;
    els.waveToast.classList.toggle('hidden', !showToast);
    if (showToast) els.waveToast.textContent = state.toast.text;
    var showResult = ws === 'victory' || ws === 'defeat';
    els.resultModal.classList.toggle('hidden', !showResult);
    if (showResult) {
      els.resultTitle.textContent = ws === 'victory' ? 'Village Defended!' : 'Ramparts Breached';
      els.resultBody.textContent = ws === 'victory'
        ? 'All ' + state.wave.total + ' waves defeated (' + state.wave.kills + ' foes slain). Replay anytime to earn more gold.'
        : 'The warlock\'s army broke through. Keep your gold, fortify your pads, and try again.';
    }

    // Highlight selected item in showcase drawer
    var items = els.showcaseList.querySelectorAll('.showcase-item');
    for (var i = 0; i < items.length; i++) {
      items[i].classList.toggle('selected', items[i].dataset.uid === state.selectedUid);
    }

    syncBuildBar(state);
    syncUnitDock(state);
    syncInspector(state);
    syncPerf(state);
  }

  function buildTowerMenu(state, handlers) {
    els.buildOptions.innerHTML = '';
    var keys = Object.keys(RR.DATA.TOWERS);
    for (var i = 0; i < keys.length; i++) {
      (function (key) {
        var def = RR.DATA.TOWERS[key];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'build-card';
        btn.dataset.towerKey = key;
        btn.innerHTML =
          '<span class="build-card-top">' +
            '<span class="range-dot" style="background:' + def.rangeColour + '"></span>' +
            '<span class="build-card-name">' + def.name + '</span>' +
          '</span>' +
          '<span class="build-card-meta">' + capitalize(def.targetType) + ' &middot; Rng ' + def.stats.range + '</span>' +
          '<span class="build-card-cost">' + def.cost.gold + ' Gold</span>';
        btn.addEventListener('mouseenter', function () {
          handlers.onPreviewTower(key);
        });
        btn.addEventListener('click', function () {
          handlers.onBuildTower(key);
        });
        els.buildOptions.appendChild(btn);
      })(keys[i]);
    }
  }

  function buildUnitDock(state, handlers) {
    els.unitDockList.innerHTML = '';
    var keys = RR.UNITS.getDeployableGroundKeys();
    for (var i = 0; i < keys.length; i++) {
      (function (key) {
        var def = RR.DATA.UNITS[key];
        if (!def) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'unit-card';
        btn.dataset.unitKey = key;
        var costParts = [];
        if (def.cost.gold) costParts.push(def.cost.gold + 'g');
        if (def.cost.nectar) costParts.push(def.cost.nectar + 'n');
        if (def.cost.diamonds) costParts.push(def.cost.diamonds + '◆');
        var airBadge = def.type === 'flying' ? '<span class="air-badge">Air</span>' : '';
        btn.innerHTML =
          '<span class="unit-card-top">' +
            '<span class="range-dot" style="background:' + def.rangeColour + '"></span>' +
            '<span class="unit-card-name">' + def.name + '</span>' +
            airBadge +
          '</span>' +
          '<span class="unit-card-cost">' + costParts.join(' · ') + '</span>';
        btn.addEventListener('click', function () {
          RR.AUDIO.playUiClick(390);
          handlers.onSelectPlaceUnit(key);
        });
        els.unitDockList.appendChild(btn);
      })(keys[i]);
    }
  }

  function syncUnitDock(state) {
    var cards = els.unitDockList.querySelectorAll('.unit-card');
    for (var i = 0; i < cards.length; i++) {
      var key = cards[i].dataset.unitKey;
      var def = RR.DATA.UNITS[key];
      cards[i].classList.toggle('active', state.placingUnitKey === key);
      cards[i].disabled = !RR.ECONOMY.canAfford(state, def.cost);
    }
    if (state.placingUnitKey && RR.DATA.UNITS[state.placingUnitKey]) {
      els.dockHint.textContent = 'Tap meadow to place ' + RR.DATA.UNITS[state.placingUnitKey].name + ' (tap card again to cancel)';
    } else {
      els.dockHint.textContent = 'Tap a hero, then tap meadow to deploy';
    }
  }

  function syncBuildBar(state) {
    var show = !!state.selectedPadId;
    els.buildBar.classList.toggle('hidden', !show);
    if (!show) return;
    var cards = els.buildOptions.querySelectorAll('.build-card');
    for (var i = 0; i < cards.length; i++) {
      var def = RR.DATA.TOWERS[cards[i].dataset.towerKey];
      cards[i].disabled = !RR.ECONOMY.canAfford(state, def.cost);
    }
  }

  function syncInspector(state) {
    var ent = RR.STATE.getSelectedEntity(state);
    if (!ent) {
      els.inspectorCard.classList.add('hidden');
      return;
    }
    var def = RR.STATE.getEntityDef(ent);
    if (!def) {
      els.inspectorCard.classList.add('hidden');
      return;
    }

    els.inspectorCard.classList.remove('hidden');
    els.inspSwatch.style.background = def.rangeColour;
    els.inspSwatch.className = ent.faction === 'enemy' ? 'range-dot dashed' : 'range-dot';
    els.inspName.textContent = def.name;
    els.inspMeta.textContent =
      (ent.faction === 'ally' ? 'Ally' : 'Enemy') +
      ' · ' +
      capitalize(def.type) +
      ' · Targets ' +
      capitalize(def.targetType);
    els.inspRole.textContent = def.role;
    if (def.ability) {
      els.inspAbility.classList.remove('hidden');
      els.inspAbility.textContent = 'Ability: ' + def.ability + (def.counter ? ' · Counter: ' + def.counter : '');
    } else {
      els.inspAbility.classList.add('hidden');
    }

    var st = def.stats;
    var statList = [
      { label: 'HP', val: ent.isActive ? Math.ceil(ent.hp) + '/' + ent.maxHp : st.hp },
      { label: 'Damage', val: st.damage },
      { label: 'Range', val: st.range },
      { label: 'Armour', val: st.armour }
    ];
    els.inspStats.innerHTML = statList
      .map(function (s) {
        return (
          '<div class="stat-box">' +
            '<span class="stat-label">' + s.label + '</span>' +
            '<span class="stat-val">' + s.val + '</span>' +
          '</div>'
        );
      })
      .join('');
    var isTower = ent.kind === 'tower' || ent.kind === 'unit';
    els.inspTowerActions.classList.toggle('hidden', !isTower);
    if (isTower) {
      var priBtns = els.inspTowerActions.querySelectorAll('[data-priority]');
      for (var p = 0; p < priBtns.length; p++) {
        priBtns[p].setAttribute('aria-pressed', priBtns[p].dataset.priority === ent.priority ? 'true' : 'false');
      }
      var refund = Math.round((def.cost.gold || 0) * 0.7);
      els.btnSellTower.textContent = 'Sell (+' + refund + 'g)';
    }
  }

  function syncPerf(state) {
    els.perfFps.textContent = Math.round(state.fps) + ' FPS';
    els.perfMode.textContent = state.graphics === 'high' ? 'High' : 'Low (30 cap)';
    els.perfZoom.textContent = Math.round(state.camera.zoom * 100) + '%';
  }

  function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  RR.UI = {
    init: init,
    sync: sync,
    syncPerf: syncPerf
  };
})(window.RR = window.RR || {});