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
      dockHint: document.getElementById('dock-hint'),
      inspUpgradeBox: document.getElementById('insp-upgrade-box'),
      inspLevelBadge: document.getElementById('insp-level-badge'),
      inspUpgradePreview: document.getElementById('insp-upgrade-preview'),
      inspUpgradeMilestone: document.getElementById('insp-upgrade-milestone'),
      btnUpgradeUnit: document.getElementById('btn-upgrade-unit'),
      inspVillagerRole: document.getElementById('insp-villager-role'),
      btnRoleMilitia: document.getElementById('btn-role-militia'),
      btnRoleWorker: document.getElementById('btn-role-worker'),
      btnRuneMode: document.getElementById('btn-rune-mode'),
      runeHint: document.getElementById('rune-hint'),
      runeBtnRow: document.getElementById('rune-btn-row'),
      btnGrimoire: document.getElementById('btn-grimoire-toggle'),
      grimoireCount: document.getElementById('grimoire-count'),
      grimoirePanel: document.getElementById('grimoire-panel'),
      btnGrimoireClose: document.getElementById('btn-grimoire-close'),
      grimoireList: document.getElementById('grimoire-list'),
      grimoireHint: document.getElementById('grimoire-hint'),
      btnPause: document.getElementById('btn-pause-toggle'),
      labelPause: document.getElementById('label-pause'),
      btnFullscreen: document.getElementById('btn-fullscreen-toggle'),
      btnDockCollapse: document.getElementById('btn-dock-collapse'),
      unitDock: document.getElementById('unit-dock'),
      rotateOverlay: document.getElementById('rotate-overlay'),
      btnRotateFullscreen: document.getElementById('btn-rotate-fullscreen')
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
    els.btnUpgradeUnit.addEventListener('click', function () {
      handlers.onUpgradeSelectedUnit();
    });
    els.btnRoleMilitia.addEventListener('click', function () {
      RR.AUDIO.playUiClick(360);
      handlers.onSetVillagerRole('militia');
    });
    els.btnRoleWorker.addEventListener('click', function () {
      RR.AUDIO.playUiClick(410);
      handlers.onSetVillagerRole('worker');
    });
    els.btnRuneMode.addEventListener('click', function () {
      RR.AUDIO.playUiClick(420);
      handlers.onToggleRuneMode();
    });
    els.btnGrimoire.addEventListener('click', function () {
      RR.AUDIO.playUiClick(390);
      handlers.onToggleGrimoire();
    });
    els.btnGrimoireClose.addEventListener('click', function () {
      RR.AUDIO.playUiClick(300);
      handlers.onToggleGrimoire();
    });
    els.btnPause.addEventListener('click', function () {
      RR.AUDIO.playUiClick(330);
      handlers.onTogglePause();
    });
    els.btnFullscreen.addEventListener('click', function () {
      RR.AUDIO.playUiClick(380);
      handlers.onRequestFullscreen();
    });
    els.btnRotateFullscreen.addEventListener('click', function () {
      handlers.onRequestFullscreen();
    });
    els.btnDockCollapse.addEventListener('click', function () {
      RR.AUDIO.playUiClick(340);
      handlers.onToggleDockCollapse();
    });
    els.grimoireList.addEventListener('click', function (ev) {
      var cardBtn = ev.target.closest('[data-card-uid]');
      if (cardBtn) {
        handlers.onSelectGrimoireCard(cardBtn.dataset.cardUid);
      }
    });
    var rBtns = els.runeBtnRow.querySelectorAll('[data-rune]');
    for (var rb = 0; rb < rBtns.length; rb++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          RR.AUDIO.playUiClick(400);
          handlers.onTapRune(btn.dataset.rune);
        });
      })(rBtns[rb]);
    }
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
    for (var i = 0; i < RR.DATA.SHOWCASE_ENTITIES.length; i++) {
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
      })(RR.DATA.SHOWCASE_ENTITIES[i]);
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
    els.rotateOverlay.classList.toggle('hidden', !state.rotatePaused);
    els.pauseBanner.classList.toggle('hidden', !state.paused || state.rotatePaused);
    els.btnPause.setAttribute('aria-pressed', state.manualPaused ? 'true' : 'false');
    els.labelPause.textContent = state.manualPaused ? 'Resume' : 'Pause';
    els.unitDock.classList.toggle('collapsed', !!state.dockCollapsed);
    els.btnDockCollapse.setAttribute('aria-expanded', state.dockCollapsed ? 'false' : 'true');
    els.btnDockCollapse.textContent = state.dockCollapsed ? '▴' : '▾';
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
    syncRunes(state);
    syncGrimoire(state);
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

  function syncRunes(state) {
    els.btnRuneMode.setAttribute('aria-pressed', state.runeMode ? 'true' : 'false');
    var canvasEl = document.getElementById('game-canvas');
    if (canvasEl) canvasEl.classList.toggle('rune-draw', state.runeMode || !!state.runeTapCast);
    if (state.runeMode) {
      els.runeHint.textContent = 'Sketch ◯ Ward, ⚡ Bolt, △ Fire, or ━ Frost';
    } else if (state.runeTapCast && RR.DATA.RUNES[state.runeTapCast]) {
      els.runeHint.textContent = 'Tap battlefield to cast ' + RR.DATA.RUNES[state.runeTapCast].name;
    } else {
      els.runeHint.textContent = 'Tap a rune or use Draw Rune';
    }
    var rBtns = els.runeBtnRow.querySelectorAll('[data-rune]');
    for (var i = 0; i < rBtns.length; i++) {
      var type = rBtns[i].dataset.rune;
      var cd = state.runeCooldowns[type] || 0;
      rBtns[i].disabled = cd > 0;
      rBtns[i].setAttribute('aria-pressed', state.runeTapCast === type ? 'true' : 'false');
      var cdEl = rBtns[i].querySelector('[data-cd]');
      if (cdEl) cdEl.textContent = cd > 0 ? Math.ceil(cd) + 's' : '';
    }
  }

  function syncGrimoire(state) {
    var hand = state.grimoireHand || [];
    els.grimoireCount.textContent = hand.length;
    els.btnGrimoire.setAttribute('aria-pressed', state.grimoireOpen ? 'true' : 'false');
    els.grimoirePanel.classList.toggle('hidden', !state.grimoireOpen);
    if (!state.grimoireOpen) return;
    if (state.activeGrimoireCardId) {
      els.grimoireHint.textContent = 'Tap the battlefield to cast or summon the selected page.';
    } else {
      els.grimoireHint.textContent = 'Defeated foes drop new pages (max ' + RR.DATA.GRIMOIRE.maxHand + '). Tap a page to use.';
    }
    if (!hand.length) {
      els.grimoireList.innerHTML = '<div class="grimoire-empty">No pages in hand. Defeat enemies to collect new pages.</div>';
      return;
    }
    els.grimoireList.innerHTML = hand
      .map(function (c) {
        var def = RR.DATA.GRIMOIRE.pages[c.pageId];
        if (!def) return '';
        var activeCls = state.activeGrimoireCardId === c.uid ? ' active' : '';
        var kindCls = def.kind === 'summon' ? ' summon' : '';
        return (
          '<button type="button" class="page-card' + activeCls + '" data-card-uid="' + c.uid + '">' +
            '<span class="page-card-top">' +
              '<span class="page-card-title">' + def.name + '</span>' +
              '<span class="page-kind' + kindCls + '">' + def.kind + '</span>' +
            '</span>' +
            '<span class="page-desc">' + def.desc + '</span>' +
          '</button>'
        );
      })
      .join('');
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

    var st = ent.kind === 'unit' ? RR.UNITS.getStatsAtLevel(ent.key, ent.level || 1) : def.stats;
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
      var baseGold = ent.kind === 'unit' ? (ent.totalGoldSpent || def.cost.gold || 0) : (def.cost.gold || 0);
      var refund = Math.round(baseGold * 0.7);
      els.btnSellTower.textContent = (ent.kind === 'unit' ? 'Dismiss' : 'Sell') + ' (+' + refund + 'g)';
    }
    var isUnit = ent.kind === 'unit';
    els.inspUpgradeBox.classList.toggle('hidden', !isUnit);
    var isVillager = isUnit && ent.key === 'villager';
    els.inspVillagerRole.classList.toggle('hidden', !isVillager);
    if (isVillager) {
      els.btnRoleMilitia.setAttribute('aria-pressed', ent.roleMode !== 'worker' ? 'true' : 'false');
      els.btnRoleWorker.setAttribute('aria-pressed', ent.roleMode === 'worker' ? 'true' : 'false');
    }
    if (isUnit) {
      var lv = ent.level || 1;
      var maxLv = RR.DATA.UPGRADES.maxLevel;
      els.inspLevelBadge.textContent = lv >= maxLv ? 'Lv 8 · Ascended' : 'Lv ' + lv + ' / ' + maxLv;
      els.inspUpgradeMilestone.textContent = RR.UNITS.getMilestoneText(ent.key, lv);
      if (lv >= maxLv) {
        els.inspUpgradePreview.textContent = 'Max Form Reached';
        els.btnUpgradeUnit.textContent = 'Ascended (Max Level)';
        els.btnUpgradeUnit.disabled = true;
      } else {
        var nextSt = RR.UNITS.getStatsAtLevel(ent.key, lv + 1);
        var cost = RR.UNITS.getUpgradeCost(ent.key, lv + 1);
        els.inspUpgradePreview.textContent =
          'DMG ' + st.damage + '→' + nextSt.damage +
          ' · RNG ' + st.range + '→' + nextSt.range +
          ' · SPD ' + st.attackSpeed + '→' + nextSt.attackSpeed;
        var cParts = [];
        if (cost.gold) cParts.push(cost.gold + 'g');
        if (cost.nectar) cParts.push(cost.nectar + 'n');
        if (cost.diamonds) cParts.push(cost.diamonds + '◆');
        els.btnUpgradeUnit.textContent = 'Upgrade to Lv ' + (lv + 1) + ' (' + cParts.join(' · ') + ')';
        els.btnUpgradeUnit.disabled = !RR.ECONOMY.canAfford(state, cost);
      }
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