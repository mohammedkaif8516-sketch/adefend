#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'styles.css',
    marker: '/* OVERHAUL_ENDGAME_MOBILE */',
    edits: [
      {
        search: '/* === ANCHOR: CSS_RESPONSIVE === */',
        replace:
          '/* OVERHAUL_ENDGAME_MOBILE */\n' +
          '.unit-cap-badge {\n' +
          '  margin-left: 4px;\n' +
          '  padding: 0 4px;\n' +
          '  border-radius: 3px;\n' +
          '  background: rgba(54, 44, 34, 0.22);\n' +
          '  font-weight: 700;\n' +
          '}\n\n' +
          '.unit-card.at-cap {\n' +
          '  opacity: 0.55;\n' +
          '}\n\n' +
          '.unit-card.at-cap .unit-cap-badge {\n' +
          '  background: rgba(138, 48, 38, 0.28);\n' +
          '  color: #6b1d17;\n' +
          '}\n\n' +
          '@media (max-height: 500px) and (orientation: landscape) {\n' +
          '  #rune-bar {\n' +
          '    top: calc(44px + env(safe-area-inset-top));\n' +
          '    left: max(4px, env(safe-area-inset-left));\n' +
          '  }\n\n' +
          '  body.tut-open #rune-bar {\n' +
          '    top: calc(134px + env(safe-area-inset-top));\n' +
          '  }\n\n' +
          '  #tutorial-card {\n' +
          '    top: calc(44px + env(safe-area-inset-top));\n' +
          '    left: max(4px, env(safe-area-inset-left));\n' +
          '    right: auto;\n' +
          '    transform: none;\n' +
          '    width: 208px;\n' +
          '    max-height: 86px;\n' +
          '    overflow-y: auto;\n' +
          '    padding: 4px 6px;\n' +
          '    z-index: 25;\n' +
          '  }\n\n' +
          '  #tutorial-card .tut-head {\n' +
          '    margin-bottom: 2px;\n' +
          '  }\n\n' +
          '  #tutorial-card .level-badge {\n' +
          '    font-size: 9px;\n' +
          '    padding: 1px 4px;\n' +
          '  }\n\n' +
          '  #tutorial-card .tut-title {\n' +
          '    font-size: 11px;\n' +
          '    margin-bottom: 1px;\n' +
          '  }\n\n' +
          '  #tutorial-card .tut-body,\n' +
          '  #tutorial-card .tut-dots {\n' +
          '    display: none;\n' +
          '  }\n\n' +
          '  #tutorial-card .tut-status {\n' +
          '    font-size: 9.5px;\n' +
          '    padding: 2px 5px;\n' +
          '    margin-bottom: 3px;\n' +
          '  }\n\n' +
          '  #tutorial-card .tut-actions .iron-btn,\n' +
          '  #tutorial-card .tut-head .iron-btn {\n' +
          '    min-height: 24px;\n' +
          '    padding: 1px 6px;\n' +
          '    font-size: 10px;\n' +
          '  }\n\n' +
          '  #build-bar,\n' +
          '  #inspector-card {\n' +
          '    top: calc(44px + env(safe-area-inset-top));\n' +
          '    right: calc(44px + env(safe-area-inset-right));\n' +
          '    left: auto;\n' +
          '    width: min(260px, calc(100vw - 260px));\n' +
          '    max-height: calc(100dvh - 96px - env(safe-area-inset-top) - env(safe-area-inset-bottom));\n' +
          '  }\n' +
          '}\n\n' +
          '/* === ANCHOR: CSS_RESPONSIVE === */'
      }
    ]
  },
  {
    file: 'js/data.js',
    marker: 'UNIT_CAPS: {',
    edits: [
      {
        search: '    TUTORIAL_STEPS: [',
        replace:
          '    UNIT_CAPS: {\n' +
          '      villager: 6,\n' +
          '      druid: 4,\n' +
          '      alchemist: 3,\n' +
          '      archmage: 3,\n' +
          '      elementalist: 3,\n' +
          '      runesmith: 3,\n' +
          '      enchantress: 3,\n' +
          '      seer: 2,\n' +
          '      exorcist: 3,\n' +
          '      hedge_witch: 3,\n' +
          '      sorceress: 3,\n' +
          '      summoner: 2,\n' +
          '      young_dragon: 2\n' +
          '    },\n' +
          '    TUTORIAL_STEPS: ['
      },
      {
        search:
          '        { key: \'elder_dragon\', count: 1, path: \'air\', interval: 1.0 }\n' +
          '      ]\n' +
          '    }\n' +
          '  ];',
        replace:
          '        { key: \'elder_dragon\', count: 1, path: \'air\', interval: 1.0 }\n' +
          '      ]\n' +
          '    },\n' +
          '    { id: 7, name: \'Blight Ambush\', clearGold: 175, groups: [{ key: \'blight_stalker\', count: 5, path: \'north\', interval: 0.9 }, { key: \'hag\', count: 2, path: \'main\', interval: 1.4 }, { key: \'gargoyle\', count: 3, path: \'air\', interval: 1.3 }] },\n' +
          '    { id: 8, name: \'Cinder Skies\', clearGold: 195, groups: [{ key: \'cinder_wyvern\', count: 3, path: \'air\', interval: 1.6 }, { key: \'hexer\', count: 3, path: \'main\', interval: 1.2 }, { key: \'troll\', count: 3, path: \'north\', interval: 1.7 }] },\n' +
          '    { id: 9, name: \'Iron Vanguard\', clearGold: 215, groups: [{ key: \'dread_knight\', count: 4, path: \'main\', interval: 1.5 }, { key: \'illusionist\', count: 3, path: \'north\', interval: 1.3 }, { key: \'gem_golem\', count: 2, path: \'main\', interval: 2.0 }] },\n' +
          '    { id: 10, name: \'Twin Wyrm Siege\', clearGold: 240, groups: [{ key: \'elder_dragon\', count: 2, path: \'air\', interval: 2.4 }, { key: \'blight_stalker\', count: 6, path: \'north\', interval: 0.8 }, { key: \'warlock\', count: 1, path: \'main\', interval: 1.5 }] },\n' +
          '    { id: 11, name: \'Plague & Plate\', clearGold: 260, groups: [{ key: \'dread_knight\', count: 5, path: \'main\', interval: 1.3 }, { key: \'blight_stalker\', count: 6, path: \'north\', interval: 0.75 }, { key: \'hag\', count: 3, path: \'main\', interval: 1.2 }] },\n' +
          '    { id: 12, name: \'Ashen Brood\', clearGold: 280, groups: [{ key: \'cinder_wyvern\', count: 5, path: \'air\', interval: 1.2 }, { key: \'necromancer\', count: 3, path: \'north\', interval: 1.3 }, { key: \'skeleton\', count: 10, path: \'main\', interval: 0.55 }] },\n' +
          '    { id: 13, name: \'Phantasm Legion\', clearGold: 305, groups: [{ key: \'illusionist\', count: 5, path: \'north\', interval: 1.0 }, { key: \'hexer\', count: 4, path: \'main\', interval: 1.1 }, { key: \'dread_knight\', count: 4, path: \'main\', interval: 1.4 }] },\n' +
          '    { id: 14, name: \'Coven of Ruin\', clearGold: 330, groups: [{ key: \'warlock\', count: 2, path: \'main\', interval: 1.9 }, { key: \'cinder_wyvern\', count: 4, path: \'air\', interval: 1.3 }, { key: \'blight_stalker\', count: 6, path: \'north\', interval: 0.7 }] },\n' +
          '    { id: 15, name: \'Skyway Cataclysm\', clearGold: 360, groups: [{ key: \'elder_dragon\', count: 2, path: \'air\', interval: 1.9 }, { key: \'cinder_wyvern\', count: 5, path: \'air\', interval: 1.0 }, { key: \'dread_knight\', count: 5, path: \'main\', interval: 1.2 }] },\n' +
          '    { id: 16, name: \'Void Sovereign\', clearGold: 450, groups: [{ key: \'void_sovereign\', count: 1, path: \'main\', interval: 1.0 }, { key: \'elder_dragon\', count: 1, path: \'air\', interval: 2.0 }, { key: \'dread_knight\', count: 4, path: \'north\', interval: 1.3 }] }\n' +
          '  ];'
      },
      {
        search:
          '      { id: \'day_upgrades\', name: \'Daily Fortification\', desc: \'Perform 2 unit upgrades today.\', stat: \'upgrades\', target: 2, reward: { diamonds: 2, gold: 35 } }\n' +
          '    ]\n' +
          '  };',
        replace:
          '      { id: \'day_upgrades\', name: \'Daily Fortification\', desc: \'Perform 2 unit upgrades today.\', stat: \'upgrades\', target: 2, reward: { diamonds: 2, gold: 35 } }\n' +
          '    ]\n' +
          '  };\n\n' +
          '  Object.assign(RR.DATA.ENEMIES, {\n' +
          '    blight_stalker: {\n' +
          '      name: \'Blight Stalker\', type: \'ground\', rangeColour: \'#7da84b\',\n' +
          '      ability: \'Venom Dash (high speed & poison aura)\', counter: \'Frost Wall & Druid\',\n' +
          '      stats: { hp: 230, speed: 82, armour: 3, damage: 22, gold: 28, villageDamage: 2 }\n' +
          '    },\n' +
          '    cinder_wyvern: {\n' +
          '      name: \'Cinder Wyvern\', type: \'flying\', rangeColour: \'#d46934\',\n' +
          '      ability: \'Scorched Scales (armoured flyer)\', counter: \'Watchtower & Archmage\',\n' +
          '      stats: { hp: 420, speed: 60, armour: 8, damage: 30, gold: 44, villageDamage: 3 }\n' +
          '    },\n' +
          '    dread_knight: {\n' +
          '      name: \'Dread Knight\', type: \'ground\', rangeColour: \'#5c6573\',\n' +
          '      ability: \'Obsidian Plate (heavy armour juggernaut)\', counter: \'Arcane Spire & Alchemist\',\n' +
          '      stats: { hp: 620, speed: 42, armour: 16, damage: 36, gold: 52, villageDamage: 3 }\n' +
          '    },\n' +
          '    void_sovereign: {\n' +
          '      name: \'Void Sovereign\', type: \'ground\', rangeColour: \'#7b4d9e\',\n' +
          '      ability: \'Abyssal Rift (endgame boss · curses ramparts)\', counter: \'Full Ascended Roster & Runes\',\n' +
          '      stats: { hp: 2600, speed: 34, armour: 14, damage: 55, gold: 180, diamonds: 4, villageDamage: 8 }\n' +
          '    }\n' +
          '  });'
      }
    ]
  },
  {
    file: 'js/state.js',
    marker: 'waveCycle: 1,',
    edits: [
      {
        search: '      /* === ANCHOR: STATE_EXTRA_FIELDS === */\n      particles: []',
        replace:
          '      waveCycle: 1,\n' +
          '      /* === ANCHOR: STATE_EXTRA_FIELDS === */\n' +
          '      particles: []'
      }
    ]
  },
  {
    file: 'js/units.js',
    marker: 'function getUnitCount(state, unitKey)',
    edits: [
      {
        search: '  function canPlaceAt(state, x, y, unitKey) {',
        replace:
          '  function getUnitCount(state, unitKey) {\n' +
          '    var n = 0;\n' +
          '    for (var i = 0; i < state.deployedUnits.length; i++) {\n' +
          '      if (state.deployedUnits[i].key === unitKey) n++;\n' +
          '    }\n' +
          '    return n;\n' +
          '  }\n\n' +
          '  function getUnitCap(unitKey) {\n' +
          '    var caps = RR.DATA.UNIT_CAPS || {};\n' +
          '    return typeof caps[unitKey] === \'number\' ? caps[unitKey] : 4;\n' +
          '  }\n\n' +
          '  function canPlaceAt(state, x, y, unitKey) {\n' +
          '    if (unitKey && getUnitCount(state, unitKey) >= getUnitCap(unitKey)) return false;'
      },
      {
        search:
          '  function deploy(state, unitKey, x, y) {\n' +
          '    var def = getDefinition(unitKey);\n' +
          '    if (!def || !canPlaceAt(state, x, y, unitKey)) return null;',
        replace:
          '  function deploy(state, unitKey, x, y) {\n' +
          '    var def = getDefinition(unitKey);\n' +
          '    if (!def) return null;\n' +
          '    if (getUnitCount(state, unitKey) >= getUnitCap(unitKey)) {\n' +
          '      state.toast.text = def.name + \' limit reached (\' + getUnitCap(unitKey) + \' max)\';\n' +
          '      state.toast.timer = 1.8;\n' +
          '      return null;\n' +
          '    }\n' +
          '    if (!canPlaceAt(state, x, y, unitKey)) return null;'
      },
      {
        search: '    deploy: deploy,',
        replace:
          '    getUnitCount: getUnitCount,\n' +
          '    getUnitCap: getUnitCap,\n' +
          '    deploy: deploy,'
      }
    ]
  },
  {
    file: 'js/enemies.js',
    marker: 'state.waveCycle = (state.waveCycle || 1) + 1;',
    edits: [
      {
        search:
          '    var ch = getCurrentChapter(state);\n' +
          '    var hpScaled = Math.round(def.stats.hp * (ch && ch.hpScale ? ch.hpScale : 1));',
        replace:
          '    var ch = getCurrentChapter(state);\n' +
          '    var cyc = state.waveCycle || 1;\n' +
          '    var cycleMult = 1 + (cyc - 1) * 0.35;\n' +
          '    var hpScaled = Math.round(def.stats.hp * (ch && ch.hpScale ? ch.hpScale : 1) * cycleMult);'
      },
      {
        search:
          '    if (state.wave.current >= state.wave.total) {\n' +
          '      state.wave.status = \'victory\';\n' +
          '      RR.AUDIO.playVictory();\n' +
          '      state.siegeClears++;\n' +
          '      var hpPct = state.village.maxHp > 0 ? state.village.hp / state.village.maxHp : 0;\n' +
          '      var stars = hpPct >= 1 ? 3 : (hpPct >= 0.6 ? 2 : 1);\n' +
          '      awardChapterStars(state, stars);\n' +
          '      showToast(state, \'Chapter Cleared! \' + stars + \'/3 Stars\', 3.2);',
        replace:
          '    if (state.wave.current >= state.wave.total) {\n' +
          '      RR.AUDIO.playVictory();\n' +
          '      state.siegeClears++;\n' +
          '      var hpPct = state.village.maxHp > 0 ? state.village.hp / state.village.maxHp : 0;\n' +
          '      var stars = hpPct >= 1 ? 3 : (hpPct >= 0.6 ? 2 : 1);\n' +
          '      awardChapterStars(state, stars);\n' +
          '      state.waveCycle = (state.waveCycle || 1) + 1;\n' +
          '      state.wave.total = RR.DATA.WAVES.length;\n' +
          '      state.wave.current = 0;\n' +
          '      state.wave.status = \'ready\';\n' +
          '      RR.ECONOMY.earn(state, { gold: 140, nectar: 10 });\n' +
          '      showToast(state, \'Cycle \' + state.waveCycle + \' Begins! (\' + RR.DATA.WAVES.length + \' Waves) +140g\', 3.6);'
      }
    ]
  },
  {
    file: 'js/renderer.js',
    marker: 'function drawVoidSovereign(g, t)',
    edits: [
      {
        search:
          '    var sizeMult = key === \'elder_dragon\' ? 1.12 : 1.28;\n' +
          '    g.translate(0, (isFlying ? -10 : 0) + bob);\n' +
          '    g.scale(facing * sizeMult, breathe * sizeMult);',
        replace:
          '    var sizeMult = (key === \'elder_dragon\' || key === \'void_sovereign\') ? 1.18 : 1.32;\n' +
          '    g.translate(0, (isFlying ? -10 : 0) + bob);\n' +
          '    g.scale(facing * sizeMult, breathe * sizeMult);\n' +
          '    drawLoreDetails(g, key, animPhase);'
      },
      {
        search:
          '    } else if (key === \'elder_dragon\') {\n' +
          '      drawElderDragon(g, animPhase);\n' +
          '    } else {\n' +
          '      drawArchmage(g, animPhase);\n' +
          '    }',
        replace:
          '    } else if (key === \'elder_dragon\') {\n' +
          '      drawElderDragon(g, animPhase);\n' +
          '    } else if (key === \'blight_stalker\') {\n' +
          '      drawBlightStalker(g, animPhase);\n' +
          '    } else if (key === \'cinder_wyvern\') {\n' +
          '      drawCinderWyvern(g, animPhase);\n' +
          '    } else if (key === \'dread_knight\') {\n' +
          '      drawDreadKnight(g, animPhase);\n' +
          '    } else if (key === \'void_sovereign\') {\n' +
          '      drawVoidSovereign(g, animPhase);\n' +
          '    } else {\n' +
          '      drawArchmage(g, animPhase);\n' +
          '    }'
      },
      {
        search: '  /* === ANCHOR: RENDERER_EXPORTS === */',
        replace:
          '  function drawLoreDetails(g, key, t) {\n' +
          '    var p = 0.5 + 0.5 * Math.sin(t * 3.4);\n' +
          '    g.save();\n' +
          '    if (key === \'archmage\' || key === \'sorceress\') {\n' +
          '      // Orbiting arcane sigil ring\n' +
          '      g.strokeStyle = \'rgba(130, 178, 224, \' + (0.28 + p * 0.25).toFixed(2) + \')\';\n' +
          '      g.lineWidth = 1.5;\n' +
          '      g.beginPath(); g.arc(0, -14, 17 + p * 2, 0, Math.PI * 2); g.stroke();\n' +
          '    } else if (key === \'druid\' || key === \'hedge_witch\') {\n' +
          '      // Verdant moss-and-leaf ground circle\n' +
          '      g.fillStyle = \'rgba(84, 148, 88, \' + (0.16 + p * 0.12).toFixed(2) + \')\';\n' +
          '      g.beginPath(); g.ellipse(0, 14, 17, 6, 0, 0, Math.PI * 2); g.fill();\n' +
          '    } else if (key === \'elementalist\' || key === \'young_dragon\' || key === \'runesmith\') {\n' +
          '      // Forged ember / rune ground halo\n' +
          '      g.strokeStyle = \'rgba(212, 124, 66, \' + (0.26 + p * 0.22).toFixed(2) + \')\';\n' +
          '      g.lineWidth = 1.6;\n' +
          '      g.beginPath(); g.ellipse(0, 14, 16, 6, 0, 0, Math.PI * 2); g.stroke();\n' +
          '    } else if (key === \'exorcist\' || key === \'seer\') {\n' +
          '      // Sanctified / astral halo behind shoulders\n' +
          '      g.strokeStyle = \'rgba(224, 212, 148, \' + (0.3 + p * 0.22).toFixed(2) + \')\';\n' +
          '      g.lineWidth = 1.5;\n' +
          '      g.beginPath(); g.arc(0, -13, 13, 0, Math.PI * 2); g.stroke();\n' +
          '    }\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawBlightStalker(g, t) {\n' +
          '    var stride = Math.sin(t * 7) * 3;\n' +
          '    g.fillStyle = \'#2d3b26\';\n' +
          '    g.beginPath(); g.moveTo(-13, 14); g.lineTo(-5, -10); g.lineTo(10, -8); g.lineTo(13, 14); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#587338\';\n' +
          '    g.beginPath(); g.arc(4, -12, 5.5, 0, Math.PI * 2); g.fill();\n' +
          '    // Twin venom daggers\n' +
          '    g.strokeStyle = \'#9ed45b\'; g.lineWidth = 2.2;\n' +
          '    g.beginPath(); g.moveTo(9, 2 + stride); g.lineTo(18, -4 + stride); g.stroke();\n' +
          '  }\n\n' +
          '  function drawCinderWyvern(g, t) {\n' +
          '    var wing = Math.sin(t * 5) * 10;\n' +
          '    g.fillStyle = \'#5e2b1d\';\n' +
          '    g.beginPath(); g.moveTo(-2, -4); g.lineTo(-24, -26 - wing); g.lineTo(4, -18 - wing * 0.6); g.lineTo(10, 0); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#8f3e24\';\n' +
          '    g.beginPath(); g.ellipse(0, 2, 16, 9, -0.1, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#e09a48\';\n' +
          '    g.beginPath(); g.arc(17, -4, 4.5, 0, Math.PI * 2); g.fill();\n' +
          '  }\n\n' +
          '  function drawDreadKnight(g, t) {\n' +
          '    var march = Math.sin(t * 4) * 1.5;\n' +
          '    // Heavy obsidian-plate torso & horned helm\n' +
          '    g.fillStyle = \'#343942\';\n' +
          '    g.fillRect(-12, -10 + march, 24, 24);\n' +
          '    g.strokeStyle = \'#6b7485\'; g.lineWidth = 1.6;\n' +
          '    g.strokeRect(-12, -10 + march, 24, 24);\n' +
          '    g.fillStyle = \'#242830\';\n' +
          '    g.beginPath(); g.arc(0, -15 + march, 6.5, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#d45a3d\';\n' +
          '    g.fillRect(1, -16 + march, 4, 2);\n' +
          '    // Tower shield\n' +
          '    g.fillStyle = \'#474e5c\';\n' +
          '    g.fillRect(9, -8 + march, 7, 19);\n' +
          '  }\n\n' +
          '  function drawVoidSovereign(g, t) {\n' +
          '    var bob = Math.sin(t * 3) * 3;\n' +
          '    g.strokeStyle = \'#8b5cb8\'; g.lineWidth = 2.4;\n' +
          '    g.beginPath(); g.arc(0, -4 + bob, 24, 0, Math.PI * 2); g.stroke();\n' +
          '    g.fillStyle = \'#281b38\';\n' +
          '    g.beginPath(); g.moveTo(-18, 20); g.lineTo(-10, -18 + bob); g.lineTo(10, -18 + bob); g.lineTo(18, 20); g.closePath(); g.fill();\n' +
          '    // Crown of obsidian horns\n' +
          '    g.fillStyle = \'#c49ee8\';\n' +
          '    g.beginPath(); g.moveTo(-8, -20 + bob); g.lineTo(-12, -31 + bob); g.lineTo(-3, -22 + bob); g.lineTo(0, -33 + bob); g.lineTo(3, -22 + bob); g.lineTo(12, -31 + bob); g.lineTo(8, -20 + bob); g.closePath(); g.fill();\n' +
          '  }\n\n' +
          '  /* === ANCHOR: RENDERER_EXPORTS === */'
      }
    ]
  },
  {
    file: 'js/ui.js',
    marker: 'tut-open',
    edits: [
      {
        search: '    els.tutorialCard.classList.toggle(\'hidden\', !tut.active || !steps.length);',
        replace:
          '    var tutVisible = !!(tut.active && steps.length);\n' +
          '    els.tutorialCard.classList.toggle(\'hidden\', !tutVisible);\n' +
          '    document.body.classList.toggle(\'tut-open\', tutVisible);'
      },
      {
        search: '  function syncUnitDock(state) {',
        replace:
          '  function syncUnitCaps(state) {\n' +
          '    var cards = document.querySelectorAll(\'#unit-dock-list .unit-card[data-unit-key]\');\n' +
          '    for (var i = 0; i < cards.length; i++) {\n' +
          '      var key = cards[i].dataset.unitKey;\n' +
          '      var cnt = RR.UNITS.getUnitCount(state, key);\n' +
          '      var cap = RR.UNITS.getUnitCap(key);\n' +
          '      var atCap = state.mode !== \'raid\' && cnt >= cap;\n' +
          '      cards[i].classList.toggle(\'at-cap\', atCap);\n' +
          '      var badge = cards[i].querySelector(\'.unit-cap-badge\');\n' +
          '      if (!badge) {\n' +
          '        var costEl = cards[i].querySelector(\'.unit-card-cost\');\n' +
          '        if (costEl) {\n' +
          '          badge = document.createElement(\'span\');\n' +
          '          badge.className = \'unit-cap-badge\';\n' +
          '          costEl.appendChild(badge);\n' +
          '        }\n' +
          '      }\n' +
          '      if (badge) badge.textContent = cnt + \'/\' + cap;\n' +
          '    }\n' +
          '  }\n\n' +
          '  function syncUnitDock(state) {\n' +
          '    syncUnitCaps(state);'
      },
      {
        search:
          '      if (e.hp > 0 && (e.key === \'elder_dragon\' || e.key === \'warlock\')) {',
        replace:
          '      if (e.hp > 0 && (e.key === \'elder_dragon\' || e.key === \'warlock\' || e.key === \'void_sovereign\')) {'
      }
    ]
  }
];

