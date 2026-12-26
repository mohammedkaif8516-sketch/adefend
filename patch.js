#!/usr/bin/env node
'use strict';

var fs = require('fs');
var path = require('path');

var APPLY = process.argv.indexOf('--apply') !== -1;
var ROOT = __dirname;

var PATCHES = [
  {
    file: 'js/data.js',
    marker: 'id: 32, name: \'Eclipse of Oakhaven\'',
    edits: [
      {
        search:
          '    { id: 16, name: \'Void Sovereign\', clearGold: 450, groups: [{ key: \'void_sovereign\', count: 1, path: \'main\', interval: 1.0 }, { key: \'elder_dragon\', count: 1, path: \'air\', interval: 2.0 }, { key: \'dread_knight\', count: 4, path: \'north\', interval: 1.3 }] }\n' +
          '  ];',
        replace:
          '    { id: 16, name: \'Void Sovereign\', clearGold: 450, groups: [{ key: \'void_sovereign\', count: 1, path: \'main\', interval: 1.0 }, { key: \'elder_dragon\', count: 1, path: \'air\', interval: 2.0 }, { key: \'dread_knight\', count: 4, path: \'north\', interval: 1.3 }] },\n' +
          '    { id: 17, name: \'Crimson Reavers\', clearGold: 480, groups: [{ key: \'blood_reaver\', count: 7, path: \'north\', interval: 0.72 }, { key: \'bone_juggernaut\', count: 4, path: \'main\', interval: 1.25 }, { key: \'shadow_drake\', count: 4, path: \'air\', interval: 1.15 }] },\n' +
          '    { id: 18, name: \'Blighted March\', clearGold: 505, groups: [{ key: \'plague_colossus\', count: 5, path: \'main\', interval: 1.4 }, { key: \'blood_reaver\', count: 8, path: \'north\', interval: 0.65 }, { key: \'soul_reaper\', count: 4, path: \'air\', interval: 1.1 }] },\n' +
          '    { id: 19, name: \'Shadow Wings\', clearGold: 530, groups: [{ key: \'shadow_drake\', count: 7, path: \'air\', interval: 0.9 }, { key: \'soul_reaper\', count: 5, path: \'air\', interval: 1.0 }, { key: \'bone_juggernaut\', count: 5, path: \'main\', interval: 1.15 }] },\n' +
          '    { id: 20, name: \'Abyssal Behemoth\', clearGold: 590, groups: [{ key: \'abyssal_behemoth\', count: 1, path: \'main\', interval: 1.0 }, { key: \'blood_reaver\', count: 8, path: \'north\', interval: 0.65 }, { key: \'plague_colossus\', count: 3, path: \'main\', interval: 1.5 }] },\n' +
          '    { id: 21, name: \'Scythe & Bone\', clearGold: 620, groups: [{ key: \'soul_reaper\', count: 7, path: \'air\', interval: 0.85 }, { key: \'bone_juggernaut\', count: 6, path: \'main\', interval: 1.05 }, { key: \'blood_reaver\', count: 8, path: \'north\', interval: 0.6 }] },\n' +
          '    { id: 22, name: \'Venom Juggernauts\', clearGold: 650, groups: [{ key: \'plague_colossus\', count: 6, path: \'main\', interval: 1.2 }, { key: \'shadow_drake\', count: 6, path: \'air\', interval: 0.9 }, { key: \'blood_reaver\', count: 9, path: \'north\', interval: 0.58 }] },\n' +
          '    { id: 23, name: \'Obsidian Skies\', clearGold: 685, groups: [{ key: \'shadow_drake\', count: 8, path: \'air\', interval: 0.8 }, { key: \'soul_reaper\', count: 6, path: \'air\', interval: 0.88 }, { key: \'plague_colossus\', count: 5, path: \'main\', interval: 1.25 }] },\n' +
          '    { id: 24, name: \'Dread Seraph\', clearGold: 740, groups: [{ key: \'dread_seraph\', count: 1, path: \'air\', interval: 1.0 }, { key: \'bone_juggernaut\', count: 6, path: \'main\', interval: 1.0 }, { key: \'blood_reaver\', count: 8, path: \'north\', interval: 0.58 }] },\n' +
          '    { id: 25, name: \'Reaper Tide\', clearGold: 775, groups: [{ key: \'soul_reaper\', count: 9, path: \'air\', interval: 0.72 }, { key: \'blood_reaver\', count: 12, path: \'north\', interval: 0.48 }, { key: \'bone_juggernaut\', count: 6, path: \'main\', interval: 0.95 }] },\n' +
          '    { id: 26, name: \'Plague Titans\', clearGold: 815, groups: [{ key: \'plague_colossus\', count: 8, path: \'main\', interval: 1.05 }, { key: \'bone_juggernaut\', count: 7, path: \'north\', interval: 0.95 }, { key: \'shadow_drake\', count: 7, path: \'air\', interval: 0.82 }] },\n' +
          '    { id: 27, name: \'Crimson Harvest\', clearGold: 860, groups: [{ key: \'blood_reaver\', count: 14, path: \'north\', interval: 0.45 }, { key: \'soul_reaper\', count: 8, path: \'air\', interval: 0.72 }, { key: \'plague_colossus\', count: 6, path: \'main\', interval: 1.05 }] },\n' +
          '    { id: 28, name: \'Twin Behemoths\', clearGold: 920, groups: [{ key: \'abyssal_behemoth\', count: 2, path: \'main\', interval: 2.6 }, { key: \'shadow_drake\', count: 8, path: \'air\', interval: 0.75 }, { key: \'blood_reaver\', count: 10, path: \'north\', interval: 0.52 }] },\n' +
          '    { id: 29, name: \'Bone Legion\', clearGold: 960, groups: [{ key: \'bone_juggernaut\', count: 10, path: \'main\', interval: 0.8 }, { key: \'plague_colossus\', count: 7, path: \'north\', interval: 1.0 }, { key: \'soul_reaper\', count: 8, path: \'air\', interval: 0.7 }] },\n' +
          '    { id: 30, name: \'Seraphim Judgment\', clearGold: 1040, groups: [{ key: \'dread_seraph\', count: 2, path: \'air\', interval: 2.2 }, { key: \'abyssal_behemoth\', count: 1, path: \'main\', interval: 1.5 }, { key: \'blood_reaver\', count: 10, path: \'north\', interval: 0.5 }] },\n' +
          '    { id: 31, name: \'Abyssal Vanguard\', clearGold: 1120, groups: [{ key: \'bone_juggernaut\', count: 9, path: \'main\', interval: 0.75 }, { key: \'plague_colossus\', count: 8, path: \'north\', interval: 0.9 }, { key: \'shadow_drake\', count: 9, path: \'air\', interval: 0.68 }, { key: \'soul_reaper\', count: 8, path: \'air\', interval: 0.68 }] },\n' +
          '    { id: 32, name: \'Eclipse of Oakhaven\', clearGold: 1400, groups: [{ key: \'eclipse_overlord\', count: 1, path: \'main\', interval: 1.0 }, { key: \'dread_seraph\', count: 1, path: \'air\', interval: 2.0 }, { key: \'abyssal_behemoth\', count: 1, path: \'north\', interval: 2.0 }, { key: \'blood_reaver\', count: 10, path: \'north\', interval: 0.5 }] }\n' +
          '  ];'
      },
      {
        search:
          '    void_sovereign: {\n' +
          '      name: \'Void Sovereign\', type: \'ground\', rangeColour: \'#7b4d9e\',\n' +
          '      ability: \'Abyssal Rift (endgame boss · curses ramparts)\', counter: \'Full Ascended Roster & Runes\',\n' +
          '      stats: { hp: 2600, speed: 34, armour: 14, damage: 55, gold: 180, diamonds: 4, villageDamage: 8 }\n' +
          '    }\n' +
          '  });',
        replace:
          '    void_sovereign: {\n' +
          '      name: \'Void Sovereign\', type: \'ground\', rangeColour: \'#7b4d9e\',\n' +
          '      ability: \'Abyssal Rift (endgame boss · curses ramparts)\', counter: \'Full Ascended Roster & Runes\',\n' +
          '      stats: { hp: 2600, speed: 34, armour: 14, damage: 55, range: 190 },\n' +
          '      rewards: { gold: 180, diamonds: 4 }\n' +
          '    },\n' +
          '    blood_reaver: {\n' +
          '      id: \'blood_reaver\', name: \'Blood Reaver\', type: \'ground\', targetType: \'ground\',\n' +
          '      role: \'Crimson-armoured assassin rushing lanes with twin curved scythes.\',\n' +
          '      ability: \'Crimson Blitz (swift lethal strikes)\', counter: \'Frost Wall & Druid\',\n' +
          '      rangeColour: \'#b8353d\',\n' +
          '      stats: { hp: 460, speed: 84, armour: 6, damage: 34, range: 72 },\n' +
          '      rewards: { gold: 42, diamonds: 0 }\n' +
          '    },\n' +
          '    plague_colossus: {\n' +
          '      id: \'plague_colossus\', name: \'Plague Colossus\', type: \'ground\', targetType: \'ground\',\n' +
          '      role: \'Blight-armoured giant venting toxic miasma that knits its own wounds.\',\n' +
          '      ability: \'Blight Regeneration (heals unless burning)\', counter: \'Fire Rune & Young Dragon\',\n' +
          '      rangeColour: \'#6da33e\',\n' +
          '      stats: { hp: 920, speed: 34, armour: 14, damage: 42, range: 82 },\n' +
          '      rewards: { gold: 64, diamonds: 0 }\n' +
          '    },\n' +
          '    shadow_drake: {\n' +
          '      id: \'shadow_drake\', name: \'Shadow Drake\', type: \'flying\', targetType: \'both\',\n' +
          '      role: \'Obsidian-scaled winged predator spitting violet shadowfire from above.\',\n' +
          '      ability: \'Void Swoop (fast armoured flyer)\', counter: \'Watchtower, Archmage & Sorceress\',\n' +
          '      rangeColour: \'#7f4fa8\',\n' +
          '      stats: { hp: 580, speed: 66, armour: 10, damage: 36, range: 135 },\n' +
          '      rewards: { gold: 56, diamonds: 0 }\n' +
          '    },\n' +
          '    bone_juggernaut: {\n' +
          '      id: \'bone_juggernaut\', name: \'Bone Juggernaut\', type: \'ground\', targetType: \'ground\',\n' +
          '      role: \'Towering spiked skeleton-titan clad in black iron ribs.\',\n' +
          '      ability: \'Ironclad Marrow (heavy armour & cleaver)\', counter: \'Exorcist & Alchemist\',\n' +
          '      rangeColour: \'#c2b59b\',\n' +
          '      stats: { hp: 840, speed: 42, armour: 18, damage: 44, range: 78 },\n' +
          '      rewards: { gold: 60, diamonds: 0 }\n' +
          '    },\n' +
          '    soul_reaper: {\n' +
          '      id: \'soul_reaper\', name: \'Soul Reaper\', type: \'flying\', targetType: \'both\',\n' +
          '      role: \'Spectral executioner gliding above ramparts with a crescent soul-scythe.\',\n' +
          '      ability: \'Ethereal Scythe (resists physical attacks)\', counter: \'Exorcist, Archmage & Sorceress\',\n' +
          '      rangeColour: \'#4fa3b0\',\n' +
          '      stats: { hp: 520, speed: 62, armour: 5, damage: 40, range: 145 },\n' +
          '      rewards: { gold: 58, diamonds: 0 }\n' +
          '    },\n' +
          '    abyssal_behemoth: {\n' +
          '      id: \'abyssal_behemoth\', name: \'Abyssal Behemoth\', type: \'ground\', targetType: \'both\',\n' +
          '      role: \'Horned obsidian siege-boss forged from cracked magma and void-stone.\',\n' +
          '      ability: \'Abyssal Quake (boss · charm immune · weakens defenders)\', counter: \'Alchemist, Arcane Spire & Runes\',\n' +
          '      rangeColour: \'#a34368\',\n' +
          '      stats: { hp: 4200, speed: 28, armour: 20, damage: 64, range: 165 },\n' +
          '      rewards: { gold: 260, diamonds: 8 }\n' +
          '    },\n' +
          '    dread_seraph: {\n' +
          '      id: \'dread_seraph\', name: \'Dread Seraph\', type: \'flying\', targetType: \'both\',\n' +
          '      role: \'Six-winged fallen archon bearing a cracked crimson halo and iron halberd.\',\n' +
          '      ability: \'Crimson Decree (flying boss · charm immune · curses ramparts)\', counter: \'Young Dragon, Archmage & Ward Rune\',\n' +
          '      rangeColour: \'#c9493b\',\n' +
          '      stats: { hp: 3800, speed: 42, armour: 15, damage: 68, range: 210 },\n' +
          '      rewards: { gold: 300, diamonds: 10 }\n' +
          '    },\n' +
          '    eclipse_overlord: {\n' +
          '      id: \'eclipse_overlord\', name: \'Eclipse Overlord\', type: \'ground\', targetType: \'both\',\n' +
          '      role: \'Ancient sovereign of the black sun wreathed in orbiting obsidian monoliths.\',\n' +
          '      ability: \'Eclipse Cataclysm (final boss · charm immune · silences & curses)\', counter: \'Ascended Lv 8 Roster & All Runes\',\n' +
          '      rangeColour: \'#d48a3b\',\n' +
          '      stats: { hp: 6200, speed: 30, armour: 18, damage: 78, range: 225 },\n' +
          '      rewards: { gold: 450, diamonds: 15 }\n' +
          '    }\n' +
          '  });'
      }
    ]
  },
  {
    file: 'js/combat.js',
    marker: '/* BOSS_CHARM_IMMUNE */',
    edits: [
      {
        search:
          '    if (extra && extra.charm) {\n' +
          '      foe.charmTimer = Math.max(foe.charmTimer || 0, extra.charm);\n' +
          '    }',
        replace:
          '    /* BOSS_CHARM_IMMUNE */\n' +
          '    if (extra && extra.charm) {\n' +
          '      var isBossFoe = foe.key === \'warlock\' || foe.key === \'elder_dragon\' || foe.key === \'void_sovereign\' ||\n' +
          '        foe.key === \'abyssal_behemoth\' || foe.key === \'dread_seraph\' || foe.key === \'eclipse_overlord\';\n' +
          '      if (!isBossFoe) {\n' +
          '        foe.charmTimer = Math.max(foe.charmTimer || 0, extra.charm);\n' +
          '      }\n' +
          '    }'
      },
      {
        search:
          '    if (foe.key === \'wraith\' && !pierceArmour) {',
        replace:
          '    if ((foe.key === \'wraith\' || foe.key === \'soul_reaper\') && !pierceArmour) {'
      }
    ]
  },
  {
    file: 'js/units.js',
    marker: '/* HERO_SPECIAL_COOLDOWNS */',
    edits: [
      {
        search: '      if (u.cooldown > 0) u.cooldown -= dt * (u.curseTimer > 0 ? 0.55 : 1);',
        replace:
          '      /* HERO_SPECIAL_COOLDOWNS */\n' +
          '      if (u.specialCooldown > 0) u.specialCooldown = Math.max(0, u.specialCooldown - dt);\n' +
          '      if (u.cooldown > 0) u.cooldown -= dt * (u.curseTimer > 0 ? 0.55 : 1);'
      },
      {
        search:
          '          var chainCnt = u.key === \'sorceress\' ? (lv >= 8 ? 5 : (lv >= 5 ? 4 : (lv >= 3 ? 3 : 2))) : 0;\n' +
          '          var proj = {\n' +
          '            x: u.x,\n' +
          '            y: u.y - 14,\n' +
          '            targetUid: target.uid,\n' +
          '            tx: target.x,\n' +
          '            ty: target.y,\n' +
          '            speed: u.key === \'villager\' ? 300 : (u.key === \'sorceress\' ? 270 : 230),\n' +
          '            damage: Math.round((isUlt ? st.damage * 1.65 : st.damage) * (u.weakenTimer > 0 ? 0.7 : 1)),\n' +
          '            splash: baseSplash,\n' +
          '            splashAll: u.key === \'young_dragon\' || isUlt,\n' +
          '            chainCount: chainCnt,\n' +
          '            pierceArmour: u.key === \'archmage\' || u.key === \'elementalist\' || u.key === \'sorceress\' || u.key === \'hedge_witch\' || u.key === \'young_dragon\' || u.key === \'enchantress\' || u.key === \'seer\' || u.key === \'exorcist\' || u.key === \'summoner\' || (u.key === \'villager\' && lv >= 3),\n' +
          '            slow: u.key === \'druid\' ? (lv >= 3 ? 3.2 : 2.2) : (u.key === \'archmage\' && lv >= 5 ? 1.0 : 0),\n' +
          '            armourShred: u.key === \'alchemist\' ? (lv >= 5 ? 9 : 5) : (u.key === \'young_dragon\' && lv >= 5 ? 5 : 0),\n' +
          '            charm: u.key === \'enchantress\' ? (lv >= 3 ? 3.2 : 2.2) : 0,\n' +
          '            mark: u.key === \'seer\' ? (lv >= 3 ? 6.0 : 4.2) : 0,\n' +
          '            antiUndead: u.key === \'exorcist\',\n' +
          '            shatter: u.key === \'runesmith\',\n' +
          '            element: u.key === \'young_dragon\' ? \'fire\' : null,\n' +
          '            colour: isUlt ? \'#ebd07c\' : def.rangeColour,\n' +
          '            style: u.key\n' +
          '          };',
        replace:
          '          var specialReady = !(u.specialCooldown > 0);\n' +
          '          var specialCds = {\n' +
          '            enchantress: 4.5,\n' +
          '            seer: 4.0,\n' +
          '            alchemist: 3.5,\n' +
          '            hedge_witch: 3.5,\n' +
          '            druid: 3.0,\n' +
          '            exorcist: 3.0,\n' +
          '            elementalist: 2.5\n' +
          '          };\n' +
          '          if (specialReady && specialCds[u.key]) {\n' +
          '            u.specialCooldown = specialCds[u.key];\n' +
          '          }\n' +
          '          var chainCnt = u.key === \'sorceress\' ? (lv >= 8 ? 5 : (lv >= 5 ? 4 : (lv >= 3 ? 3 : 2))) : 0;\n' +
          '          var proj = {\n' +
          '            x: u.x,\n' +
          '            y: u.y - 14,\n' +
          '            targetUid: target.uid,\n' +
          '            tx: target.x,\n' +
          '            ty: target.y,\n' +
          '            speed: u.key === \'villager\' ? 300 : (u.key === \'sorceress\' ? 270 : 230),\n' +
          '            damage: Math.round((isUlt ? st.damage * 1.65 : st.damage) * (u.weakenTimer > 0 ? 0.7 : 1)),\n' +
          '            splash: baseSplash,\n' +
          '            splashAll: u.key === \'young_dragon\' || isUlt,\n' +
          '            chainCount: chainCnt,\n' +
          '            pierceArmour: u.key === \'archmage\' || u.key === \'elementalist\' || u.key === \'sorceress\' || u.key === \'hedge_witch\' || u.key === \'young_dragon\' || u.key === \'enchantress\' || u.key === \'seer\' || u.key === \'exorcist\' || u.key === \'summoner\' || (u.key === \'villager\' && lv >= 3),\n' +
          '            slow: (u.key === \'druid\' && specialReady) ? (lv >= 3 ? 3.2 : 2.2) : (u.key === \'archmage\' && lv >= 5 ? 1.0 : 0),\n' +
          '            armourShred: (u.key === \'alchemist\' && specialReady) ? (lv >= 5 ? 9 : 5) : (u.key === \'young_dragon\' && lv >= 5 ? 5 : 0),\n' +
          '            charm: (u.key === \'enchantress\' && specialReady) ? (lv >= 3 ? 3.2 : 2.2) : 0,\n' +
          '            mark: (u.key === \'seer\' && specialReady) ? (lv >= 3 ? 6.0 : 4.2) : 0,\n' +
          '            antiUndead: u.key === \'exorcist\' && specialReady,\n' +
          '            shatter: u.key === \'runesmith\',\n' +
          '            element: u.key === \'young_dragon\' ? \'fire\' : null,\n' +
          '            colour: isUlt ? \'#ebd07c\' : def.rangeColour,\n' +
          '            style: u.key\n' +
          '          };'
      },
      {
        search: '          if (u.key === \'hedge_witch\' || (u.key === \'druid\' && lv >= 5)) {',
        replace: '          if (specialReady && (u.key === \'hedge_witch\' || (u.key === \'druid\' && lv >= 5))) {'
      },
      {
        search: '          if (u.key === \'elementalist\') {',
        replace: '          if (specialReady && u.key === \'elementalist\') {'
      }
    ]
  },
  {
    file: 'js/enemies.js',
    marker: '/* DEADLY_ENDGAME_FOES */',
    edits: [
      {
        search: '    var isBoss = key === \'warlock\' || key === \'elder_dragon\' || key === \'void_sovereign\';',
        replace:
          '    /* DEADLY_ENDGAME_FOES */\n' +
          '    var isBoss = key === \'warlock\' || key === \'elder_dragon\' || key === \'void_sovereign\' ||\n' +
          '      key === \'abyssal_behemoth\' || key === \'dread_seraph\' || key === \'eclipse_overlord\';'
      },
      {
        search: '      villageDamage: key === \'warlock\' || key === \'elder_dragon\' ? 3 : 1,',
        replace: '      villageDamage: isBoss ? (key === \'eclipse_overlord\' ? 5 : 3) : 1,'
      },
      {
        search:
          '      // Troll: Regenerate unless burning\n' +
          '      if (foe.key === \'troll\' && foe.hp > 0 && foe.hp < foe.maxHp && !(foe.burnTimer > 0)) {\n' +
          '        foe.hp = Math.min(foe.maxHp, foe.hp + 9 * dt);\n' +
          '      }',
        replace:
          '      // Troll & Plague Colossus: Regenerate unless burning\n' +
          '      if ((foe.key === \'troll\' || foe.key === \'plague_colossus\') && foe.hp > 0 && foe.hp < foe.maxHp && !(foe.burnTimer > 0)) {\n' +
          '        foe.hp = Math.min(foe.maxHp, foe.hp + (foe.key === \'plague_colossus\' ? 18 : 9) * dt);\n' +
          '      }\n' +
          '      // Deadly Boss Auras (Abyssal Behemoth, Dread Seraph, Eclipse Overlord)\n' +
          '      if ((foe.key === \'abyssal_behemoth\' || foe.key === \'dread_seraph\' || foe.key === \'eclipse_overlord\') && foe.hp > 0) {\n' +
          '        foe.abilityCooldown -= dt;\n' +
          '        if (foe.abilityCooldown <= 0) {\n' +
          '          foe.abilityCooldown = foe.key === \'eclipse_overlord\' ? 4.8 : 5.5;\n' +
          '          var bTargets = state.towers.concat(state.deployedUnits);\n' +
          '          var bRad = foe.key === \'eclipse_overlord\' ? 235 : 195;\n' +
          '          for (var bt = 0; bt < bTargets.length; bt++) {\n' +
          '            if (RR.COMBAT.distance(foe.x, foe.y, bTargets[bt].x, bTargets[bt].y) <= bRad) {\n' +
          '              if (foe.key === \'abyssal_behemoth\') bTargets[bt].weakenTimer = Math.max(bTargets[bt].weakenTimer || 0, 3.8);\n' +
          '              else bTargets[bt].curseTimer = Math.max(bTargets[bt].curseTimer || 0, 3.8);\n' +
          '            }\n' +
          '          }\n' +
          '          var bCol = foe.key === \'eclipse_overlord\' ? \'#d48a3b\' : (foe.key === \'dread_seraph\' ? \'#c9493b\' : \'#a34368\');\n' +
          '          var bTxt = foe.key === \'eclipse_overlord\' ? \'Eclipse Cataclysm!\' : (foe.key === \'dread_seraph\' ? \'Crimson Decree!\' : \'Abyssal Quake!\');\n' +
          '          state.impactEffects.push({ x: foe.x, y: foe.y, r: 125, colour: bCol, life: 0.45, maxLife: 0.45 });\n' +
          '          state.floatingTexts.push({ x: foe.x, y: foe.y - 44, text: bTxt, colour: bCol, life: 1.25, maxLife: 1.25 });\n' +
          '          RR.AUDIO.playUiClick(150);\n' +
          '        }\n' +
          '      }'
      }
    ]
  },
  {
    file: 'js/renderer.js',
    marker: '/* DEADLY_ENDGAME_ART */',
    edits: [
      {
        search: '    var sizeMult = (key === \'elder_dragon\' || key === \'void_sovereign\') ? 1.18 : 1.32;',
        replace:
          '    /* DEADLY_ENDGAME_ART */\n' +
          '    var sizeMult = (key === \'elder_dragon\' || key === \'void_sovereign\' || key === \'abyssal_behemoth\' || key === \'dread_seraph\' || key === \'eclipse_overlord\') ? 1.24 : 1.32;'
      },
      {
        search:
          '    } else if (key === \'void_sovereign\') {\n' +
          '      drawVoidSovereign(g, phase, opts);\n' +
          '    } else {\n' +
          '      drawArchmage(g, animPhase);\n' +
          '    }',
        replace:
          '    } else if (key === \'void_sovereign\') {\n' +
          '      drawVoidSovereign(g, phase, opts);\n' +
          '    } else if (key === \'blood_reaver\') {\n' +
          '      drawBloodReaver(g, phase, opts);\n' +
          '    } else if (key === \'plague_colossus\') {\n' +
          '      drawPlagueColossus(g, phase, opts);\n' +
          '    } else if (key === \'shadow_drake\') {\n' +
          '      drawShadowDrake(g, phase, opts);\n' +
          '    } else if (key === \'bone_juggernaut\') {\n' +
          '      drawBoneJuggernaut(g, phase, opts);\n' +
          '    } else if (key === \'soul_reaper\') {\n' +
          '      drawSoulReaper(g, phase, opts);\n' +
          '    } else if (key === \'abyssal_behemoth\') {\n' +
          '      drawAbyssalBehemoth(g, phase, opts);\n' +
          '    } else if (key === \'dread_seraph\') {\n' +
          '      drawDreadSeraph(g, phase, opts);\n' +
          '    } else if (key === \'eclipse_overlord\') {\n' +
          '      drawEclipseOverlord(g, phase, opts);\n' +
          '    } else {\n' +
          '      drawArchmage(g, animPhase);\n' +
          '    }'
      },
      {
        search:
          '      } else {\n' +
          '        g.strokeStyle = (d.key === \'warlock\' || d.key === \'hag\' || d.key === \'hexer\') ? \'#7d5478\' : \'#c9bda5\';\n' +
          '        g.lineWidth = 1.8;\n' +
          '        g.beginPath(); g.ellipse(d.x, d.y + 12, 10 + t * 18, 5 + t * 8, 0, 0, Math.PI * 2); g.stroke();\n' +
          '      }',
        replace:
          '      } else if (d.key === \'blood_reaver\' || d.key === \'dread_seraph\') {\n' +
          '        g.fillStyle = \'#b8353d\';\n' +
          '        g.beginPath(); g.arc(d.x - t * 15, d.y + 4 - t * 8, 3.4, 0, Math.PI * 2); g.arc(d.x + t * 14, d.y + 8 - t * 6, 3, 0, Math.PI * 2); g.fill();\n' +
          '      } else if (d.key === \'plague_colossus\') {\n' +
          '        g.fillStyle = \'rgba(116, 179, 64, 0.55)\';\n' +
          '        g.beginPath(); g.arc(d.x, d.y + 4 - t * 10, 9 + t * 14, 0, Math.PI * 2); g.fill();\n' +
          '      } else if (d.key === \'abyssal_behemoth\' || d.key === \'eclipse_overlord\') {\n' +
          '        g.strokeStyle = d.key === \'eclipse_overlord\' ? \'#e89c3c\' : \'#a34368\'; g.lineWidth = 2.4;\n' +
          '        g.beginPath(); g.arc(d.x, d.y, 14 + t * 24, 0, Math.PI * 2); g.stroke();\n' +
          '      } else {\n' +
          '        g.strokeStyle = (d.key === \'warlock\' || d.key === \'hag\' || d.key === \'hexer\') ? \'#7d5478\' : \'#c9bda5\';\n' +
          '        g.lineWidth = 1.8;\n' +
          '        g.beginPath(); g.ellipse(d.x, d.y + 12, 10 + t * 18, 5 + t * 8, 0, 0, Math.PI * 2); g.stroke();\n' +
          '      }'
      },
      {
        search: '  /* === ANCHOR: RENDERER_EXPORTS === */',
        replace:
          '  function drawBloodReaver(g, t, opts) {\n' +
          '    opts = opts || {};\n' +
          '    var stride = Math.sin(t * 7.2) * 3.4;\n' +
          '    g.save();\n' +
          '    // Jagged crimson-black cloak\n' +
          '    g.fillStyle = \'#241418\';\n' +
          '    g.beginPath(); g.moveTo(-13, 15); g.lineTo(-8, -11); g.lineTo(8, -11); g.lineTo(13, 15); g.lineTo(5, 11); g.lineTo(0, 16); g.lineTo(-6, 11); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#7a2029\';\n' +
          '    g.beginPath(); g.moveTo(-8, -10); g.lineTo(8, -10); g.lineTo(6, 7); g.lineTo(-6, 7); g.closePath(); g.fill();\n' +
          '    // Horned iron mask & glowing red visor\n' +
          '    g.fillStyle = \'#2e292e\'; g.beginPath(); g.arc(0, -14, 5.8, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#eb4d4d\'; g.fillRect(-1, -15, 4.5, 2);\n' +
          '    g.strokeStyle = \'#8a2a33\'; g.lineWidth = 1.8;\n' +
          '    g.beginPath(); g.moveTo(-4, -18); g.lineTo(-9, -24); g.moveTo(4, -18); g.lineTo(9, -24); g.stroke();\n' +
          '    // Twin curved crimson-edged scythes\n' +
          '    g.strokeStyle = \'#c93a46\'; g.lineWidth = 2.4; g.lineCap = \'round\';\n' +
          '    g.beginPath(); g.moveTo(8, 2 + stride); g.quadraticCurveTo(19, -5 + stride, 15, -14 + stride); g.stroke();\n' +
          '    g.beginPath(); g.moveTo(-9, 4 - stride); g.quadraticCurveTo(-18, -3 - stride, -14, -11 - stride); g.stroke();\n' +
          '    if (!opts.low) drawSmallGlint(g, 16, -10 + stride, 3.2, 0.45, \'#ff99a2\');\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawPlagueColossus(g, t, opts) {\n' +
          '    opts = opts || {};\n' +
          '    var lumber = Math.sin(t * 2.4) * 1.8;\n' +
          '    g.save();\n' +
          '    // Hulking corroded-iron & blight torso\n' +
          '    g.fillStyle = \'#343d2c\';\n' +
          '    g.beginPath(); g.ellipse(0, 1 + lumber * 0.4, 18, 16, 0, 0, Math.PI * 2); g.fill();\n' +
          '    g.strokeStyle = \'#1d2418\'; g.lineWidth = 2; g.stroke();\n' +
          '    // Glowing toxic plague vats on shoulders\n' +
          '    g.fillStyle = \'#6fa83b\';\n' +
          '    g.beginPath(); g.arc(-13, -10 + lumber * 0.4, 5.2, 0, Math.PI * 2); g.arc(13, -10 + lumber * 0.4, 5.2, 0, Math.PI * 2); g.fill();\n' +
          '    g.strokeStyle = \'#2c3820\'; g.lineWidth = 1.4; g.stroke();\n' +
          '    // Iron-caged helm with toxic slit\n' +
          '    g.fillStyle = \'#3e423d\'; g.beginPath(); g.arc(1, -14 + lumber * 0.5, 7.2, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#a8e65c\'; g.fillRect(-2, -15 + lumber * 0.5, 6, 2.2);\n' +
          '    // Heavy plague flail\n' +
          '    g.strokeStyle = \'#4d473d\'; g.lineWidth = 3.2;\n' +
          '    g.beginPath(); g.moveTo(15, 4); g.lineTo(22, 13 + lumber); g.stroke();\n' +
          '    g.fillStyle = \'#84bf45\'; g.beginPath(); g.arc(22, 14 + lumber, 5, 0, Math.PI * 2); g.fill();\n' +
          '    if (!opts.low) {\n' +
          '      var vp = (t * 1.3) % 1;\n' +
          '      g.fillStyle = \'rgba(138, 204, 72, \' + (0.55 * (1 - vp)).toFixed(2) + \')\';\n' +
          '      g.beginPath(); g.arc(-13, -15 - vp * 10, 2.6 + vp * 2, 0, Math.PI * 2); g.fill();\n' +
          '    }\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawShadowDrake(g, t, opts) {\n' +
          '    opts = opts || {};\n' +
          '    var wing = Math.sin(t * 5.6) * 12;\n' +
          '    g.save();\n' +
          '    // Back wing & barbed tail\n' +
          '    g.fillStyle = \'#2d1f3d\';\n' +
          '    g.beginPath(); g.moveTo(-2, -4); g.lineTo(-24, -26 - wing); g.lineTo(2, -16 - wing * 0.6); g.lineTo(8, 0); g.closePath(); g.fill();\n' +
          '    g.strokeStyle = \'#3e2c52\'; g.lineWidth = 4; g.lineCap = \'round\';\n' +
          '    g.beginPath(); g.moveTo(-12, 4); g.quadraticCurveTo(-26, 12, -33, 3); g.stroke();\n' +
          '    // Sleek obsidian-violet body\n' +
          '    g.fillStyle = \'#38284a\'; g.beginPath(); g.ellipse(0, 2, 16, 8.5, -0.1, 0, Math.PI * 2); g.fill();\n' +
          '    g.strokeStyle = \'#1d1329\'; g.lineWidth = 1.5; g.stroke();\n' +
          '    // Horned head with glowing amethyst jaw\n' +
          '    g.fillStyle = \'#47325e\';\n' +
          '    g.beginPath(); g.moveTo(10, -2); g.lineTo(24, -9); g.lineTo(26, -3); g.lineTo(13, 5); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#c98cff\'; g.beginPath(); g.arc(21, -5, 2.2, 0, Math.PI * 2); g.fill();\n' +
          '    // Front wing with violet vein\n' +
          '    g.fillStyle = \'#4b3463\';\n' +
          '    g.beginPath(); g.moveTo(-1, -3); g.lineTo(-15, -28 + wing); g.lineTo(6, -18 + wing * 0.7); g.lineTo(9, 0); g.closePath(); g.fill();\n' +
          '    if (!opts.low) drawSmallGlint(g, 22, -5, 3.6, 0.5, \'#e8c7ff\');\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawBoneJuggernaut(g, t, opts) {\n' +
          '    opts = opts || {};\n' +
          '    var march = Math.sin(t * 3.6) * 1.8;\n' +
          '    g.save();\n' +
          '    // Spiked black-iron ribcage armour\n' +
          '    g.fillStyle = \'#2d3036\'; g.fillRect(-14, -12 + march, 28, 27);\n' +
          '    g.strokeStyle = \'#d9d0bd\'; g.lineWidth = 2.2;\n' +
          '    g.beginPath();\n' +
          '    g.moveTo(-10, -6 + march); g.lineTo(10, -6 + march);\n' +
          '    g.moveTo(-9, 0 + march); g.lineTo(9, 0 + march);\n' +
          '    g.moveTo(-8, 6 + march); g.lineTo(8, 6 + march);\n' +
          '    g.stroke();\n' +
          '    // Horned skull helm\n' +
          '    g.fillStyle = \'#e0d8c5\'; g.beginPath(); g.arc(0, -17 + march, 7, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#d45a3d\'; g.fillRect(-3, -18 + march, 2.2, 2); g.fillRect(1.5, -18 + march, 2.2, 2);\n' +
          '    g.strokeStyle = \'#6b707a\'; g.lineWidth = 2.2;\n' +
          '    g.beginPath(); g.moveTo(-6, -21 + march); g.lineTo(-13, -29 + march); g.moveTo(6, -21 + march); g.lineTo(13, -29 + march); g.stroke();\n' +
          '    // Massive bone-cleaver blade\n' +
          '    g.fillStyle = \'#7e848f\';\n' +
          '    g.beginPath(); g.moveTo(13, 10 + march); g.lineTo(24, -14 + march); g.lineTo(18, -17 + march); g.lineTo(10, 6 + march); g.closePath(); g.fill();\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawSoulReaper(g, t, opts) {\n' +
          '    opts = opts || {};\n' +
          '    var drift = Math.sin(t * 3.4) * 2.5;\n' +
          '    g.save();\n' +
          '    // Tattered spectral teal-black shroud\n' +
          '    g.fillStyle = \'rgba(34, 58, 66, 0.9)\';\n' +
          '    g.beginPath(); g.moveTo(-13, 15 + drift); g.quadraticCurveTo(-14, -7, 0, -20); g.quadraticCurveTo(14, -7, 13, 15 - drift); g.lineTo(5, 9); g.lineTo(0, 17); g.lineTo(-5, 9); g.closePath(); g.fill();\n' +
          '    g.strokeStyle = \'#67c4d1\'; g.lineWidth = 1.4; g.stroke();\n' +
          '    // Void cowl & glowing cyan eyes\n' +
          '    g.fillStyle = \'#121d21\'; g.beginPath(); g.arc(0, -12, 5.5, 0, Math.PI * 2); g.fill();\n' +
          '    g.fillStyle = \'#8ceeff\'; g.fillRect(-2.6, -13, 2, 2); g.fillRect(1.6, -13, 2, 2);\n' +
          '    // Crescent spectral scythe\n' +
          '    g.strokeStyle = \'#3d4f57\'; g.lineWidth = 2.4;\n' +
          '    g.beginPath(); g.moveTo(11, 16); g.lineTo(14, -22); g.stroke();\n' +
          '    g.strokeStyle = \'#80e0ed\'; g.lineWidth = 2.8;\n' +
          '    g.beginPath(); g.arc(13, -18, 9, -Math.PI * 0.85, Math.PI * 0.15); g.stroke();\n' +
          '    if (!opts.low) drawSmallGlint(g, 19, -22, 3.8, 0.55, \'#c9f8ff\');\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawAbyssalBehemoth(g, t, opts) {\n' +
          '    opts = opts || {};\n' +
          '    var stomp = Math.sin(t * 2.2) * 1.6;\n' +
          '    g.save();\n' +
          '    if (!opts.low) {\n' +
          '      g.strokeStyle = \'rgba(163, 67, 104, 0.45)\'; g.lineWidth = 2;\n' +
          '      g.beginPath(); g.ellipse(0, 17, 25, 9, 0, 0, Math.PI * 2); g.stroke();\n' +
          '    }\n' +
          '    // Massive obsidian-plate colossus body\n' +
          '    g.fillStyle = \'#2c2430\';\n' +
          '    g.beginPath(); g.moveTo(-22, 18); g.lineTo(-26, -8 + stomp); g.lineTo(-14, -25 + stomp); g.lineTo(14, -25 + stomp); g.lineTo(26, -8 + stomp); g.lineTo(21, 18); g.closePath(); g.fill();\n' +
          '    g.strokeStyle = \'#17121a\'; g.lineWidth = 2.2; g.stroke();\n' +
          '    // Molten crimson-violet core fissure\n' +
          '    g.strokeStyle = \'#d94e7a\'; g.lineWidth = 3;\n' +
          '    g.beginPath(); g.moveTo(0, -14 + stomp); g.lineTo(-6, -3 + stomp); g.lineTo(6, -1 + stomp); g.lineTo(0, 10 + stomp); g.stroke();\n' +
          '    // Sweeping obsidian bull horns & furnace eyes\n' +
          '    g.strokeStyle = \'#706478\'; g.lineWidth = 3;\n' +
          '    g.beginPath(); g.moveTo(-10, -23 + stomp); g.quadraticCurveTo(-22, -32 + stomp, -18, -38 + stomp); g.moveTo(10, -23 + stomp); g.quadraticCurveTo(22, -32 + stomp, 18, -38 + stomp); g.stroke();\n' +
          '    g.fillStyle = \'#ff789e\'; g.fillRect(-5, -20 + stomp, 3.5, 2.4); g.fillRect(2, -20 + stomp, 3.5, 2.4);\n' +
          '    if (!opts.low) drawSmallGlint(g, 0, -2 + stomp, 5, 0.55, \'#ffb3ca\');\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawDreadSeraph(g, t, opts) {\n' +
          '    opts = opts || {};\n' +
          '    var flap = Math.sin(t * 4.2) * 11;\n' +
          '    g.save();\n' +
          '    // Six dark-feathered fallen wings\n' +
          '    g.fillStyle = \'#33242b\';\n' +
          '    g.beginPath(); g.moveTo(-4, -6); g.lineTo(-34, -26 - flap); g.lineTo(-22, -2); g.closePath(); g.fill();\n' +
          '    g.beginPath(); g.moveTo(4, -6); g.lineTo(34, -26 - flap); g.lineTo(22, -2); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#572930\';\n' +
          '    g.beginPath(); g.moveTo(-4, 0); g.lineTo(-28, 8 + flap * 0.5); g.lineTo(-14, 12); g.closePath(); g.fill();\n' +
          '    g.beginPath(); g.moveTo(4, 0); g.lineTo(28, 8 + flap * 0.5); g.lineTo(14, 12); g.closePath(); g.fill();\n' +
          '    // Armoured crimson-and-iron archon body\n' +
          '    g.fillStyle = \'#472228\';\n' +
          '    g.beginPath(); g.moveTo(-12, 18); g.lineTo(-8, -14); g.lineTo(8, -14); g.lineTo(12, 18); g.closePath(); g.fill();\n' +
          '    g.fillStyle = \'#241d21\'; g.beginPath(); g.arc(0, -18, 6.5, 0, Math.PI * 2); g.fill();\n' +
          '    // Cracked crimson halo\n' +
          '    g.strokeStyle = \'#e05846\'; g.lineWidth = 2.2;\n' +
          '    g.beginPath(); g.ellipse(0, -29, 11, 3.6, 0, 0, Math.PI * 2); g.stroke();\n' +
          '    // Iron halberd\n' +
          '    g.strokeStyle = \'#70747d\'; g.lineWidth = 2.6;\n' +
          '    g.beginPath(); g.moveTo(14, 18); g.lineTo(16, -26); g.stroke();\n' +
          '    g.fillStyle = \'#c9493b\'; g.beginPath(); g.moveTo(16, -26); g.lineTo(25, -20); g.lineTo(16, -13); g.closePath(); g.fill();\n' +
          '    if (!opts.low) drawSmallGlint(g, 0, -29, 4.6, 0.55, \'#ffad9e\');\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  function drawEclipseOverlord(g, t, opts) {\n' +
          '    opts = opts || {};\n' +
          '    var bob = Math.sin(t * 2.8) * 3;\n' +
          '    g.save();\n' +
          '    // Burning black-sun eclipse corona behind head\n' +
          '    g.strokeStyle = \'#e89c3c\'; g.lineWidth = 2.8;\n' +
          '    g.beginPath(); g.arc(0, -14 + bob, 20, 0, Math.PI * 2); g.stroke();\n' +
          '    g.fillStyle = \'#120e17\'; g.beginPath(); g.arc(0, -14 + bob, 16, 0, Math.PI * 2); g.fill();\n' +
          '    // Floating obsidian royal vestments\n' +
          '    g.fillStyle = \'#1d1724\';\n' +
          '    g.beginPath(); g.moveTo(-20, 20); g.lineTo(-12, -16 + bob); g.lineTo(12, -16 + bob); g.lineTo(20, 20); g.closePath(); g.fill();\n' +
          '    g.strokeStyle = \'#d48a3b\'; g.lineWidth = 2;\n' +
          '    g.beginPath(); g.moveTo(0, -12 + bob); g.lineTo(0, 18); g.stroke();\n' +
          '    // Glowing solar eyes & orbiting monolith shards\n' +
          '    g.fillStyle = \'#ffcf75\'; g.fillRect(-4.5, -16 + bob, 3, 2.2); g.fillRect(1.5, -16 + bob, 3, 2.2);\n' +
          '    if (!opts.low) {\n' +
          '      for (var m = 0; m < 3; m++) {\n' +
          '        var ma = t * 1.9 + (m / 3) * Math.PI * 2;\n' +
          '        var mx = Math.cos(ma) * 26, my = -4 + bob + Math.sin(ma) * 9;\n' +
          '        g.fillStyle = \'#382e45\'; g.fillRect(mx - 3, my - 5, 6, 10);\n' +
          '        g.strokeStyle = \'#e89c3c\'; g.lineWidth = 1.1; g.strokeRect(mx - 3, my - 5, 6, 10);\n' +
          '      }\n' +
          '      drawSmallGlint(g, 0, -34 + bob, 5.2, 0.65, \'#ffe2a3\');\n' +
          '    }\n' +
          '    g.restore();\n' +
          '  }\n\n' +
          '  /* === ANCHOR: RENDERER_EXPORTS === */'
      }
    ]
  },
  {
    file: 'js/ui.js',
    marker: 'e.key === \'eclipse_overlord\'',
    edits: [
      {
        search: 'if (e.hp > 0 && (e.key === \'elder_dragon\' || e.key === \'warlock\' || e.key === \'void_sovereign\')) {',
        replace:
          'if (e.hp > 0 && (e.key === \'elder_dragon\' || e.key === \'warlock\' || e.key === \'void_sovereign\' ||\n' +
          '        e.key === \'abyssal_behemoth\' || e.key === \'dread_seraph\' || e.key === \'eclipse_overlord\')) {'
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
    console.log('\nDeadly Waves 17–32 patch is already applied (' + alreadyApplied + ' files).');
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
  console.log('\nDeadly Waves 17–32, 8 new enemies/bosses, boss charm immunity & hero cooldowns applied successfully.');
}

run();