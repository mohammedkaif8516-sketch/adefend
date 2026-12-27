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
      btnRotateFullscreen: document.getElementById('btn-rotate-fullscreen'),
      btnModeToggle: document.getElementById('btn-mode-toggle'),
      labelMode: document.getElementById('label-mode'),
      bossBanner: document.getElementById('boss-banner'),
      bossName: document.getElementById('boss-name'),
      bossHpText: document.getElementById('boss-hp-text'),
      bossHpFill: document.getElementById('boss-hp-fill'),
      btnCampaign: document.getElementById('btn-campaign-toggle'),
      campaignPanel: document.getElementById('campaign-panel'),
      btnCampaignClose: document.getElementById('btn-campaign-close'),
      campaignList: document.getElementById('campaign-list'),
      campaignSummary: document.getElementById('campaign-summary'),
      storyModal: document.getElementById('story-modal'),
      storyKicker: document.getElementById('story-kicker'),
      storyTitle: document.getElementById('story-title'),
      storyText: document.getElementById('story-text'),
      btnStoryBegin: document.getElementById('btn-story-begin'),
      btnAudio: document.getElementById('btn-audio-toggle'),
      labelAudio: document.getElementById('label-audio'),
      btnTutorial: document.getElementById('btn-tutorial-toggle'),
      tutorialCard: document.getElementById('tutorial-card'),
      tutStep: document.getElementById('tut-step'),
      tutTitle: document.getElementById('tut-title'),
      tutBody: document.getElementById('tut-body'),
      btnTutPrev: document.getElementById('btn-tut-prev'),
      btnTutNext: document.getElementById('btn-tut-next'),
      btnTutSkip: document.getElementById('btn-tut-skip'),
      btnCodex: document.getElementById('btn-codex-toggle'),
      codexBadge: document.getElementById('codex-badge'),
      codexPanel: document.getElementById('codex-panel'),
      btnCodexClose: document.getElementById('btn-codex-close'),
      codexTabs: document.getElementById('codex-tabs'),
      codexBody: document.getElementById('codex-body'),
      btnSpeed: document.getElementById('btn-speed-toggle'),
      labelSpeed: document.getElementById('label-speed'),
      tutStatus: document.getElementById('tut-status'),
      tutDots: document.getElementById('tut-dots'),
      tutPointer: document.getElementById('tut-pointer'),
      tutPointerText: document.getElementById('tut-pointer-text'),
      btnMenu: document.getElementById('btn-menu-toggle'),
      btnMenuClose: document.getElementById('btn-menu-close'),
      gameMenuDrawer: document.getElementById('game-menu-drawer'),
      gameMenuGrid: document.getElementById('game-menu-grid'),
      btnDebug: document.getElementById('btn-debug-toggle'),
      contextMenu: document.getElementById('context-menu')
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
    els.btnModeToggle.addEventListener('click', function () {
      RR.AUDIO.playUiClick(410);
      handlers.onToggleMode();
    });
    els.btnCampaign.addEventListener('click', function () {
      RR.AUDIO.playUiClick(390);
      handlers.onToggleCampaign();
    });
    els.btnCampaignClose.addEventListener('click', function () {
      RR.AUDIO.playUiClick(300);
      handlers.onToggleCampaign();
    });
    els.campaignList.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-chapter-id]');
      if (btn) handlers.onSelectChapter(btn.dataset.chapterId);
    });
    els.btnStoryBegin.addEventListener('click', function () {
      RR.AUDIO.playUiClick(440);
      handlers.onCloseStory();
    });
    els.btnAudio.addEventListener('click', function () {
      handlers.onToggleAudio();
    });
    els.btnTutorial.addEventListener('click', function () {
      RR.AUDIO.playUiClick(390);
      handlers.onToggleTutorial();
    });
    els.btnTutPrev.addEventListener('click', function () {
      RR.AUDIO.playUiClick(330);
      handlers.onTutorialStep(-1);
    });
    els.btnTutNext.addEventListener('click', function () {
      RR.AUDIO.playUiClick(430);
      handlers.onTutorialStep(1);
    });
    els.btnTutSkip.addEventListener('click', function () {
      RR.AUDIO.playUiClick(290);
      handlers.onTutorialSkip();
    });
    els.btnCodex.addEventListener('click', function () {
      RR.AUDIO.playUiClick(390);
      handlers.onToggleCodex();
    });
    els.btnCodexClose.addEventListener('click', function () {
      RR.AUDIO.playUiClick(300);
      handlers.onToggleCodex();
    });
    els.btnSpeed.addEventListener('click', function () {
      RR.AUDIO.playUiClick(410);
      handlers.onToggleSpeed();
    });
    els.codexTabs.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-codex-tab]');
      if (btn) {
        RR.AUDIO.playUiClick(360);
        handlers.onSelectCodexTab(btn.dataset.codexTab);
      }
    });
    els.codexBody.addEventListener('click', function (ev) {
      var claim = ev.target.closest('[data-claim-id]');
      if (claim) {
        handlers.onClaimQuest(claim.dataset.claimKind, claim.dataset.claimId);
      }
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
    // Organize secondary controls inside the Menu drawer for a slim top bar
    var menuBtnIds = [
      'btn-campaign-toggle', 'btn-codex-toggle', 'btn-mode-toggle', 'btn-speed-toggle',
      'btn-time-toggle', 'btn-ranges-toggle', 'btn-paths-toggle', 'btn-gfx-toggle',
      'btn-audio-toggle', 'btn-tutorial-toggle', 'btn-showcase-toggle', 'btn-fullscreen-toggle',
      'btn-spawn-test'
    ];
    for (var mb = 0; mb < menuBtnIds.length; mb++) {
      var node = document.getElementById(menuBtnIds[mb]);
      if (node && els.gameMenuGrid) els.gameMenuGrid.appendChild(node);
    }
    els.btnMenu.addEventListener('click', function () {
      RR.AUDIO.playUiClick(390);
      handlers.onToggleMenu();
    });
    els.btnMenuClose.addEventListener('click', function () {
      RR.AUDIO.playUiClick(300);
      handlers.onToggleMenu();
    });
    els.btnDebug.addEventListener('click', function () {
      RR.AUDIO.playUiClick(350);
      handlers.onToggleDebug();
    });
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
    els.btnAudio.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    els.labelAudio.textContent = state.muted ? 'Muted' : 'Sound';

    els.btnShowcase.setAttribute('aria-pressed', state.showcaseOpen ? 'true' : 'false');
    els.showcasePanel.classList.toggle('hidden', !state.showcaseOpen);
    els.rotateOverlay.classList.toggle('hidden', !state.rotatePaused);
    els.pauseBanner.classList.toggle('hidden', !state.paused || state.rotatePaused);
    els.btnPause.setAttribute('aria-pressed', state.manualPaused ? 'true' : 'false');
    els.labelPause.textContent = state.manualPaused ? 'Resume' : 'Pause';
    els.btnSpeed.setAttribute('aria-pressed', state.gameSpeed > 1 ? 'true' : 'false');
    els.labelSpeed.textContent = state.gameSpeed + '×';
    els.unitDock.classList.toggle('collapsed', !!state.dockCollapsed);
    els.btnDockCollapse.setAttribute('aria-expanded', state.dockCollapsed ? 'false' : 'true');
    els.btnDockCollapse.textContent = state.dockCollapsed ? '▴' : '▾';
    els.resVillageHp.textContent = state.village.hp + '/' + state.village.maxHp;
    els.villageHpPill.classList.toggle('hurt', state.village.hurtFlash > 0);
    els.btnPaths.setAttribute('aria-pressed', state.showPaths ? 'true' : 'false');
    var isRaid = state.mode === 'raid';
    els.btnModeToggle.setAttribute('aria-pressed', isRaid ? 'true' : 'false');
    els.labelMode.textContent = isRaid ? 'Raid' : 'Siege';
    els.resWave.textContent = isRaid
      ? 'Lair ' + Math.ceil(state.raid.lairHp)
      : 'Wave ' + state.wave.current + '/' + state.wave.total;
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
    var raidWin = isRaid && state.raid.status === 'victory';
    var showResult = raidWin || (!isRaid && (ws === 'victory' || ws === 'defeat'));
    els.resultModal.classList.toggle('hidden', !showResult);
    if (showResult) {
      if (raidWin) {
        els.resultTitle.textContent = 'Warlock\'s Lair Destroyed!';
        els.resultBody.textContent = 'Your night raid shattered the citadel! Earned +150g & +5◆. Replay Raid or return to Siege anytime.';
      } else {
        els.resultTitle.textContent = ws === 'victory' ? 'Village Defended!' : 'Ramparts Breached';
        els.resultBody.textContent = ws === 'victory'
          ? 'All ' + state.wave.total + ' waves defeated (' + state.wave.kills + ' foes slain). Replay anytime to earn more gold.'
          : 'The warlock\'s army broke through. Keep your gold, fortify your pads, and try again.';
      }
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
    syncCampaign(state);
    syncTutorial(state);
    syncCodex(state);
    els.btnMenu.setAttribute('aria-pressed', state.menuOpen ? 'true' : 'false');
    els.gameMenuDrawer.classList.toggle('hidden', !state.menuOpen);
    document.body.classList.toggle('debug-mode', !!state.debugMode);
    els.btnDebug.setAttribute('aria-pressed', state.debugMode ? 'true' : 'false');
    els.btnDebug.textContent = state.debugMode ? 'Debug: On (FPS & Send Foe)' : 'Debug: Off (FPS & Send Foe)';
    var buildOpts = document.getElementById('build-options');
    if (buildOpts) {
      var towerDescs = {
        watchtower: 'Ground & air · Swift arrows',
        arcane_spire: 'Magic bolts · Pierces armour',
        ember_brazier: 'Splash fire · Burns crowds'
      };
      var cards = buildOpts.querySelectorAll('.build-card[data-tower-key]');
      for (var bc = 0; bc < cards.length; bc++) {
        if (cards[bc].querySelector('.build-card-desc')) continue;
        var descText = towerDescs[cards[bc].dataset.towerKey];
        if (descText) {
          var span = document.createElement('span');
          span.className = 'build-card-desc';
          span.textContent = descText;
          cards[bc].appendChild(span);
        }
      }
    }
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
        var portraitUrl = RR.RENDERER.renderUnitPortraitDataUrl(key);
        btn.innerHTML =
          '<img class="unit-portrait" src="' + portraitUrl + '" alt="" aria-hidden="true">' +
          '<span class="unit-card-info">' +
            '<span class="unit-card-top">' +
              '<span class="range-dot" style="background:' + def.rangeColour + '"></span>' +
              '<span class="unit-card-name">' + def.name + '</span>' +
              airBadge +
            '</span>' +
            '<span class="unit-card-cost">' + costParts.join(' · ') + '</span>' +
          '</span>';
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

  function renderStars(count) {
    var s = '';
    for (var i = 0; i < 3; i++) s += i < count ? '★' : '☆';
    return s;
  }

  function syncCampaign(state) {
    var cmp = state.campaign;
    els.btnCampaign.setAttribute('aria-pressed', cmp.open ? 'true' : 'false');
    els.campaignPanel.classList.toggle('hidden', !cmp.open);
    // Story modal
    var storyCh = null;
    if (cmp.storyChapterId) {
      for (var s = 0; s < RR.DATA.CAMPAIGN.length; s++) {
        if (RR.DATA.CAMPAIGN[s].id === cmp.storyChapterId) storyCh = RR.DATA.CAMPAIGN[s];
      }
    }
    els.storyModal.classList.toggle('hidden', !storyCh);
    if (storyCh) {
      els.storyKicker.textContent = 'Chapter ' + storyCh.num + ' · ' + (storyCh.mode === 'raid' ? 'Night Raid' : 'Day Siege');
      els.storyTitle.textContent = storyCh.title;
      els.storyText.textContent = storyCh.story;
    }
    if (!cmp.open) return;
    var totalStars = 0;
    for (var k = 0; k < RR.DATA.CAMPAIGN.length; k++) {
      totalStars += cmp.stars[RR.DATA.CAMPAIGN[k].id] || 0;
    }
    els.campaignSummary.textContent = 'Stars Earned: ' + totalStars + ' / ' + (RR.DATA.CAMPAIGN.length * 3) + ' · 3-Star clear grants +5◆';
    els.campaignList.innerHTML = RR.DATA.CAMPAIGN
      .map(function (ch) {
        var earned = cmp.stars[ch.id] || 0;
        var activeCls = cmp.currentChapterId === ch.id ? ' active' : '';
        var modeTag = ch.mode === 'raid' ? 'Raid' : ch.waveCount + ' Waves';
        return (
          '<button type="button" class="page-card' + activeCls + '" data-chapter-id="' + ch.id + '">' +
            '<span class="page-card-top">' +
              '<span class="page-card-title">Ch. ' + ch.num + ': ' + ch.title + '</span>' +
              '<span class="chapter-stars">' + renderStars(earned) + '</span>' +
            '</span>' +
            '<span class="page-desc">' + modeTag + ' · ' + ch.story.slice(0, 68) + '…</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function syncTutorial(state) {
    document.body.classList.toggle('low-gfx', state.graphics === 'low');
    var prev = document.querySelectorAll('.tut-highlight');
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove('tut-highlight');
    els.tutPointer.classList.add('hidden');
    var tut = state.tutorial;
    var steps = RR.DATA.TUTORIAL_STEPS || [];
    els.btnTutorial.setAttribute('aria-pressed', tut.active ? 'true' : 'false');
    var tutVisible = !!(tut.active && steps.length);
    els.tutorialCard.classList.toggle('hidden', !tutVisible);
    document.body.classList.toggle('tut-open', tutVisible);
    if (!tut.active || !steps.length) return;
    var idx = Math.max(0, Math.min(steps.length - 1, tut.step));
    var cur = steps[idx];
    els.tutStep.textContent = 'Step ' + (idx + 1) + ' / ' + steps.length;
    els.tutTitle.textContent = cur.title;
    els.tutBody.textContent = cur.body;
    els.tutStatus.textContent = cur.hint || 'Follow the highlight to continue';
    els.btnTutPrev.disabled = idx === 0;
    els.btnTutNext.textContent = idx === steps.length - 1 ? 'Done' : 'Next';
    var dotsHtml = '';
    for (var d = 0; d < steps.length; d++) {
      var cls = d < idx ? 'done' : (d === idx ? 'current' : '');
      dotsHtml += '<span class="tut-dot ' + cls + '"></span>';
    }
    els.tutDots.innerHTML = dotsHtml;

    // Highlight & attach floating pointer to target UI element
    var target = null;
    if (cur.highlightSelector) {
      target = document.querySelector(cur.highlightSelector);
    } else if (cur.highlightId) {
      target = document.getElementById(cur.highlightId);
    }
    if (target) {
      target.classList.add('tut-highlight');
      var rect = target.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        var cx = Math.max(54, Math.min(window.innerWidth - 54, rect.left + rect.width * 0.5));
        var placeBelow = rect.top < 70;
        els.tutPointer.classList.toggle('below', placeBelow);
        els.tutPointerText.textContent = cur.pointerText || 'Tap here';
        els.tutPointer.style.left = Math.round(cx) + 'px';
        els.tutPointer.style.top = Math.round(placeBelow ? rect.bottom + 6 : rect.top - 38) + 'px';
        els.tutPointer.classList.remove('hidden');
      }
    }
  }

  function countClaimableQuests(state) {
    var rec = state.records;
    var n = 0;
    var achs = RR.DATA.ACHIEVEMENTS || [];
    for (var i = 0; i < achs.length; i++) {
      if (!rec.claimedAchievements[achs[i].id] && (rec[achs[i].stat] || 0) >= achs[i].target) n++;
    }
    var dailies = RR.DATA.DAILY_CHALLENGES || [];
    for (var j = 0; j < dailies.length; j++) {
      if (!rec.claimedDaily[dailies[j].id] && (rec.daily[dailies[j].stat] || 0) >= dailies[j].target) n++;
    }
    return n;
  }

  function syncCodex(state) {
    var claimable = countClaimableQuests(state);
    els.codexBadge.textContent = claimable;
    els.codexBadge.classList.toggle('hidden', claimable <= 0);
    els.btnCodex.setAttribute('aria-pressed', state.codex.open ? 'true' : 'false');
    els.codexPanel.classList.toggle('hidden', !state.codex.open);
    if (!state.codex.open) return;
    var tabBtns = els.codexTabs.querySelectorAll('[data-codex-tab]');
    for (var t = 0; t < tabBtns.length; t++) {
      tabBtns[t].setAttribute('aria-pressed', tabBtns[t].dataset.codexTab === state.codex.tab ? 'true' : 'false');
    }
    var rec = state.records;
    if (state.codex.tab === 'codex') {
      var uKeys = Object.keys(RR.DATA.UNITS);
      var eKeys = Object.keys(RR.DATA.ENEMIES);
      var buildings = [
        { name: 'Watchtower', tag: 'Ground & Air', desc: 'Fires rapid arrows at both marching and flying foes. Best all-round opener.' },
        { name: 'Arcane Spire', tag: 'Armour Pierce', desc: 'Fires magic bolts that ignore heavy armour. Counters Golems and Trolls.' },
        { name: 'Ember Brazier', tag: 'Splash AoE', desc: 'Lobs fiery shells that damage and burn clustered ground enemies.' },
        { name: 'Nectar Garden', tag: 'Economy', desc: 'Generates Nectar automatically over time; Druids nearby boost its harvest.' },
        { name: 'Village Ramparts', tag: 'Keep', desc: 'Your stronghold on the west edge. Keep its HP above 0 to win (100% HP = 3 Stars).' }
      ];
      var html = '<div class="codex-section-label">Buildings &amp; Towers (' + buildings.length + ')</div>';
      for (var b = 0; b < buildings.length; b++) {
        html += '<div class="quest-card"><span class="page-card-top"><span class="page-card-title">' + buildings[b].name + '</span><span class="page-kind summon">' + buildings[b].tag + '</span></span><span class="page-desc">' + buildings[b].desc + '</span></div>';
      }
      html += '<div class="codex-section-label">Our Defenders (' + uKeys.length + ')</div>';
      for (var u = 0; u < uKeys.length; u++) {
        var ud = RR.DATA.UNITS[uKeys[u]];
        html += '<div class="quest-card"><span class="page-card-top"><span class="page-card-title"><span class="range-dot" style="background:' + ud.rangeColour + ';margin-right:6px"></span>' + ud.name + '</span><span class="page-kind summon">' + ud.type + '</span></span><span class="page-desc">' + ud.role + '</span></div>';
      }
      html += '<div class="codex-section-label">Warlock\'s Army (' + eKeys.length + ')</div>';
      for (var e = 0; e < eKeys.length; e++) {
        var ed = RR.DATA.ENEMIES[eKeys[e]];
        html += '<div class="quest-card"><span class="page-card-top"><span class="page-card-title"><span class="range-dot dashed" style="background:' + ed.rangeColour + ';margin-right:6px"></span>' + ed.name + '</span><span class="page-kind">' + ed.type + '</span></span><span class="page-desc">' + ed.ability + ' · Counter: ' + ed.counter + '</span></div>';
      }
      els.codexBody.innerHTML = html;
    } else {
      var isDaily = state.codex.tab === 'daily';
      var list = isDaily ? RR.DATA.DAILY_CHALLENGES : RR.DATA.ACHIEVEMENTS;
      var claimedMap = isDaily ? rec.claimedDaily : rec.claimedAchievements;
      els.codexBody.innerHTML = list.map(function (q) {
        var val = isDaily ? (rec.daily[q.stat] || 0) : (rec[q.stat] || 0);
        var done = val >= q.target;
        var claimed = !!claimedMap[q.id];
        var rParts = [];
        if (q.reward.diamonds) rParts.push('+' + q.reward.diamonds + '◆');
        if (q.reward.gold) rParts.push('+' + q.reward.gold + 'g');
        var btnHtml = claimed
          ? '<span class="quest-progress">Claimed</span>'
          : '<button type="button" class="iron-btn wave-btn compact-pill" data-claim-kind="' + (isDaily ? 'daily' : 'ach') + '" data-claim-id="' + q.id + '"' + (done ? '' : ' disabled') + '>Claim ' + rParts.join(' ') + '</button>';
        return '<div class="quest-card' + (claimed ? ' claimed' : '') + '"><span class="page-card-top"><span class="page-card-title">' + q.name + '</span><span class="quest-progress">' + Math.min(val, q.target) + '/' + q.target + '</span></span><span class="page-desc">' + q.desc + '</span><div class="quest-foot"><span class="quest-progress">Reward: ' + rParts.join(' · ') + '</span>' + btnHtml + '</div></div>';
      }).join('');
    }
  }

  function syncUnitCaps(state) {
    var cards = document.querySelectorAll('#unit-dock-list .unit-card[data-unit-key]');
    for (var i = 0; i < cards.length; i++) {
      var key = cards[i].dataset.unitKey;
      var cnt = RR.UNITS.getUnitCount(state, key);
      var cap = RR.UNITS.getUnitCap(key);
      var atCap = state.mode !== 'raid' && cnt >= cap;
      cards[i].classList.toggle('at-cap', atCap);
      var badge = cards[i].querySelector('.unit-cap-badge');
      if (!badge) {
        var costEl = cards[i].querySelector('.unit-card-cost');
        if (costEl) {
          badge = document.createElement('span');
          badge.className = 'unit-cap-badge';
          costEl.appendChild(badge);
        }
      }
      if (badge) badge.textContent = cnt + '/' + cap;
    }
  }

  function syncUnitDock(state) {
    syncUnitCaps(state);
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
      els.dockHint.textContent = state.mode === 'raid'
        ? 'Tap any hero to march east on the Warlock\'s Lair!'
        : 'Tap a hero, then tap meadow to deploy';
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
    /* EPIC1_VILLAGE_INSPECTOR */
    if (state.selectedVillageId && RR.DATA.VILLAGES && RR.DATA.VILLAGES[state.selectedVillageId]) {
      var vil = RR.DATA.VILLAGES[state.selectedVillageId];
      var vLv = (state.villageLevels && state.villageLevels[vil.id]) || 1;
      els.inspectorCard.classList.remove('hidden');
      els.inspSwatch.style.background = vil.colour;
      els.inspSwatch.className = 'range-dot';
      els.inspName.textContent = vil.name;
      els.inspMeta.textContent = 'Stronghold · ' + vil.role;
      els.inspRole.textContent = vil.desc;
      els.inspAbility.classList.add('hidden');
      els.inspStats.innerHTML =
        '<div class="stat-box"><span class="stat-label">Tier</span><span class="stat-val">Lv ' + vLv + '/' + vil.maxLevel + '</span></div>' +
        '<div class="stat-box"><span class="stat-label">Realm HP</span><span class="stat-val">' + state.village.hp + '/' + state.village.maxHp + '</span></div>';
      els.inspTowerActions.classList.add('hidden');
      els.inspVillagerRole.classList.add('hidden');
      els.inspUpgradeBox.classList.remove('hidden');
      els.inspLevelBadge.textContent = vLv >= vil.maxLevel ? 'Lv 5 · Grand Stronghold' : 'Lv ' + vLv + ' / 5';
      els.inspUpgradeMilestone.textContent = vil.desc;
      if (vLv >= vil.maxLevel) {
        els.inspUpgradePreview.textContent = 'Maximum Stronghold Blessing Active';
        els.btnUpgradeUnit.textContent = 'Max Level (Lv 5)';
        els.btnUpgradeUnit.disabled = true;
      } else {
        var vCost = Math.round(vil.baseCost * Math.pow(1.75, vLv - 1));
        els.inspUpgradePreview.textContent = 'Upgrade to Lv ' + (vLv + 1) + ' to strengthen realm blessing';
        els.btnUpgradeUnit.textContent = 'Upgrade ' + vil.name + ' (' + vCost + 'g)';
        els.btnUpgradeUnit.disabled = !RR.ECONOMY.canAfford(state, { gold: vCost });
      }
      return;
    }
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

    /* TOWER_UPGRADE_UI */
    var st = ent.kind === 'unit' ? RR.UNITS.getStatsAtLevel(ent.key, ent.level || 1) : (ent.kind === 'tower' ? RR.COMBAT.getTowerStatsAtLevel(ent.key, ent.level || 1) : def.stats);
    var statList = [
      { label: 'HP', val: (ent.kind === 'unit' && ent.statueTimer > 0) ? 'Statued (' + Math.ceil(ent.statueTimer) + 's)' : (ent.isActive ? Math.ceil(ent.hp) + '/' + ent.maxHp : st.hp) },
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
      var baseGold = ent.totalGoldSpent || def.cost.gold || 0;
      var refund = Math.round(baseGold * 0.7);
      els.btnSellTower.textContent = (ent.kind === 'unit' ? 'Dismiss' : 'Sell') + ' (+' + refund + 'g)';
    }
    //var isUnit = ent.kind === 'unit';
  //  var canUpgrade = isUnit || ent.kind === 'tower';
   // els.inspUpgradeBox.classList.toggle('hidden', !canUpgrade);
    var isUnit = ent.kind === 'unit';
    var canUpgrade = isUnit || ent.kind === 'tower';
    els.inspUpgradeBox.classList.toggle('hidden', !canUpgrade);
    var moveBtn = document.getElementById('btn-move-hero');
    if (!moveBtn && els.inspUpgradeBox) {
      moveBtn = document.createElement('button');
      moveBtn.id = 'btn-move-hero';
      moveBtn.style.cssText = 'margin-top:6px;width:100%;padding:6px 10px;border-radius:6px;border:1.5px solid #d4ab53;background:#3a3022;color:#f5e8cc;font:700 12px "Trebuchet MS",sans-serif;cursor:pointer;';
      els.inspUpgradeBox.appendChild(moveBtn);
    }
    if (moveBtn) {
      var canMove = isUnit && !(ent.statueTimer > 0);
      moveBtn.style.display = canMove ? 'block' : 'none';
      if (canMove) {
        moveBtn.textContent = '✥ Move / Drop Hero';
        moveBtn.onclick = function () {
          state.relocatingUid = ent.uid;
          state.selectedUid = null;
          state.toast.text = 'Hero lifted! Tap any empty tile to drop.';
          state.toast.timer = 3.0;
          if (RR.AUDIO && RR.AUDIO.playUiClick) RR.AUDIO.playUiClick(580);
          RR.UI.sync(state);
        };
      }
    }
    if (ent.kind === 'tower') {
      var tLv = ent.level || 1;
      els.inspLevelBadge.textContent = tLv >= 5 ? 'Lv 5 · Fortress' : 'Lv ' + tLv + ' / 5';
      els.inspUpgradeMilestone.textContent = 'Fortifies damage, range & attack speed';
      if (tLv >= 5) {
        els.inspUpgradePreview.textContent = 'Max Tower Tier Reached';
        els.btnUpgradeUnit.textContent = 'Max Level (Lv 5)';
        els.btnUpgradeUnit.disabled = true;
      } else {
        var tNext = RR.COMBAT.getTowerStatsAtLevel(ent.key, tLv + 1);
        var tCost = RR.COMBAT.getTowerUpgradeCost(ent.key, tLv + 1);
        els.inspUpgradePreview.textContent = 'DMG ' + st.damage + '→' + tNext.damage + ' · RNG ' + st.range + '→' + tNext.range + ' · SPD ' + st.attackSpeed + '→' + tNext.attackSpeed;
        els.btnUpgradeUnit.textContent = 'Upgrade Tower to Lv ' + (tLv + 1) + ' (' + tCost.gold + 'g)';
        els.btnUpgradeUnit.disabled = !RR.ECONOMY.canAfford(state, tCost);
      }
    }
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

  function syncBossBanner(state) {
    var boss = null;
    for (var i = 0; i < state.activeEnemies.length; i++) {
      var e = state.activeEnemies[i];
      if (e.hp > 0 && (e.key === 'elder_dragon' || e.key === 'warlock' || e.key === 'void_sovereign' ||
        e.key === 'abyssal_behemoth' || e.key === 'dread_seraph' || e.key === 'eclipse_overlord')) {
        boss = e;
        if (e.key === 'elder_dragon') break;
      }
    }
    els.bossBanner.classList.toggle('hidden', !boss);
    if (!boss) return;
    var def = RR.STATE.getEntityDef(boss);
    els.bossName.textContent = def ? def.name : 'Boss';
    els.bossHpText.textContent = Math.ceil(boss.hp) + ' / ' + boss.maxHp;
    var pct = boss.maxHp > 0 ? Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100)) : 0;
    els.bossHpFill.style.width = pct.toFixed(1) + '%';
  }

  function syncPerf(state) {
    els.perfFps.textContent = Math.round(state.fps) + ' FPS';
    els.perfMode.textContent = state.graphics === 'high' ? 'High' : 'Low (30 cap)';
    els.perfZoom.textContent = Math.round(state.camera.zoom * 100) + '%';
    syncBossBanner(state);
  }

  function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  var ctxState = { open: false, target: null, confirmSell: false, handlers: null, state: null };

  function closeContextMenu() {
    ctxState.open = false;
    ctxState.target = null;
    ctxState.confirmSell = false;
    if (els.contextMenu) {
      els.contextMenu.classList.add('hidden');
      els.contextMenu.innerHTML = '';
    }
  }

  function positionContextMenu(clientX, clientY) {
    var m = els.contextMenu;
    m.style.left = '0px';
    m.style.top = '0px';
    m.classList.remove('hidden');
    var rect = m.getBoundingClientRect();
    var pad = 10;
    var left = Math.max(pad, Math.min(window.innerWidth - rect.width - pad, clientX));
    var top = Math.max(pad, Math.min(window.innerHeight - rect.height - pad, clientY));
    m.style.left = Math.round(left) + 'px';
    m.style.top = Math.round(top) + 'px';
  }

  function renderContextMenu(clientX, clientY) {
    var t = ctxState.target;
    var st = ctxState.state;
    var m = els.contextMenu;
    if (!t || !st || !m) return;
    m.innerHTML = '';

    if (t.kind === 'unit' || t.kind === 'tower') {
      var ent = t.ref;
      var def = RR.STATE.getEntityDef(ent);
      if (!def) { closeContextMenu(); return; }
      var isUnit = t.kind === 'unit';
      var lv = isUnit ? (ent.level || 1) : 1;
      var baseGold = isUnit ? (ent.totalGoldSpent || def.cost.gold || 0) : (def.cost.gold || 0);
      var refund = Math.round(baseGold * 0.7);

      var head = document.createElement('div');
      head.className = 'ctx-head';
      head.innerHTML = '<span class="ctx-title">' + def.name + '</span>' +
        '<span class="ctx-sub">' + (isUnit ? 'Lv ' + lv + '/8' : 'Tower') + '</span>';
      m.appendChild(head);

      // Info
      var btnInfo = document.createElement('button');
      btnInfo.type = 'button';
      btnInfo.className = 'iron-btn ctx-btn';
      btnInfo.textContent = 'Info & Stats';
      btnInfo.addEventListener('click', function () {
        st.selectedUid = ent.uid;
        st.selectedPadId = null;
        RR.AUDIO.playUiClick(400);
        closeContextMenu();
        sync(st);
      });
      m.appendChild(btnInfo);

      // Upgrade (for units)
      if (isUnit) {
        var btnUpg = document.createElement('button');
        btnUpg.type = 'button';
        btnUpg.className = 'iron-btn upgrade-btn ctx-btn';
        if (lv >= RR.DATA.UPGRADES.maxLevel) {
          btnUpg.textContent = 'Ascended (Max Lv 8)';
          btnUpg.disabled = true;
        } else {
          var cost = RR.UNITS.getUpgradeCost(ent.key, lv + 1);
          var cp = [];
          if (cost.gold) cp.push(cost.gold + 'g');
          if (cost.nectar) cp.push(cost.nectar + 'n');
          if (cost.diamonds) cp.push(cost.diamonds + '◆');
          btnUpg.textContent = 'Upgrade Lv ' + (lv + 1) + ' (' + cp.join(' · ') + ')';
          btnUpg.disabled = !RR.ECONOMY.canAfford(st, cost);
          btnUpg.addEventListener('click', function () {
            if (RR.UNITS.upgrade(st, ent.uid)) {
              RR.STATE.savePreferences(st);
              closeContextMenu();
              sync(st);
            }
          });
        }
        m.appendChild(btnUpg);
      }

      // Target Priority
      var priRow = document.createElement('div');
      priRow.className = 'ctx-pri-row';
      var pris = [['first', 'First'], ['strongest', 'Strong'], ['closest', 'Close']];
      for (var p = 0; p < pris.length; p++) {
        (function (pair) {
          var pb = document.createElement('button');
          pb.type = 'button';
          pb.className = 'iron-btn';
          pb.textContent = pair[1];
          pb.setAttribute('aria-pressed', ent.priority === pair[0] ? 'true' : 'false');
          pb.addEventListener('click', function () {
            ent.priority = pair[0];
            RR.AUDIO.playUiClick(370);
            closeContextMenu();
            sync(st);
          });
          priRow.appendChild(pb);
        })(pris[p]);
      }
      m.appendChild(priRow);

      // Show Range
      var btnRng = document.createElement('button');
      btnRng.type = 'button';
      btnRng.className = 'iron-btn ctx-btn';
      btnRng.textContent = st.selectedUid === ent.uid ? 'Hide Range' : 'Show Range';
      btnRng.addEventListener('click', function () {
        st.selectedUid = st.selectedUid === ent.uid ? null : ent.uid;
        RR.AUDIO.playUiClick(390);
        closeContextMenu();
        sync(st);
      });
      m.appendChild(btnRng);

      // Sell / Dismiss with confirmation
      var btnSell = document.createElement('button');
      btnSell.type = 'button';
      btnSell.className = 'iron-btn danger-btn ctx-btn';
      btnSell.textContent = ctxState.confirmSell
        ? 'Confirm Sell (+' + refund + 'g)?'
        : 'Sell (+' + refund + 'g)';
      btnSell.addEventListener('click', function () {
        if (!ctxState.confirmSell) {
          ctxState.confirmSell = true;
          RR.AUDIO.playUiClick(300);
          renderContextMenu(clientX, clientY);
          return;
        }
        if (t.kind === 'tower') RR.COMBAT.sellTower(st, ent.uid);
        else RR.UNITS.dismiss(st, ent.uid);
        RR.STATE.savePreferences(st);
        closeContextMenu();
        sync(st);
      });
      m.appendChild(btnSell);
    } else {
      // Summons (Spirit Wolf), Runic Traps, and Ground Rune Effects
      var lifeLeft = Math.max(0, t.ref.life || 0).toFixed(1) + 's left';
      var head2 = document.createElement('div');
      head2.className = 'ctx-head';
      head2.innerHTML = '<span class="ctx-title">' + t.title + '</span>' +
        '<span class="ctx-sub">' + lifeLeft + '</span>';
      m.appendChild(head2);

      var infoBox = document.createElement('div');
      infoBox.className = 'ctx-info-box';
      infoBox.textContent = t.desc;
      m.appendChild(infoBox);

      var btnDismiss = document.createElement('button');
      btnDismiss.type = 'button';
      btnDismiss.className = 'iron-btn danger-btn ctx-btn';
      btnDismiss.textContent = 'Dismiss';
      btnDismiss.addEventListener('click', function () {
        if (t.kind === 'trap') {
          var idxT = st.runicTraps.indexOf(t.ref);
          if (idxT !== -1) st.runicTraps.splice(idxT, 1);
        } else if (t.kind === 'wolf') {
          var idxW = st.spiritWolves.indexOf(t.ref);
          if (idxW !== -1) st.spiritWolves.splice(idxW, 1);
        } else if (t.kind === 'rune') {
          var idxR = st.activeRuneZones.indexOf(t.ref);
          if (idxR !== -1) st.activeRuneZones.splice(idxR, 1);
        }
        RR.AUDIO.playUiClick(240);
        closeContextMenu();
        sync(st);
      });
      m.appendChild(btnDismiss);
    }
    positionContextMenu(clientX, clientY);
  }

  function openContextMenu(state, target, clientX, clientY) {
    ctxState.open = true;
    ctxState.state = state;
    ctxState.target = target;
    ctxState.confirmSell = false;
    RR.AUDIO.playUiClick(410);
    renderContextMenu(clientX, clientY);
  }

  RR.UI = {
    init: init,
    sync: sync,
    syncPerf: syncPerf,
    openContextMenu: openContextMenu,
    closeContextMenu: closeContextMenu,
    isContextMenuOpen: function () { return ctxState.open; }
  };
  /* EPIC2_CODEX_SYNERGIES_TAB */
  function injectHeroSynergiesIntoCodex() {
    var defs = (RR.DATA && RR.DATA.HERO_SYNERGIES) || [];
    if (!defs.length) return;
    var modal = document.getElementById('codex-modal') || document.querySelector('#modal-codex, .codex-modal, [id*="codex"]');
    if (!modal || modal.classList.contains('hidden') || modal.style.display === 'none') return;
    var activeTab = modal.querySelector('.active, [aria-selected="true"], .is-active');
    if (!activeTab || !/synerg/i.test(activeTab.textContent || '')) return;
    var container = modal.querySelector('#codex-list, #codex-body, #codex-content, .codex-list, .codex-body, .codex-content, .modal-body') || modal;
    if (!container || container.querySelector('.hero-synergies-section')) return;
    var activeIds = {};
    var stLinks = [];
    for (var k = 0; k < stLinks.length; k++) activeIds[stLinks[k].id] = true;
    var wrap = document.createElement('div');
    wrap.className = 'hero-synergies-section';
    wrap.style.marginTop = '10px';
    var html = '<div style="font-weight:700;color:#ebd07c;margin:6px 0 8px;letter-spacing:0.4px;">Hero Adjacency Synergies (Place on Neighbouring Tiles)</div>';
    for (var i = 0; i < defs.length; i++) {
      var s = defs[i];
      var uA = (RR.DATA.UNITS && RR.DATA.UNITS[s.pair[0]]) ? RR.DATA.UNITS[s.pair[0]].name : s.pair[0];
      var uB = (RR.DATA.UNITS && RR.DATA.UNITS[s.pair[1]]) ? RR.DATA.UNITS[s.pair[1]].name : s.pair[1];
      html += '<div style="border:1px solid ' + s.colour + ';border-radius:6px;padding:7px 9px;margin-bottom:7px;background:rgba(28,24,20,0.68);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;color:' + s.colour + ';">' +
        '<span>★ ' + s.name + '</span>' +
        '<span style="font-size:11px;color:#efe2c6;">' + uA + ' + ' + uB + (activeIds[s.id] ? ' · ACTIVE' : '') + '</span>' +
        '</div>' +
        '<div style="font-size:12px;color:#ded4be;margin-top:3px;">' + s.desc + '</div>' +
        '</div>';
    }
    wrap.innerHTML = html;
    container.appendChild(wrap);
  }
  document.addEventListener('click', function () {
    setTimeout(injectHeroSynergiesIntoCodex, 30);
  });
  /* EPIC6_RELICS_UI */
  var relicUiInit = false;
  var relicModalOpen = false;
  var relicBtnEl = null;
  var barrageBtnEl = null;
  var relicModalEl = null;

  function ensureRelicUi() {
    if (relicUiInit || typeof document === 'undefined') return;
    relicUiInit = true;
    var bar = document.createElement('div');
    bar.id = 'relic-hud-bar';
    bar.style.cssText = 'position:fixed;left:12px;top:112px;z-index:35;display:flex;gap:6px;flex-wrap:wrap;';
    relicBtnEl = document.createElement('button');
    relicBtnEl.textContent = '✦ Relics';
    relicBtnEl.style.cssText = 'padding:6px 10px;border-radius:6px;border:1.5px solid #d4ab53;background:rgba(32,26,20,0.9);color:#f2e2be;font:700 12px "Trebuchet MS",sans-serif;cursor:pointer;';
    relicBtnEl.addEventListener('click', function () {
      relicModalOpen = !relicModalOpen;
      renderRelicModal();
    });
    barrageBtnEl = document.createElement('button');
    barrageBtnEl.style.cssText = 'display:none;padding:6px 10px;border-radius:6px;border:1.5px solid #e88b4a;background:rgba(58,28,22,0.92);color:#ffdf9e;font:700 12px "Trebuchet MS",sans-serif;cursor:pointer;';
    barrageBtnEl.addEventListener('click', function () {
      var st = RR.STATE && RR.STATE.current;
      if (st && RR.COMBAT.triggerVillageBarrage) RR.COMBAT.triggerVillageBarrage(st);
    });
    bar.appendChild(barrageBtnEl);
    document.body.appendChild(bar);

    relicModalEl = document.createElement('div');
    relicModalEl.style.cssText = 'display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:80;width:min(92vw,390px);max-height:80vh;overflow-y:auto;background:#241e18;border:2px solid #c9a252;border-radius:10px;padding:14px;color:#efe2c6;font-family:"Trebuchet MS",sans-serif;box-shadow:0 12px 32px rgba(0,0,0,0.65);';
    document.body.appendChild(relicModalEl);
  }

  function renderRelicModal() {
    ensureRelicUi();
    var st = RR.STATE && RR.STATE.current;
    if (!relicModalEl || !st) return;
    if (barrageBtnEl) {
      var hasBanner = st.relics && st.relics.kings_banner;
      barrageBtnEl.style.display = hasBanner ? 'inline-block' : 'none';
      if (hasBanner) {
        var cd = Math.ceil(st.barrageCooldown || 0);
        barrageBtnEl.textContent = cd > 0 ? ('⚔ Barrage (' + cd + 's)') : '⚔ Barrage (1500g)';
        barrageBtnEl.disabled = cd > 0 || !RR.ECONOMY.canAfford(st, { gold: 1500 });
        barrageBtnEl.style.opacity = barrageBtnEl.disabled ? '0.55' : '1';
      }
    }
    relicModalEl.style.display = relicModalOpen ? 'block' : 'none';
    if (!relicModalOpen) return;
    var list = (RR.DATA && RR.DATA.RELICS) || [];
    var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
      '<strong style="font-size:15px;color:#f0d27a;">✦ Grimoire Relic Vault</strong>' +
      '<button id="btn-close-relics" style="background:#3d3228;color:#efe2c6;border:1px solid #8c7858;border-radius:4px;padding:2px 8px;cursor:pointer;">✕</button>' +
      '</div>';
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      var owned = st.relics && st.relics[r.id];
      var canBuy = !owned && RR.ECONOMY.canAfford(st, r.cost);
      html += '<div style="border:1px solid ' + r.colour + ';border-radius:7px;padding:9px;margin-bottom:8px;background:rgba(16,13,10,0.55);">' +
        '<div style="font-weight:700;color:' + r.colour + ';">' + r.name + (owned ? ' · OWNED' : '') + '</div>' +
        '<div style="font-size:12px;color:#ded4be;margin:4px 0 7px;">' + r.desc + '</div>' +
        (owned ? '<span style="font-size:11px;color:#8cd47e;font-weight:700;">Active Permanently</span>' :
          '<button data-buy-relic="' + r.id + '" ' + (canBuy ? '' : 'disabled') + ' style="padding:5px 10px;border-radius:5px;border:1px solid #d4ab53;background:' + (canBuy ? '#5c431d' : '#332c24') + ';color:#f5e8cc;font-weight:700;cursor:' + (canBuy ? 'pointer' : 'not-allowed') + ';">Forge Relic (' + r.cost.gold + 'g · ' + r.cost.diamonds + '◆)</button>') +
        '</div>';
    }
    relicModalEl.innerHTML = html;
    var closeBtn = relicModalEl.querySelector('#btn-close-relics');
    if (closeBtn) closeBtn.addEventListener('click', function () { relicModalOpen = false; renderRelicModal(); });
    var buyBtns = relicModalEl.querySelectorAll('[data-buy-relic]');
    for (var b = 0; b < buyBtns.length; b++) {
      buyBtns[b].addEventListener('click', function () {
        var rid = this.getAttribute('data-buy-relic');
        var def = list.filter(function (x) { return x.id === rid; })[0];
        if (def && !st.relics[rid] && RR.ECONOMY.spend(st, def.cost)) {
          st.relics[rid] = true;
          st.toast.text = def.name + ' Forged!';
          st.toast.timer = 2.6;
          RR.AUDIO.playUpgrade(true);
          RR.STATE.savePreferences(st);
          RR.UI.sync(st);
          renderRelicModal();
        }
      });
    }
  }
  setInterval(renderRelicModal, 600);
  /* MOBILE_HUD_CLEANUP */
  function initMobileHudCleanup() {
    if (typeof document === 'undefined' || document.getElementById('rr-mobile-hud-style')) return;
    var style = document.createElement('style');
    style.id = 'rr-mobile-hud-style';
    style.textContent =
      '#zoom-controls, .zoom-controls, .camera-controls, #btn-zoom-in, #btn-zoom-out, #btn-zoom-reset { display: none !important; }\n' +
      '#rr-topbar-toggle { position: fixed; top: 8px; left: 10px; z-index: 60; padding: 5px 10px; border-radius: 7px; border: 1.5px solid #8c7a5b; background: rgba(34, 28, 22, 0.92); color: #efe2c6; font: 700 12px "Trebuchet MS", sans-serif; cursor: pointer; display: none; box-shadow: 0 3px 10px rgba(0,0,0,0.45); }\n' +
      'body.rr-topbar-collapsed #rr-topbar-toggle { display: inline-flex; align-items: center; gap: 5px; }\n' +
      'body.rr-topbar-collapsed .rr-topbar-managed { display: none !important; }\n' +
      '.rr-topbar-inline-collapse { padding: 4px 8px; border-radius: 6px; border: 1px solid #8c7a5b; background: rgba(46, 38, 30, 0.9); color: #efe2c6; font: 700 11px "Trebuchet MS", sans-serif; cursor: pointer; flex-shrink: 0; }\n' +
      '.rr-runes-in-topbar { position: static !important; top: auto !important; left: auto !important; transform: none !important; margin: 0 auto !important; padding: 2px 4px !important; display: inline-flex !important; align-items: center !important; gap: 4px !important; background: transparent !important; border: none !important; box-shadow: none !important; }\n' +
      '.rr-runes-in-topbar, .rr-runes-in-topbar button { pointer-events: none !important; cursor: default !important; }\n' +
      '.rr-runes-in-topbar button { padding: 3px 7px !important; min-width: 0 !important; font-size: 11px !important; line-height: 1.15 !important; }\n' +
      '@media (max-width: 960px), (max-height: 540px) {\n' +
      '  #boss-bar, .boss-bar, #boss-banner, .boss-banner, .boss-hp-wrap { transform: scale(0.76); transform-origin: top center; max-width: 260px !important; padding: 4px 8px !important; font-size: 11px !important; }\n' +
      '  .rr-runes-in-topbar button { padding: 2px 5px !important; font-size: 10px !important; }\n' +
      '}';
    document.head.appendChild(style);

    // 1. Locate topbar and make it collapsible
    var topbar = document.getElementById('top-bar') || document.getElementById('topbar') || document.querySelector('.top-bar, .hud-top, header');
    if (topbar) {
      topbar.classList.add('rr-topbar-managed');
      var inlineBtn = document.createElement('button');
      inlineBtn.className = 'rr-topbar-inline-collapse';
      inlineBtn.title = 'Collapse Top Bar';
      inlineBtn.textContent = '▲';
      inlineBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        document.body.classList.add('rr-topbar-collapsed');
      });
      topbar.insertBefore(inlineBtn, topbar.firstChild);

      var expandBtn = document.createElement('button');
      expandBtn.id = 'rr-topbar-toggle';
      expandBtn.textContent = 'HUD ▼';
      expandBtn.addEventListener('click', function () {
        document.body.classList.remove('rr-topbar-collapsed');
      });
      document.body.appendChild(expandBtn);

      // 2. Move the 4 Rune buttons (Ward, Bolt, Fire, Frost) inside the topbar
      var runeBar = document.getElementById('rune-bar') || document.getElementById('runes-bar') || document.querySelector('.rune-bar, .runes-bar, .rune-dock');
      if (!runeBar) {
        var allBtns = document.querySelectorAll('button');
        for (var i = 0; i < allBtns.length; i++) {
          if (/\bWard\b/i.test(allBtns[i].textContent || '')) {
            runeBar = allBtns[i].parentElement;
            break;
          }
        }
      }
      if (runeBar && runeBar !== topbar) {
        runeBar.classList.add('rr-runes-in-topbar');
        if (topbar.children.length >= 2) {
          topbar.insertBefore(runeBar, topbar.lastElementChild);
        } else {
          topbar.appendChild(runeBar);
        }
      }
    }

    // 3. Remove any standalone +, -, reset zoom buttons if they use custom IDs
    var zBtns = document.querySelectorAll('button');
    for (var z = 0; z < zBtns.length; z++) {
      var txt = (zBtns[z].textContent || '').trim();
      var aria = (zBtns[z].getAttribute('aria-label') || zBtns[z].title || '').toLowerCase();
      if (txt === '+' || txt === '-' || txt === '−' || aria.indexOf('zoom') !== -1 || aria.indexOf('reset view') !== -1) {
        if (zBtns[z].parentElement && zBtns[z].parentElement.children.length <= 3) {
          zBtns[z].parentElement.style.display = 'none';
        } else {
          zBtns[z].style.display = 'none';
        }
      }
    }
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMobileHudCleanup);
    else setTimeout(initMobileHudCleanup, 60);
  }
})(window.RR = window.RR || {});
