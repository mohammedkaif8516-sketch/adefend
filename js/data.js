(function (RR) {
  'use strict';

  /* === ANCHOR: DATA_PALETTE === */
  var PALETTE = {
    forestDark: '#233827',
    forestMid: '#2e4733',
    forestLight: '#3f5d40',
    meadowMid: '#4c6642',
    meadowWarm: '#5d7349',
    dirtLight: '#9c8360',
    dirtMid: '#7d6649',
    dirtDark: '#5b4933',
    stoneDark: '#3f4348',
    stoneMid: '#5c6066',
    stoneLight: '#7b7f84',
    woodDark: '#473222',
    woodMid: '#684a31',
    woodLight: '#876342',
    thatch: '#b59254',
    slateRoof: '#3b4a59',
    waterDeep: '#24404d',
    waterMid: '#345866',
    twilightBg: '#192433',
    plumDark: '#331c2f',
    plumMid: '#56344f',
    ochre: '#c49a52',
    ember: '#c2572b',
    parchment: '#e5d6b8'
  };

  /* === ANCHOR: DATA_WORLD === */
  var WORLD = {
    /* EPIC_REALM_OVERHAUL */
    width: 2800,
    height: 1800,
    tileSize: 80,
    minZoom: 0.35,
    maxZoom: 1.85,
    defaultZoom: 0.62,
    saveKey: 'runes_and_ramparts_save_v1',
    saveVersion: 1,
    lighting: {
      day: {
        tint: 'rgba(214, 178, 112, 0.08)',
        vignette: 'rgba(28, 22, 16, 0.24)',
        shadowAlpha: 0.34,
        ambientWarmth: 1
      },
      night: {
        tint: 'rgba(24, 38, 62, 0.44)',
        vignette: 'rgba(14, 18, 30, 0.52)',
        shadowAlpha: 0.48,
        ambientWarmth: 0.25
      }
    }
  };

  /* === ANCHOR: DATA_ECONOMY === */
  var ECONOMY = {
    starting: { gold: 150, nectar: 20, diamonds: 5 },
    upgradeBrackets: {
      tier1: { levels: [2, 3], currencies: ['gold'] },
      tier2: { levels: [4, 5, 6], currencies: ['gold', 'nectar'] },
      tier3: { levels: [7, 8], currencies: ['gold', 'nectar', 'diamonds'] }
    },
    rewards: {
      waveClearBase: 35,
      noHarmBonus: 25,
      earlyCallBonus: 15,
      replayGoldRatio: 0.65,
      firstBossDiamonds: 10,
      threeStarDiamonds: 5
    }
  };

  /* === ANCHOR: DATA_UNITS === */
  var UNITS = {
    archmage: {
      id: 'archmage',
      name: 'Archmage',
      type: 'ground',
      targetType: 'both',
      role: 'Gold-robed master of rotating runes and floating grimoires, launching balanced arcane orbs.',
      rangeColour: '#c8a246',
      unlockTier: 'basic',
      cost: { gold: 100, nectar: 0, diamonds: 0 },
      stats: { hp: 220, damage: 28, range: 175, attackSpeed: 1.05, armour: 6 }
    },
    elementalist: {
      id: 'elementalist',
      name: 'Elementalist',
      type: 'ground',
      targetType: 'both',
      role: 'Alternates fire and frost spells to trigger scalding steam combos.',
      rangeColour: '#cc7839',
      unlockTier: 'basic',
      cost: { gold: 115, nectar: 0, diamonds: 0 },
      stats: { hp: 170, damage: 24, range: 165, attackSpeed: 1.15, armour: 3 }
    },
    sorceress: {
      id: 'sorceress',
      name: 'Sorceress',
      type: 'flying',
      targetType: 'both',
      role: 'Airborne caster weaving chaining arcane arcs across clusters.',
      rangeColour: '#b0568e',
      unlockTier: 'specialist',
      cost: { gold: 120, nectar: 15, diamonds: 0 },
      stats: { hp: 160, damage: 22, range: 185, attackSpeed: 1.0, armour: 2 }
    },
    enchantress: {
      id: 'enchantress',
      name: 'Enchantress',
      type: 'ground',
      targetType: 'ground',
      role: 'Charms advancing monsters to turn against their own ranks.',
      rangeColour: '#c47b96',
      unlockTier: 'specialist',
      cost: { gold: 110, nectar: 18, diamonds: 0 },
      stats: { hp: 165, damage: 14, range: 160, attackSpeed: 0.85, armour: 3 }
    },
    alchemist: {
      id: 'alchemist',
      name: 'Alchemist',
      type: 'ground',
      targetType: 'ground',
      role: 'Hurls corrosive splash phials that soften heavy armour.',
      rangeColour: '#8aa849',
      unlockTier: 'basic',
      cost: { gold: 95, nectar: 0, diamonds: 0 },
      stats: { hp: 175, damage: 20, range: 155, attackSpeed: 0.9, armour: 4 }
    },
    runesmith: {
      id: 'runesmith',
      name: 'Runesmith',
      type: 'ground',
      targetType: 'ground',
      role: 'Forges runic traps and stone wards along the approaches.',
      rangeColour: '#4e9ba1',
      unlockTier: 'specialist',
      cost: { gold: 110, nectar: 12, diamonds: 0 },
      stats: { hp: 260, damage: 18, range: 135, attackSpeed: 0.8, armour: 12 }
    },
    druid: {
      id: 'druid',
      name: 'Druid',
      type: 'ground',
      targetType: 'ground',
      role: 'Snares foes in briar roots, mends allies, and gathers nectar.',
      rangeColour: '#548c57',
      unlockTier: 'basic',
      cost: { gold: 90, nectar: 0, diamonds: 0 },
      stats: { hp: 195, damage: 16, range: 150, attackSpeed: 0.95, armour: 5 }
    },
    hedge_witch: {
      id: 'hedge_witch',
      name: 'Hedge Witch',
      type: 'flying',
      targetType: 'both',
      role: 'Broom-riding herbalist who heals wounded defenders from above.',
      rangeColour: '#488d87',
      unlockTier: 'specialist',
      cost: { gold: 105, nectar: 14, diamonds: 0 },
      stats: { hp: 155, damage: 12, range: 170, attackSpeed: 1.0, armour: 2 }
    },
    seer: {
      id: 'seer',
      name: 'Seer',
      type: 'ground',
      targetType: 'both',
      role: 'Unveils hidden foes, dispels illusions, and foretells incoming waves.',
      rangeColour: '#cfc9bc',
      unlockTier: 'specialist',
      cost: { gold: 100, nectar: 16, diamonds: 0 },
      stats: { hp: 150, damage: 15, range: 210, attackSpeed: 0.9, armour: 2 }
    },
    exorcist: {
      id: 'exorcist',
      name: 'Exorcist',
      type: 'ground',
      targetType: 'both',
      role: 'Sanctified bells banish skeletons, wraiths, and necromancy.',
      rangeColour: '#d1c77f',
      unlockTier: 'specialist',
      cost: { gold: 115, nectar: 14, diamonds: 0 },
      stats: { hp: 190, damage: 26, range: 165, attackSpeed: 1.0, armour: 6 }
    },
    summoner: {
      id: 'summoner',
      name: 'Summoner',
      type: 'ground',
      targetType: 'ground',
      role: 'Calls loyal spirit wolves to hold choke points.',
      rangeColour: '#8165a8',
      unlockTier: 'elite',
      cost: { gold: 130, nectar: 20, diamonds: 4 },
      stats: { hp: 185, damage: 19, range: 160, attackSpeed: 0.85, armour: 4 }
    },
    young_dragon: {
      id: 'young_dragon',
      name: 'Young Dragon',
      type: 'flying',
      targetType: 'both',
      role: 'Winged guardian unleashing sweeping cones of ember breath.',
      rangeColour: '#b84b3e',
      unlockTier: 'elite',
      cost: { gold: 180, nectar: 25, diamonds: 8 },
      stats: { hp: 340, damage: 42, range: 190, attackSpeed: 0.85, armour: 10 }
    },
    villager: {
      id: 'villager',
      name: 'Villagers',
      type: 'ground',
      targetType: 'ground',
      role: 'Stalwart militia holding lanes and workers harvesting gold.',
      rangeColour: '#b89b72',
      unlockTier: 'basic',
      cost: { gold: 50, nectar: 0, diamonds: 0 },
      stats: { hp: 145, damage: 12, range: 70, attackSpeed: 1.1, armour: 4 }
    },
    /* ROSTER_POLISH_EXPANSION */
    paladin: {
      id: 'paladin',
      name: 'Paladin',
      type: 'ground',
      targetType: 'ground',
      role: 'Radiant young knight whose sun-blade unleashes golden shockwaves and mends nearby allies.',
      rangeColour: '#e6c365',
      unlockTier: 'specialist',
      cost: { gold: 135, nectar: 15, diamonds: 0 },
      stats: { hp: 310, damage: 26, range: 130, attackSpeed: 0.95, armour: 14 }
    },
    chronomancer: {
      id: 'chronomancer',
      name: 'Chronomancer',
      type: 'ground',
      targetType: 'both',
      role: 'Silver-haired time-mage warping enemy speed with armour-piercing temporal orbs.',
      rangeColour: '#63b8c9',
      unlockTier: 'elite',
      cost: { gold: 145, nectar: 22, diamonds: 3 },
      stats: { hp: 185, damage: 25, range: 195, attackSpeed: 0.9, armour: 4 }
    },
    valkyrie: {
      id: 'valkyrie',
      name: 'Valkyrie',
      type: 'flying',
      targetType: 'both',
      role: 'Winged sky-lancer hurling radiant javelins that pierce and shred heavy armour.',
      rangeColour: '#7db5e8',
      unlockTier: 'elite',
      cost: { gold: 165, nectar: 24, diamonds: 5 },
      stats: { hp: 250, damage: 36, range: 200, attackSpeed: 1.05, armour: 8 }
    }
  };

  /* === ANCHOR: DATA_ENEMIES === */
  var ENEMIES = {
    warlock: {
      id: 'warlock',
      name: 'Warlock',
      type: 'ground',
      targetType: 'both',
      role: 'Dark commander who lays weakening curses upon defenders.',
      ability: 'Hex Curse (reduces defender attack speed)',
      counter: 'Cleanse with Hedge Witch or burst with Archmage',
      rangeColour: '#7d4d73',
      stats: { hp: 950, speed: 34, armour: 10, damage: 38, range: 195 },
      rewards: { gold: 120, diamonds: 10 }
    },
    necromancer: {
      id: 'necromancer',
      name: 'Necromancer',
      type: 'ground',
      targetType: 'ground',
      role: 'Raises fallen foes as restless bone soldiers.',
      ability: 'Raise Fallen',
      counter: 'Exorcist sanctification',
      rangeColour: '#5f7356',
      stats: { hp: 310, speed: 38, armour: 4, damage: 20, range: 170 },
      rewards: { gold: 45, diamonds: 0 }
    },
    hag: {
      id: 'hag',
      name: 'Hag',
      type: 'ground',
      targetType: 'ground',
      role: 'Brews bog miasma that saps defender strength.',
      ability: 'Wither Brew',
      counter: 'Druid vitality and ranged focus',
      rangeColour: '#6c7a49',
      stats: { hp: 240, speed: 42, armour: 3, damage: 18, range: 155 },
      rewards: { gold: 32, diamonds: 0 }
    },
    hexer: {
      id: 'hexer',
      name: 'Hexer',
      type: 'ground',
      targetType: 'both',
      role: 'Silences arcane casters with bound iron charms.',
      ability: 'Silence Sigil',
      counter: 'Villager militia & Runesmith traps',
      rangeColour: '#8f5d52',
      stats: { hp: 230, speed: 46, armour: 4, damage: 16, range: 165 },
      rewards: { gold: 34, diamonds: 0 }
    },
    illusionist: {
      id: 'illusionist',
      name: 'Illusionist',
      type: 'ground',
      targetType: 'ground',
      role: 'Conjures shimmering decoys to draw tower fire.',
      ability: 'Mirror Decoy',
      counter: 'Seer true sight',
      rangeColour: '#68799c',
      stats: { hp: 210, speed: 48, armour: 2, damage: 15, range: 150 },
      rewards: { gold: 34, diamonds: 0 }
    },
    goblin: {
      id: 'goblin',
      name: 'Goblin',
      type: 'ground',
      targetType: 'ground',
      role: 'Scrappy leather-clad raider prowling in noisy packs with notched iron daggers.',
      ability: 'Pack Rush (moves faster in groups)',
      counter: 'Alchemist splash & Elementalist fire',
      rangeColour: '#7b8c4c',
      stats: { hp: 85, speed: 68, armour: 1, damage: 10, range: 52 },
      rewards: { gold: 10, diamonds: 0 }
    },
    skeleton: {
      id: 'skeleton',
      name: 'Skeleton',
      type: 'ground',
      targetType: 'ground',
      role: 'Rattling foot soldier that knits its bones back together once.',
      ability: 'Reassemble',
      counter: 'Exorcist bells',
      rangeColour: '#aba596',
      stats: { hp: 115, speed: 48, armour: 4, damage: 14, range: 55 },
      rewards: { gold: 14, diamonds: 0 }
    },
    troll: {
      id: 'troll',
      name: 'Troll',
      type: 'ground',
      targetType: 'ground',
      role: 'Hulking brute whose mossy hide knits wounds steadily.',
      ability: 'Regenerate',
      counter: 'Fire spells & Alchemist acid',
      rangeColour: '#56785e',
      stats: { hp: 420, speed: 32, armour: 7, damage: 30, range: 64 },
      rewards: { gold: 38, diamonds: 0 }
    },
    golem: {
      id: 'golem',
      name: 'Stone Golem',
      type: 'ground',
      targetType: 'ground',
      role: 'Armoured monolith shrugging off arrows and blades.',
      ability: 'Granite Shell (high physical armour)',
      counter: 'Alchemist potions & Elementalist lightning',
      rangeColour: '#767d85',
      stats: { hp: 520, speed: 26, armour: 18, damage: 34, range: 68 },
      rewards: { gold: 44, diamonds: 0 }
    },
    gem_golem: {
      id: 'gem_golem',
      name: 'Gem Golem',
      type: 'ground',
      targetType: 'ground',
      role: 'Rare crystal-veined colossus prized for its diamond core.',
      ability: 'Prism Carapace',
      counter: 'Concentrated magic fire',
      rangeColour: '#5c8da6',
      stats: { hp: 560, speed: 30, armour: 16, damage: 28, range: 68 },
      rewards: { gold: 70, diamonds: 3 }
    },
    wraith: {
      id: 'wraith',
      name: 'Wraith',
      type: 'flying',
      targetType: 'both',
      role: 'Spectral flyer that resists steel and arrows.',
      ability: 'Ethereal Form (resists physical)',
      counter: 'Exorcist & Sorceress magic',
      rangeColour: '#5d7c8a',
      stats: { hp: 165, speed: 56, armour: 2, damage: 19, range: 120 },
      rewards: { gold: 24, diamonds: 0 }
    },
    harpy: {
      id: 'harpy',
      name: 'Harpy',
      type: 'flying',
      targetType: 'both',
      role: 'Crag predator that swoops down on exposed casters.',
      ability: 'Talon Dive',
      counter: 'Young Dragon & Sorceress',
      rangeColour: '#9e755c',
      stats: { hp: 150, speed: 66, armour: 2, damage: 22, range: 85 },
      rewards: { gold: 22, diamonds: 0 }
    },
    gargoyle: {
      id: 'gargoyle',
      name: 'Gargoyle',
      type: 'flying',
      targetType: 'ground',
      role: 'Stone-winged sentinel that petrifies to heal mid-flight.',
      ability: 'Turn to Stone',
      counter: 'Alchemist & lightning runes',
      rangeColour: '#6e6a78',
      stats: { hp: 280, speed: 44, armour: 12, damage: 24, range: 95 },
      rewards: { gold: 30, diamonds: 0 }
    },
    bat_swarm: {
      id: 'bat_swarm',
      name: 'Bat Swarm',
      type: 'flying',
      targetType: 'both',
      role: 'Chittering cloud of cave bats rushing overhead.',
      ability: 'Swarm Cloud',
      counter: 'Sorceress chain magic & Young Dragon',
      rangeColour: '#69586e',
      stats: { hp: 70, speed: 74, armour: 0, damage: 8, range: 50 },
      rewards: { gold: 9, diamonds: 0 }
    },
    elder_dragon: {
      id: 'elder_dragon',
      name: 'Elder Dragon',
      type: 'flying',
      targetType: 'both',
      role: 'Ancient tyrant of ash and ember soaring above the ramparts.',
      ability: 'Cinder Tempest',
      counter: 'Young Dragon, Archmage & Ward runes',
      rangeColour: '#9c3f34',
      stats: { hp: 1800, speed: 36, armour: 14, damage: 55, range: 210 },
      rewards: { gold: 220, diamonds: 15 }
    }
  };

  /* === ANCHOR: DATA_SHOWCASE === */
  var SHOWCASE_ENTITIES = [
    { uid: 'sc_archmage', faction: 'ally', key: 'archmage', x: 540, y: 455, facing: 1 },
    { uid: 'sc_druid', faction: 'ally', key: 'druid', x: 465, y: 610, facing: 1 },
    { uid: 'sc_dragon', faction: 'ally', key: 'young_dragon', x: 645, y: 315, facing: 1 },
    { uid: 'sc_goblin', faction: 'enemy', key: 'goblin', x: 965, y: 500, facing: -1 },
    { uid: 'sc_golem', faction: 'enemy', key: 'golem', x: 1095, y: 585, facing: -1 },
    { uid: 'sc_warlock', faction: 'enemy', key: 'warlock', x: 1215, y: 430, facing: -1 }
  ];

  /* === ANCHOR: DATA_PATHS_VILLAGE === */
  var VILLAGE = {
    x: 310,
    y: 485,
    gateX: 408,
    gateY: 485,
    maxHp: 20,
    radius: 52
  };

  var PATHS = {
    main: {
      id: 'main',
      name: 'Main Bridge Road',
      waypoints: [
        { x: 1375, y: 475 },
        { x: 1210, y: 488 },
        { x: 1050, y: 492 },
        { x: 895, y: 478 },
        { x: 760, y: 480 },
        { x: 615, y: 486 },
        { x: 475, y: 484 },
        { x: 408, y: 485 },
        { x: 318, y: 485 }
      ]
    },
    north: {
      id: 'north',
      name: 'North Flank Trail',
      waypoints: [
        { x: 1375, y: 475 },
        { x: 1210, y: 484 },
        { x: 1080, y: 472 },
        { x: 965, y: 392 },
        { x: 830, y: 342 },
        { x: 685, y: 348 },
        { x: 575, y: 408 },
        { x: 520, y: 482 },
        { x: 408, y: 485 },
        { x: 318, y: 485 }
      ]
    },
    mid: {
      id: 'mid',
      name: 'Sunmeadow Causeway',
      waypoints: [
        { x: 2520, y: 920 },
        { x: 2040, y: 900 },
        { x: 1560, y: 940 },
        { x: 1120, y: 910 },
        { x: 760, y: 920 },
        { x: 420, y: 920 },
        { x: 318, y: 920 }
      ]
    },
    south: {
      id: 'south',
      name: 'Briarford Road',
      waypoints: [
        { x: 2520, y: 1360 },
        { x: 2040, y: 1390 },
        { x: 1540, y: 1330 },
        { x: 1100, y: 1370 },
        { x: 760, y: 1360 },
        { x: 420, y: 1360 },
        { x: 318, y: 1360 }
      ]
    },
    spire_lane: {
      id: 'spire_lane',
      name: 'Highwatch Pass',
      waypoints: [
        { x: 2380, y: 1620 },
        { x: 1960, y: 1480 },
        { x: 1640, y: 1120 },
        { x: 1420, y: 680 },
        { x: 1240, y: 340 },
        { x: 1120, y: 205 }
      ]
    },
    air: {
      id: 'air',
      name: 'Highland Skyway',
      isAir: true,
      waypoints: [
        { x: 2540, y: 420 },
        { x: 1960, y: 340 },
        { x: 1380, y: 300 },
        { x: 880, y: 290 },
        { x: 480, y: 420 },
        { x: 318, y: 485 }
      ]
    },
    air_south: {
      id: 'air_south',
      name: 'Southern Skyway',
      isAir: true,
      waypoints: [
        { x: 2540, y: 1280 },
        { x: 1920, y: 1160 },
        { x: 1340, y: 1120 },
        { x: 820, y: 1220 },
        { x: 318, y: 1360 }
      ]
    }
  };

  /* === ANCHOR: DATA_TOWERS === */
  var TOWERS = {
    watchtower: {
      id: 'watchtower',
      name: 'Watchtower',
      type: 'ground',
      targetType: 'both',
      role: 'Ashlar stone bastion with timber battlements and warm lookout lantern, firing swift arrows at ground and air.',
      rangeColour: '#c7a565',
      cost: { gold: 50, nectar: 0, diamonds: 0 },
      stats: { hp: 300, damage: 18, range: 190, attackSpeed: 1.35, armour: 8, projectileSpeed: 420, splash: 0, pierceArmour: false }
    },
    arcane_spire: {
      id: 'arcane_spire',
      name: 'Arcane Spire',
      type: 'ground',
      targetType: 'both',
      role: 'Slate-roofed spire launching armour-piercing bolts of twilight magic.',
      rangeColour: '#6d8fb8',
      cost: { gold: 75, nectar: 0, diamonds: 0 },
      stats: { hp: 260, damage: 28, range: 205, attackSpeed: 0.9, armour: 6, projectileSpeed: 360, splash: 0, pierceArmour: true }
    },
    ember_brazier: {
      id: 'ember_brazier',
      name: 'Ember Brazier',
      type: 'ground',
      targetType: 'ground',
      role: 'Iron hearth mortar lobbing burning pitch shells that splash ground packs.',
      rangeColour: '#c46233',
      cost: { gold: 85, nectar: 0, diamonds: 0 },
      stats: { hp: 320, damage: 34, range: 175, attackSpeed: 0.65, armour: 10, projectileSpeed: 280, splash: 58, pierceArmour: false }
    }
  };

  var BUILD_PADS = [
    { id: 'pad_1', x: 485, y: 410 },
    { id: 'pad_2', x: 560, y: 552 },
    { id: 'pad_3', x: 675, y: 412 },
    { id: 'pad_4', x: 855, y: 412 },
    { id: 'pad_5', x: 870, y: 555 },
    { id: 'pad_6', x: 1030, y: 565 },
    { id: 'pad_7', x: 755, y: 282 },
    { id: 'pad_8', x: 965, y: 318 },
    { id: 'pad_9', x: 1220, y: 410 },
    { id: 'pad_10', x: 1520, y: 540 },
    { id: 'pad_11', x: 1860, y: 420 },
    { id: 'pad_12', x: 2180, y: 545 },
    { id: 'pad_13', x: 560, y: 845 },
    { id: 'pad_14', x: 960, y: 985 },
    { id: 'pad_15', x: 1360, y: 845 },
    { id: 'pad_16', x: 1780, y: 990 },
    { id: 'pad_17', x: 2180, y: 845 },
    { id: 'pad_18', x: 580, y: 1285 },
    { id: 'pad_19', x: 980, y: 1435 },
    { id: 'pad_20', x: 1400, y: 1275 },
    { id: 'pad_21', x: 1840, y: 1435 },
    { id: 'pad_22', x: 2200, y: 1285 },
    { id: 'pad_23', x: 1190, y: 265 },
    { id: 'pad_24', x: 1620, y: 740 }
  ];

  /* === ANCHOR: DATA_WAVES === */
  var WAVES = [
    {
      id: 1,
      name: 'Goblin Scouts',
      clearGold: 35,
      groups: [
        { key: 'goblin', count: 6, path: 'main', interval: 1.05 }
      ]
    },
    {
      id: 2,
      name: 'Rattling Vanguard',
      clearGold: 45,
      groups: [
        { key: 'goblin', count: 5, path: 'north', interval: 0.9 },
        { key: 'bat_swarm', count: 4, path: 'air', interval: 0.85 },
        { key: 'skeleton', count: 5, path: 'main', interval: 1.15 }
      ]
    },
    {
      id: 3,
      name: 'Moss & Granite',
      clearGold: 60,
      groups: [
        { key: 'skeleton', count: 6, path: 'north', interval: 0.95 },
        { key: 'troll', count: 2, path: 'main', interval: 2.2 },
        { key: 'harpy', count: 4, path: 'air', interval: 1.1 },
        { key: 'gargoyle', count: 2, path: 'air', interval: 2.1 },
        { key: 'goblin', count: 5, path: 'main', interval: 0.8 }
      ]
    },
    {
      id: 4,
      name: 'Ironbound March',
      clearGold: 75,
      groups: [
        { key: 'golem', count: 2, path: 'main', interval: 2.6 },
        { key: 'gem_golem', count: 1, path: 'north', interval: 2.0 },
        { key: 'troll', count: 2, path: 'north', interval: 2.0 },
        { key: 'wraith', count: 4, path: 'air', interval: 1.25 },
        { key: 'hag', count: 2, path: 'north', interval: 1.6 },
        { key: 'necromancer', count: 1, path: 'main', interval: 1.8 },
        { key: 'illusionist', count: 2, path: 'main', interval: 1.5 },
        { key: 'skeleton', count: 6, path: 'main', interval: 0.85 }
      ]
    },
    {
      id: 5,
      name: 'Warlock\'s Assault',
      clearGold: 110,
      groups: [
        { key: 'goblin', count: 8, path: 'north', interval: 0.65 },
        { key: 'golem', count: 2, path: 'main', interval: 2.4 },
        { key: 'wraith', count: 3, path: 'air', interval: 1.1 },
        { key: 'harpy', count: 3, path: 'air', interval: 0.95 },
        { key: 'gargoyle', count: 2, path: 'air', interval: 1.8 },
        { key: 'hexer', count: 2, path: 'main', interval: 1.5 },
        { key: 'necromancer', count: 1, path: 'north', interval: 1.5 },
        { key: 'warlock', count: 1, path: 'main', interval: 1.0 }
      ]
    },
    {
      id: 6,
      name: 'Elder Dragon\'s Descent',
      clearGold: 160,
      groups: [
        { key: 'hag', count: 2, path: 'north', interval: 1.4 },
        { key: 'hexer', count: 2, path: 'main', interval: 1.4 },
        { key: 'illusionist', count: 2, path: 'north', interval: 1.5 },
        { key: 'gargoyle', count: 3, path: 'air', interval: 1.6 },
        { key: 'elder_dragon', count: 1, path: 'air', interval: 1.0 }
      ]
    },
    { id: 7, name: 'Blight Ambush', clearGold: 175, groups: [{ key: 'blight_stalker', count: 5, path: 'north', interval: 0.9 }, { key: 'hag', count: 2, path: 'main', interval: 1.4 }, { key: 'gargoyle', count: 3, path: 'air', interval: 1.3 }] },
    { id: 8, name: 'Cinder Skies', clearGold: 195, groups: [{ key: 'cinder_wyvern', count: 3, path: 'air', interval: 1.6 }, { key: 'hexer', count: 3, path: 'main', interval: 1.2 }, { key: 'troll', count: 3, path: 'north', interval: 1.7 }] },
    { id: 9, name: 'Iron Vanguard', clearGold: 215, groups: [{ key: 'dread_knight', count: 4, path: 'main', interval: 1.5 }, { key: 'illusionist', count: 3, path: 'north', interval: 1.3 }, { key: 'gem_golem', count: 2, path: 'main', interval: 2.0 }] },
    { id: 10, name: 'Twin Wyrm Siege', clearGold: 240, groups: [{ key: 'elder_dragon', count: 2, path: 'air', interval: 2.4 }, { key: 'blight_stalker', count: 6, path: 'north', interval: 0.8 }, { key: 'warlock', count: 1, path: 'main', interval: 1.5 }] },
    { id: 11, name: 'Plague & Plate', clearGold: 260, groups: [{ key: 'dread_knight', count: 5, path: 'main', interval: 1.3 }, { key: 'blight_stalker', count: 6, path: 'north', interval: 0.75 }, { key: 'hag', count: 3, path: 'main', interval: 1.2 }] },
    { id: 12, name: 'Ashen Brood', clearGold: 280, groups: [{ key: 'cinder_wyvern', count: 5, path: 'air', interval: 1.2 }, { key: 'necromancer', count: 3, path: 'north', interval: 1.3 }, { key: 'skeleton', count: 10, path: 'main', interval: 0.55 }] },
    { id: 13, name: 'Phantasm Legion', clearGold: 305, groups: [{ key: 'illusionist', count: 5, path: 'north', interval: 1.0 }, { key: 'hexer', count: 4, path: 'main', interval: 1.1 }, { key: 'dread_knight', count: 4, path: 'main', interval: 1.4 }] },
    { id: 14, name: 'Coven of Ruin', clearGold: 330, groups: [{ key: 'warlock', count: 2, path: 'main', interval: 1.9 }, { key: 'cinder_wyvern', count: 4, path: 'air', interval: 1.3 }, { key: 'blight_stalker', count: 6, path: 'north', interval: 0.7 }] },
    { id: 15, name: 'Skyway Cataclysm', clearGold: 360, groups: [{ key: 'elder_dragon', count: 2, path: 'air', interval: 1.9 }, { key: 'cinder_wyvern', count: 5, path: 'air', interval: 1.0 }, { key: 'dread_knight', count: 5, path: 'main', interval: 1.2 }] },
    { id: 16, name: 'Void Sovereign', clearGold: 450, groups: [{ key: 'void_sovereign', count: 1, path: 'main', interval: 1.0 }, { key: 'elder_dragon', count: 1, path: 'air', interval: 2.0 }, { key: 'dread_knight', count: 4, path: 'north', interval: 1.3 }] },
    { id: 17, name: 'Crimson Reavers', clearGold: 480, groups: [{ key: 'blood_reaver', count: 7, path: 'north', interval: 0.72 }, { key: 'bone_juggernaut', count: 4, path: 'main', interval: 1.25 }, { key: 'shadow_drake', count: 4, path: 'air', interval: 1.15 }] },
    { id: 18, name: 'Blighted March', clearGold: 505, groups: [{ key: 'flesh_golem', count: 4, path: 'main', interval: 1.5 }, { key: 'hollow_stalker', count: 8, path: 'north', interval: 0.65 }, { key: 'soul_reaper', count: 4, path: 'air', interval: 1.1 }] },
    { id: 19, name: 'Shadow Wings', clearGold: 530, groups: [{ key: 'shadow_drake', count: 7, path: 'air', interval: 0.9 }, { key: 'soul_reaper', count: 5, path: 'air', interval: 1.0 }, { key: 'bone_juggernaut', count: 5, path: 'main', interval: 1.15 }] },
    { id: 20, name: 'Abyssal Behemoth', clearGold: 590, groups: [{ key: 'abyssal_behemoth', count: 1, path: 'main', interval: 1.0 }, { key: 'blood_reaver', count: 8, path: 'north', interval: 0.65 }, { key: 'plague_colossus', count: 3, path: 'main', interval: 1.5 }] },
    { id: 21, name: 'Scythe & Bone', clearGold: 620, groups: [{ key: 'nightmare_fiend', count: 6, path: 'air', interval: 0.9 }, { key: 'bone_juggernaut', count: 6, path: 'main', interval: 1.05 }, { key: 'hollow_stalker', count: 9, path: 'north', interval: 0.58 }] },
    { id: 22, name: 'Venom Juggernauts', clearGold: 650, groups: [{ key: 'plague_colossus', count: 6, path: 'main', interval: 1.2 }, { key: 'shadow_drake', count: 6, path: 'air', interval: 0.9 }, { key: 'blood_reaver', count: 9, path: 'north', interval: 0.58 }] },
    { id: 23, name: 'Obsidian Skies', clearGold: 685, groups: [{ key: 'shadow_drake', count: 8, path: 'air', interval: 0.8 }, { key: 'soul_reaper', count: 6, path: 'air', interval: 0.88 }, { key: 'plague_colossus', count: 5, path: 'main', interval: 1.25 }] },
    { id: 24, name: 'Dread Seraph', clearGold: 740, groups: [{ key: 'dread_seraph', count: 1, path: 'air', interval: 1.0 }, { key: 'bone_juggernaut', count: 6, path: 'main', interval: 1.0 }, { key: 'blood_reaver', count: 8, path: 'north', interval: 0.58 }] },
    { id: 25, name: 'Reaper Tide', clearGold: 775, groups: [{ key: 'soul_reaper', count: 9, path: 'air', interval: 0.72 }, { key: 'blood_reaver', count: 12, path: 'north', interval: 0.48 }, { key: 'bone_juggernaut', count: 6, path: 'main', interval: 0.95 }] },
    { id: 26, name: 'Plague Titans', clearGold: 815, groups: [{ key: 'flesh_golem', count: 6, path: 'main', interval: 1.15 }, { key: 'plague_colossus', count: 6, path: 'north', interval: 1.05 }, { key: 'nightmare_fiend', count: 7, path: 'air', interval: 0.82 }] },
    { id: 27, name: 'Crimson Harvest', clearGold: 860, groups: [{ key: 'blood_reaver', count: 14, path: 'north', interval: 0.45 }, { key: 'soul_reaper', count: 8, path: 'air', interval: 0.72 }, { key: 'plague_colossus', count: 6, path: 'main', interval: 1.05 }] },
    { id: 28, name: 'Twin Behemoths', clearGold: 920, groups: [{ key: 'abyssal_behemoth', count: 2, path: 'main', interval: 2.6 }, { key: 'shadow_drake', count: 8, path: 'air', interval: 0.75 }, { key: 'blood_reaver', count: 10, path: 'north', interval: 0.52 }] },
    { id: 29, name: 'Bone Legion', clearGold: 960, groups: [{ key: 'bone_juggernaut', count: 10, path: 'main', interval: 0.8 }, { key: 'plague_colossus', count: 7, path: 'north', interval: 1.0 }, { key: 'soul_reaper', count: 8, path: 'air', interval: 0.7 }] },
    { id: 30, name: 'Seraphim Judgment', clearGold: 1040, groups: [{ key: 'dread_seraph', count: 2, path: 'air', interval: 2.2 }, { key: 'abyssal_behemoth', count: 1, path: 'main', interval: 1.5 }, { key: 'blood_reaver', count: 10, path: 'north', interval: 0.5 }] },
    { id: 31, name: 'Abyssal Vanguard', clearGold: 1120, groups: [{ key: 'bone_juggernaut', count: 9, path: 'main', interval: 0.75 }, { key: 'plague_colossus', count: 8, path: 'north', interval: 0.9 }, { key: 'shadow_drake', count: 9, path: 'air', interval: 0.68 }, { key: 'soul_reaper', count: 8, path: 'air', interval: 0.68 }] },
    { id: 32, name: 'Eclipse of Oakhaven', clearGold: 1400, groups: [{ key: 'eclipse_overlord', count: 1, path: 'main', interval: 1.0 }, { key: 'dread_seraph', count: 1, path: 'air', interval: 2.0 }, { key: 'abyssal_behemoth', count: 1, path: 'north', interval: 2.0 }, { key: 'blood_reaver', count: 10, path: 'north', interval: 0.5 }] }
  ];

  /* === ANCHOR: DATA_UPGRADES === */
  var UPGRADES = {
    maxLevel: 8,
    // Cumulative multipliers per level (index 0 = Lv 1 .. index 7 = Lv 8)
    damageMult: [1.0, 1.22, 1.46, 1.72, 2.02, 2.36, 2.75, 3.25],
    hpMult: [1.0, 1.18, 1.38, 1.60, 1.85, 2.12, 2.45, 2.90],
    rangeAdd: [0, 8, 16, 24, 32, 42, 52, 66],
    speedMult: [1.0, 1.05, 1.10, 1.16, 1.23, 1.30, 1.38, 1.48],
    // Cost table for reaching levels 2..8 (scaled by base unit gold)
    costs: {
      2: { goldMult: 0.55, nectar: 0, diamonds: 0 },
      3: { goldMult: 0.80, nectar: 0, diamonds: 0 },
      4: { goldMult: 1.05, nectar: 6, diamonds: 0 },
      5: { goldMult: 1.30, nectar: 10, diamonds: 0 },
      6: { goldMult: 1.60, nectar: 14, diamonds: 0 },
      7: { goldMult: 1.95, nectar: 18, diamonds: 2 },
      8: { goldMult: 2.40, nectar: 24, diamonds: 4 }
    },
    milestones: {
      archmage: { 3: 'Arcane Focus (+15% bolt speed & splash 32)', 5: 'Command Sigil (pierces + slows 1.0s)', 8: 'Grand Archon Form: Twin Starbolts every 4th cast' },
      elementalist: { 3: 'Superheated Steam (splash 46 on cast)', 5: 'Dual Conduit (faster fire/frost cycling)', 8: 'Tempest Sage Form: Steam Nova every 4th cast' },
      sorceress: { 3: 'Arc Conduit (+1 chain target)', 5: 'Storm Weaver (+2 chain targets total)', 8: 'Astral Empress Form: 5-target Chain Surge' },
      alchemist: { 3: 'Caustic Splash (+16 splash radius)', 5: 'Acid Melt (+4 extra armour shred)', 8: 'Grand Apothecary Form: Volatile Barrel every 4th throw' },
      druid: { 3: 'Briar Snare (longer 3.2s root slow)', 5: 'Grove Mend (heals nearby allies on cast)', 8: 'Elder Oak Form: Thornburst Splash every 4th cast' },
      hedge_witch: { 3: 'Herbal Draught (+12 stronger ally heal)', 5: 'Purify Brew (cleanses Warlock curses)', 8: 'Moonlight Matron Form: Radiant Sanctuary every 4th cast' },
      young_dragon: { 3: 'Cinder Cone (+18 breath splash radius)', 5: 'Molten Scales (shreds enemy armour)', 8: 'Crimson Sovereign Form: Dragonfire Barrage every 4th breath' },
      villager: { 3: 'Iron Pike (+20 reach & armour pierce)', 5: 'Militia Captain (swift double thrust)', 8: 'Champion Warden Form: Banner Cleave every 4th strike' },
      enchantress: { 3: 'Beguiling Song (longer 3.2s charm)', 5: 'Heartbreak Hex (charmed foes take +20% dmg)', 8: 'Siren Sovereign Form: Mass Charm burst every 4th cast' },
      runesmith: { 3: 'Deep Sigil (traps shatter frosted foes)', 5: 'Twin Anvil (holds up to 3 active traps)', 8: 'Master Forge Form: Runic Quake every 4th cast' },
      seer: { 3: 'True Sight (+25% damage mark lasts 6s)', 5: 'Foresight Aura (boosts nearby ally range)', 8: 'Oracle Prime Form: Astral Revelation every 4th cast' },
      exorcist: { 3: 'Silver Chime (2.5x anti-undead damage)', 5: 'Hallowed Ground (splash sanctification)', 8: 'High Inquisitor Form: Banishing Bell every 4th cast' },
      summoner: { 3: 'Alpha Pack (up to 2 Spirit Wolves)', 5: 'Dire Spirits (+40% wolf bite damage)', 8: 'Spirit Lord Form: Pack Howl every 4th cast' },
      paladin: { 3: 'Sunburst Cleave (+18 splash radius)', 5: 'Aegis Aura (heals nearby allies on strike)', 8: 'Solar Champion Form: Radiant Nova every 4th strike' },
      chronomancer: { 3: 'Time Dilation (4.2s heavy slow)', 5: 'Chrono Rift (splash 44 on cast)', 8: 'Timeless Sovereign Form: Temporal Surge every 4th cast' },
      valkyrie: { 3: 'Skybreaker Lance (+5 armour shred)', 5: 'Gale Wings (faster javelin throws)', 8: 'Celestial Seraph Form: Spear Volley every 4th throw' }
    }
  };

  /* === ANCHOR: DATA_EXPORTS === */
  RR.DATA = {
    PALETTE: PALETTE,
    WORLD: WORLD,
    ECONOMY: ECONOMY,
    UNITS: UNITS,
    ENEMIES: ENEMIES,
    SHOWCASE_ENTITIES: SHOWCASE_ENTITIES,
    VILLAGE: VILLAGE,
    /* EPIC6_RELICS_DATA */
    RELICS: [
      {
        id: 'phoenix_feather', name: 'Phoenix Feather', colour: '#e88b4a',
        cost: { gold: 5000, nectar: 0, diamonds: 15 },
        desc: 'Once per wave, the first hero who would turn to stone revives immediately at 100% HP in a burst of fire.'
      },
      {
        id: 'runic_hourglass', name: 'Runic Hourglass', colour: '#72bce0',
        cost: { gold: 6500, nectar: 0, diamonds: 20 },
        desc: 'Permanently extends the duration of all ground Runes (Ward, Lightning, Fire, Frost Wall) by +35%.'
      },
      {
        id: 'kings_banner', name: 'King\'s Banner', colour: '#ebd07c',
        cost: { gold: 8000, nectar: 0, diamonds: 25 },
        desc: 'Unlocks the paid All-Village Barrage (1,500g · 20s CD) raining golden arrows & arcane bolts across every enemy.'
      }
    ],
    /* EPIC3_REALM_EVENTS */
    REALM_EVENTS: [
      {
        id: 'blood_moon', name: 'Blood Moon', colour: '#d94f5a',
        tint: 'rgba(128, 22, 34, 0.14)',
        desc: 'Foes +15% faster · 2× Gold & +1◆ on elites'
      },
      {
        id: 'arcane_tempest', name: 'Arcane Tempest', colour: '#72bce0',
        tint: 'rgba(28, 58, 92, 0.15)',
        desc: 'All Rune cooldowns halved (50% faster)'
      },
      {
        id: 'eclipse_dusk', name: 'Eclipse Dusk', colour: '#e3a244',
        tint: 'rgba(46, 26, 56, 0.17)',
        desc: '+2 Extra Elites · Clear for +180g & Grimoire Page'
      }
    ],
    /* EPIC2_SYNERGIES_DATA */
    HERO_SYNERGIES: [
      { id: 'sacred_vanguard', name: 'Sacred Vanguard', pair: ['paladin', 'exorcist'], colour: '#f0d878', dmgMult: 1.22, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.0, chainBonus: 0, cleanse: true, desc: '+22% damage & auto-cleanses curses on both heroes' },
      { id: 'temporal_arc', name: 'Temporal Arc', pair: ['chronomancer', 'sorceress'], colour: '#6ecce0', dmgMult: 1.0, spdMult: 1.18, rangeMult: 1.0, cdMult: 1.0, chainBonus: 1, desc: '+18% attack speed & +1 extra chain lightning jump' },
      { id: 'blighted_roots', name: 'Blighted Roots', pair: ['druid', 'alchemist'], colour: '#7ec456', dmgMult: 1.20, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.20, chainBonus: 0, desc: '+20% damage & 20% faster special ability recharge' },
      { id: 'astral_sight', name: 'Astral Sight', pair: ['archmage', 'seer'], colour: '#b8d4f5', dmgMult: 1.22, spdMult: 1.0, rangeMult: 1.15, cdMult: 1.0, chainBonus: 0, desc: '+22% damage & +15% attack range for both casters' },
      { id: 'skybreakers', name: 'Skybreakers', pair: ['valkyrie', 'young_dragon'], colour: '#e88c4a', dmgMult: 1.20, spdMult: 1.15, rangeMult: 1.0, cdMult: 1.0, chainBonus: 0, desc: '+20% damage & +15% attack speed in the skies' },
      { id: 'runic_forge', name: 'Runic Forge', pair: ['runesmith', 'elementalist'], colour: '#5ec2c9', dmgMult: 1.20, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.15, chainBonus: 0, desc: '+20% damage & 15% faster elemental/trap recharge' },
      { id: 'moonlit_coven', name: 'Moonlit Coven', pair: ['hedge_witch', 'enchantress'], colour: '#e394b8', dmgMult: 1.0, spdMult: 1.20, rangeMult: 1.0, cdMult: 1.25, chainBonus: 0, desc: '+20% attack speed & 25% faster special recharge' },
      { id: 'pack_wardens', name: 'Pack Wardens', pair: ['summoner', 'villager'], colour: '#a98ae0', dmgMult: 1.25, spdMult: 1.20, rangeMult: 1.0, cdMult: 1.0, chainBonus: 0, desc: '+25% damage & +20% attack speed for both' },
      { id: 'twin_arcana', name: 'Twin Arcana', pair: ['archmage', 'sorceress'], colour: '#d68cd4', dmgMult: 1.18, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.0, chainBonus: 1, desc: '+18% damage & +1 extra chain lightning target' },
      { id: 'aegis_bastion', name: 'Aegis Bastion', pair: ['paladin', 'runesmith'], colour: '#e6b85c', dmgMult: 1.20, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.0, chainBonus: 0, regenMult: 1.35, desc: '+20% damage & +35% faster out-of-combat HP regen' }
    ],
    /* EPIC1_VILLAGES_DATA */
    VILLAGES: {
      oakhaven: {
        id: 'oakhaven', name: 'Oakhaven', role: 'Heartland', x: 310, y: 485, colour: '#d9b259',
        maxLevel: 5, baseCost: 350,
        desc: 'Fires golden Rampart Arrow Volleys (Lv 2+) and strengthens the realm heartland.'
      },
      sunmeadow: {
        id: 'sunmeadow', name: 'Sunmeadow', role: 'Sanctuary', x: 310, y: 920, colour: '#78b86a',
        maxLevel: 5, baseCost: 400,
        desc: 'Speeds up hero statue recovery (+12%/lv) and boosts out-of-combat HP regen.'
      },
      briarford: {
        id: 'briarford', name: 'Briarford', role: 'Forge & Garrison', x: 310, y: 1360, colour: '#d47c38',
        maxLevel: 5, baseCost: 450,
        desc: 'Fortifies all Towers (+10% damage/lv) and repairs +4 Village HP on upgrade.'
      },
      highwatch: {
        id: 'highwatch', name: 'Highwatch', role: 'Observatory', x: 1120, y: 185, colour: '#7ab4d9',
        maxLevel: 5, baseCost: 450,
        desc: 'Expands all hero attack range (+6%/lv) and cuts Rune cooldowns (-8%/lv).'
      }
    },
    PATHS: PATHS,
    TOWERS: TOWERS,
    BUILD_PADS: BUILD_PADS,
    WAVES: WAVES,
    UPGRADES: UPGRADES,
    GARDEN: {
      x: 470,
      y: 685,
      interval: 8.0,
      nectarYield: 3
    },
    RUNES: {
      circle: {
        id: 'circle',
        name: 'Ward Rune',
        cooldown: 11,
        radius: 115,
        duration: 5.5,
        heal: 55,
        colour: '#d1b262'
      },
      zigzag: {
        id: 'zigzag',
        name: 'Lightning Rune',
        cooldown: 9,
        radius: 155,
        damage: 78,
        maxTargets: 4,
        colour: '#8bb4d4'
      },
      triangle: {
        id: 'triangle',
        name: 'Fire Rune',
        cooldown: 10,
        radius: 110,
        damage: 92,
        burnDuration: 4.0,
        colour: '#c96234'
      },
      line: {
        id: 'line',
        name: 'Frost Wall',
        cooldown: 10,
        length: 140,
        duration: 6.0,
        dps: 18,
        colour: '#72a9bd'
      }
    },
    GRIMOIRE: {
      maxHand: 5,
      baseDropChance: 0.35,
      pages: {
        page_militia: {
          id: 'page_militia',
          name: 'Militia Charter',
          kind: 'summon',
          targetMode: 'ground',
          unitKey: 'villager',
          colour: '#b89b72',
          desc: 'Summon a Villager defender at no gold cost.'
        },
        page_druid: {
          id: 'page_druid',
          name: 'Grove Calling',
          kind: 'summon',
          targetMode: 'ground',
          unitKey: 'druid',
          colour: '#548c57',
          desc: 'Summon a Druid to root foes and gather nectar.'
        },
        page_ember_rain: {
          id: 'page_ember_rain',
          name: 'Ember Volley',
          kind: 'spell',
          targetMode: 'area',
          radius: 120,
          damage: 85,
          colour: '#c46233',
          desc: 'Tap battlefield to rain burning embers (85 dmg + burn).'
        },
        page_frost_nova: {
          id: 'page_frost_nova',
          name: 'Frost Nova',
          kind: 'spell',
          targetMode: 'area',
          radius: 150,
          damage: 45,
          colour: '#72a9bd',
          desc: 'Tap battlefield to chill & slow foes for 4s (45 dmg).'
        },
        page_ward_bell: {
          id: 'page_ward_bell',
          name: 'Sanctuary Bell',
          kind: 'spell',
          targetMode: 'instant',
          heal: 45,
          colour: '#d1b262',
          desc: 'Instantly heals all allies (+45 HP) and cleanses curses.'
        },
        page_gold_tome: {
          id: 'page_gold_tome',
          name: 'Alchemist\'s Ledger',
          kind: 'spell',
          targetMode: 'instant',
          gold: 45,
          nectar: 6,
          colour: '#c99b42',
          desc: 'Instantly grants +45 Gold and +6 Nectar.'
        }
      }
    },
    RAID: {
      lairX: 1405,
      lairY: 475,
      lairMaxHp: 1200,
      victoryReward: { gold: 150, diamonds: 5 },
      garrisonInterval: 6.5,
      lootNodes: [
        { id: 'chest_1', kind: 'chest', name: 'Warlock Chest', x: 645, y: 484, hp: 110, gold: 40, nectar: 4 },
        { id: 'cart_1', kind: 'cart', name: 'Supply Cart', x: 895, y: 348, hp: 150, gold: 55, nectar: 5 },
        { id: 'chest_2', kind: 'chest', name: 'Citadel Coffer', x: 1125, y: 492, hp: 180, gold: 65, nectar: 6 }
      ]
    },
    CAMPAIGN: [
      {
        id: 'ch1',
        num: 1,
        title: 'Dawn at Oakhaven',
        mode: 'siege',
        waveCount: 3,
        hpScale: 0.9,
        story: 'Smoke rises beyond the eastern crags. The Archmage rallies the villagers of Oakhaven to hold the stone bridge against the Warlock\'s vanguard.'
      },
      {
        id: 'ch2',
        num: 2,
        title: 'The Stone Bridge',
        mode: 'siege',
        waveCount: 4,
        hpScale: 1.0,
        story: 'Dark wings gather above the Highland Skyway while Necromancers and armoured Golems march down both roads. Fortify your ramparts and call on specialists.'
      },
      {
        id: 'ch3',
        num: 3,
        title: 'Shadows of the Spire',
        mode: 'siege',
        waveCount: 6,
        hpScale: 1.05,
        story: 'The Warlock himself marches at the head of his host, shadowed by an ancient Elder Dragon. Hold the line until their assault breaks.'
      },
      {
        id: 'ch4',
        num: 4,
        title: 'Night of Reckoning',
        mode: 'raid',
        lairHp: 1350,
        story: 'With Oakhaven secure, the Archmage leads a moonlit counterattack across the bridge to shatter the Warlock\'s citadel once and for all.'
      }
    ],
    UNIT_CAPS: {
      villager: 6,
      druid: 4,
      alchemist: 3,
      archmage: 3,
      elementalist: 3,
      runesmith: 3,
      enchantress: 3,
      seer: 2,
      exorcist: 3,
      hedge_witch: 3,
      sorceress: 3,
      summoner: 2,
      young_dragon: 2,
      paladin: 2,
      chronomancer: 2,
      valkyrie: 2
    },
    TUTORIAL_STEPS: [
      {
        title: '1. Tap a Stone Build Pad',
        body: 'Tap the glowing stone pad beside the road to open the tower construction menu.',
        action: 'select_pad',
        hint: 'Tap the pulsing stone pad on the map',
        worldTarget: { x: 485, y: 410, label: 'Tap Stone Pad' }
      },
      {
        title: '2. Build a Watchtower',
        body: 'Watchtower (50g): swift ground & air arrows. Arcane Spire: pierces heavy armour. Ember Brazier: splash fire for crowds. Tap Watchtower to build!',
        action: 'build_tower',
        hint: 'Tap Watchtower in the build menu',
        highlightSelector: '#build-options .build-card[data-tower-key="watchtower"]',
        pointerText: 'Tap to Build'
      },
      {
        title: '3. Pick a Defender',
        body: 'Select Villagers (or any hero) from the bottom Defenders bar to prepare deployment.',
        action: 'pick_unit',
        hint: 'Tap a hero card in the bottom bar',
        highlightSelector: '#unit-dock-list .unit-card',
        pointerText: 'Tap Hero'
      },
      {
        title: '4. Deploy on the Meadow',
        body: 'Tap the marked meadow spot near the road to place your defender. Tap any placed hero later to upgrade to Lv 8!',
        action: 'deploy_unit',
        hint: 'Tap the pulsing meadow marker',
        worldTarget: { x: 545, y: 465, label: 'Tap to Deploy' }
      },
      {
        title: '5. Cast a Rune Spell',
        body: 'Tap a rune button (Ward, Bolt, Fire, or Frost) then tap the road—or toggle Draw Rune to sketch shapes!',
        action: 'cast_rune',
        hint: 'Cast any rune on the battlefield',
        highlightId: 'rune-bar',
        pointerText: 'Tap a Rune'
      },
      {
        title: '6. Start Wave 1!',
        body: 'Tap Start Wave 1 to begin the siege. Collect dropped Grimoire pages and check Campaign for 4 chapters & Night Raid!',
        action: 'start_wave',
        hint: 'Tap Start Wave 1 to begin',
        highlightId: 'btn-start-wave',
        pointerText: 'Start Battle!'
      }
    ],
    ACHIEVEMENTS: [
      { id: 'ach_kills_10', name: 'First Blood', desc: 'Defeat 10 enemies in Siege or Raid.', stat: 'kills', target: 10, reward: { diamonds: 2 } },
      { id: 'ach_kills_50', name: 'Defender of Oakhaven', desc: 'Defeat 50 enemies across battles.', stat: 'kills', target: 50, reward: { diamonds: 4 } },
      { id: 'ach_runes_5', name: 'Rune Weaver', desc: 'Cast 5 rune spells by drawing or tapping.', stat: 'runesCast', target: 5, reward: { diamonds: 3 } },
      { id: 'ach_lv5', name: 'Master Craftsman', desc: 'Upgrade any defender to Level 5 or higher.', stat: 'maxUnitLevel', target: 5, reward: { diamonds: 3 } },
      { id: 'ach_clear', name: 'Bane of the Warlock', desc: 'Clear a Siege chapter or Night Raid.', stat: 'clears', target: 1, reward: { diamonds: 5 } }
    ],
    DAILY_CHALLENGES: [
      { id: 'day_kills', name: 'Daily Skirmish', desc: 'Defeat 15 enemies today.', stat: 'kills', target: 15, reward: { diamonds: 3, gold: 40 } },
      { id: 'day_runes', name: 'Daily Runecraft', desc: 'Cast 3 runes today.', stat: 'runesCast', target: 3, reward: { diamonds: 2, gold: 30 } },
      { id: 'day_upgrades', name: 'Daily Fortification', desc: 'Perform 2 unit upgrades today.', stat: 'upgrades', target: 2, reward: { diamonds: 2, gold: 35 } }
    ]
  };

  Object.assign(RR.DATA.ENEMIES, {
    blight_stalker: {
      name: 'Blight Stalker', type: 'ground', rangeColour: '#7da84b',
      ability: 'Venom Dash (high speed & poison aura)', counter: 'Frost Wall & Druid',
      stats: { hp: 230, speed: 82, armour: 3, damage: 22, gold: 28, villageDamage: 2 }
    },
    cinder_wyvern: {
      name: 'Cinder Wyvern', type: 'flying', rangeColour: '#d46934',
      ability: 'Scorched Scales (armoured flyer)', counter: 'Watchtower & Archmage',
      stats: { hp: 420, speed: 60, armour: 8, damage: 30, gold: 44, villageDamage: 3 }
    },
    dread_knight: {
      name: 'Dread Knight', type: 'ground', rangeColour: '#5c6573',
      ability: 'Obsidian Plate (heavy armour juggernaut)', counter: 'Arcane Spire & Alchemist',
      stats: { hp: 620, speed: 42, armour: 16, damage: 36, gold: 52, villageDamage: 3 }
    },
    void_sovereign: {
      name: 'Void Sovereign', type: 'ground', rangeColour: '#7b4d9e',
      ability: 'Abyssal Rift (endgame boss · curses ramparts)', counter: 'Full Ascended Roster & Runes',
      stats: { hp: 2600, speed: 34, armour: 14, damage: 55, range: 190 },
      rewards: { gold: 180, diamonds: 4 }
    },
    blood_reaver: {
      id: 'blood_reaver', name: 'Blood Reaver', type: 'ground', targetType: 'ground',
      role: 'Crimson-armoured assassin rushing lanes with twin curved scythes.',
      ability: 'Crimson Blitz (swift lethal strikes)', counter: 'Frost Wall & Druid',
      rangeColour: '#b8353d',
      stats: { hp: 460, speed: 84, armour: 6, damage: 34, range: 72 },
      rewards: { gold: 42, diamonds: 0 }
    },
    plague_colossus: {
      id: 'plague_colossus', name: 'Plague Colossus', type: 'ground', targetType: 'ground',
      role: 'Blight-armoured giant venting toxic miasma that knits its own wounds.',
      ability: 'Blight Regeneration (heals unless burning)', counter: 'Fire Rune & Young Dragon',
      rangeColour: '#6da33e',
      stats: { hp: 920, speed: 34, armour: 14, damage: 42, range: 82 },
      rewards: { gold: 64, diamonds: 0 }
    },
    shadow_drake: {
      id: 'shadow_drake', name: 'Shadow Drake', type: 'flying', targetType: 'both',
      role: 'Obsidian-scaled winged predator spitting violet shadowfire from above.',
      ability: 'Void Swoop (fast armoured flyer)', counter: 'Watchtower, Archmage & Sorceress',
      rangeColour: '#7f4fa8',
      stats: { hp: 580, speed: 66, armour: 10, damage: 36, range: 135 },
      rewards: { gold: 56, diamonds: 0 }
    },
    bone_juggernaut: {
      id: 'bone_juggernaut', name: 'Bone Juggernaut', type: 'ground', targetType: 'ground',
      role: 'Towering spiked skeleton-titan clad in black iron ribs.',
      ability: 'Ironclad Marrow (heavy armour & cleaver)', counter: 'Exorcist & Alchemist',
      rangeColour: '#c2b59b',
      stats: { hp: 840, speed: 42, armour: 18, damage: 44, range: 78 },
      rewards: { gold: 60, diamonds: 0 }
    },
    soul_reaper: {
      id: 'soul_reaper', name: 'Soul Reaper', type: 'flying', targetType: 'both',
      role: 'Spectral executioner gliding above ramparts with a crescent soul-scythe.',
      ability: 'Ethereal Scythe (resists physical attacks)', counter: 'Exorcist, Archmage & Sorceress',
      rangeColour: '#4fa3b0',
      stats: { hp: 520, speed: 62, armour: 5, damage: 40, range: 145 },
      rewards: { gold: 58, diamonds: 0 }
    },
    abyssal_behemoth: {
      id: 'abyssal_behemoth', name: 'Abyssal Behemoth', type: 'ground', targetType: 'both',
      role: 'Horned obsidian siege-boss forged from cracked magma and void-stone.',
      ability: 'Abyssal Quake (boss · charm immune · weakens defenders)', counter: 'Alchemist, Arcane Spire & Runes',
      rangeColour: '#a34368',
      stats: { hp: 4200, speed: 28, armour: 20, damage: 64, range: 165 },
      rewards: { gold: 260, diamonds: 8 }
    },
    dread_seraph: {
      id: 'dread_seraph', name: 'Dread Seraph', type: 'flying', targetType: 'both',
      role: 'Six-winged fallen archon bearing a cracked crimson halo and iron halberd.',
      ability: 'Crimson Decree (flying boss · charm immune · curses ramparts)', counter: 'Young Dragon, Archmage & Ward Rune',
      rangeColour: '#c9493b',
      stats: { hp: 3800, speed: 42, armour: 15, damage: 68, range: 210 },
      rewards: { gold: 300, diamonds: 10 }
    },
    eclipse_overlord: {
      id: 'eclipse_overlord', name: 'Eclipse Overlord', type: 'ground', targetType: 'both',
      role: 'Ancient sovereign of the black sun wreathed in orbiting obsidian monoliths.',
      ability: 'Eclipse Cataclysm (final boss · charm immune · silences & curses)', counter: 'Ascended Lv 8 Roster & All Runes',
      rangeColour: '#d48a3b',
      stats: { hp: 6200, speed: 30, armour: 18, damage: 78, range: 225 },
      rewards: { gold: 450, diamonds: 15 }
    },
    hollow_stalker: {
      id: 'hollow_stalker', name: 'Hollow Stalker', type: 'ground', targetType: 'ground',
      role: 'Six-eyed masked shadow predator lunging through the lanes with razor claws.',
      ability: 'Shadow Lunge (blistering speed)', counter: 'Chronomancer & Frost Wall',
      rangeColour: '#c9384e',
      stats: { hp: 340, speed: 88, armour: 4, damage: 32, range: 75 },
      rewards: { gold: 40, diamonds: 0 }
    },
    flesh_golem: {
      id: 'flesh_golem', name: 'Flesh Golem', type: 'ground', targetType: 'ground',
      role: 'Stitched iron-bolted abomination swinging a rusted cleaver.',
      ability: 'Stitched Hide (massive HP & heavy hits)', counter: 'Valkyrie & Alchemist',
      rangeColour: '#7ca84c',
      stats: { hp: 1150, speed: 30, armour: 15, damage: 48, range: 80 },
      rewards: { gold: 72, diamonds: 0 }
    },
    nightmare_fiend: {
      id: 'nightmare_fiend', name: 'Nightmare Fiend', type: 'flying', targetType: 'both',
      role: 'Horned abyssal demon swooping down with a flaming crimson maw.',
      ability: 'Hellfire Dive (armoured flying terror)', counter: 'Valkyrie, Archmage & Watchtower',
      rangeColour: '#d94a38',
      stats: { hp: 680, speed: 64, armour: 9, damage: 44, range: 150 },
      rewards: { gold: 66, diamonds: 0 }
    }
  });
})(window.RR = window.RR || {});