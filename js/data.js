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
    width: 1600,
    height: 960,
    minZoom: 0.55,
    maxZoom: 1.85,
    defaultZoom: 0.92,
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
      role: 'All-round arcane defender with balanced bolts and command aura.',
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
      role: 'Swift, scrappy raider attacking in noisy packs.',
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
    air: {
      id: 'air',
      name: 'Highland Skyway',
      isAir: true,
      waypoints: [
        { x: 1410, y: 390 },
        { x: 1160, y: 310 },
        { x: 880, y: 270 },
        { x: 640, y: 330 },
        { x: 440, y: 430 },
        { x: 318, y: 485 }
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
      role: 'Timber-and-stone lookout firing swift fletched arrows at ground and air.',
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
    { id: 'pad_8', x: 965, y: 318 }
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
        { key: 'troll', count: 2, path: 'north', interval: 2.0 },
        { key: 'wraith', count: 4, path: 'air', interval: 1.25 },
        { key: 'necromancer', count: 1, path: 'main', interval: 1.8 },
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
        { key: 'necromancer', count: 1, path: 'north', interval: 1.5 },
        { key: 'warlock', count: 1, path: 'main', interval: 1.0 }
      ]
    }
  ];

  /* === ANCHOR: DATA_EXPORTS === */
  RR.DATA = {
    PALETTE: PALETTE,
    WORLD: WORLD,
    ECONOMY: ECONOMY,
    UNITS: UNITS,
    ENEMIES: ENEMIES,
    SHOWCASE_ENTITIES: SHOWCASE_ENTITIES,
    VILLAGE: VILLAGE,
    PATHS: PATHS,
    TOWERS: TOWERS,
    BUILD_PADS: BUILD_PADS,
    WAVES: WAVES
  };
})(window.RR = window.RR || {});