function countOccurrences(haystack, needle) {
  var count = 0;
  var pos = 0;
  while ((pos = haystack.indexOf(needle, pos)) !== -1) {
    count++;
    pos += needle.length;
  }
  return count;
}

function run() {
  var plans = [];
  var errors = [];
  var alreadyApplied = 0;

  for (var i = 0; i < PATCHES.length; i++) {
    var p = PATCHES[i];
    var fullPath = path.join(ROOT, p.file);
    if (!fs.existsSync(fullPath)) {
      errors.push('Missing file: ' + p.file);
      continue;
    }
    var raw = fs.readFileSync(fullPath, 'utf8');
    var eol = raw.indexOf('\r\n') !== -1 ? '\r\n' : '\n';
    var normalized = raw.replace(/\r\n/g, '\n');

    if (normalized.indexOf(p.marker) !== -1) {
      alreadyApplied++;
      console.log('[SKIP] Already applied: ' + p.file);
      continue;
    }

    var updated = normalized;
    for (var j = 0; j < p.edits.length; j++) {
      var ed = p.edits[j];
      var matches = countOccurrences(updated, ed.search);
      if (matches !== 1) {
        errors.push(
          p.file + ' edit #' + (j + 1) + ': expected 1 match, found ' + matches +
          ' for snippet "' + ed.search.slice(0, 60).replace(/\n/g, '\\n') + '"'
        );
      } else {
        updated = updated.replace(ed.search, ed.replace);
      }
    }

    plans.push({
      file: p.file,
      fullPath: fullPath,
      output: eol === '\r\n' ? updated.replace(/\n/g, '\r\n') : updated
    });
  }

  if (errors.length) {
    console.error('\nPatch aborted (0 files written):');
    for (var e = 0; e < errors.length; e++) {
      console.error('  - ' + errors[e]);
    }
    process.exit(1);
  }

  if (!plans.length) {
    console.log('\nOverhaul & Endgame patch is already applied (' + alreadyApplied + ' files).');
    return;
  }

  if (!APPLY) {
    console.log('\n[DRY RUN] Verified ' + plans.length + ' file(s) ready to patch:');
    for (var k = 0; k < plans.length; k++) {
      console.log('  - ' + plans[k].file);
    }
    console.log('Run with --apply to write changes.');
    return;
  }

  for (var w = 0; w < plans.length; w++) {
    fs.writeFileSync(plans[w].fullPath, plans[w].output, 'utf8');
    console.log('[WROTE] ' + plans[w].file);
  }
  console.log('\nOverhaul & Endgame patch applied successfully.');
}

run();