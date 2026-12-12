export const proficiencyBonusByRank = {
  untrained: 0,
  trained: 2,
  expert: 4,
  master: 6,
  legendary: 8,
};

export const classCatalog = {
  Barbarian: {
    hitPoints: 12,
    keyAbility: 'str',
    classDcAbility: 'str',
    optionLabel: 'Instinto',
    features: [
      { key: 'rage', name: 'Fúria', traits: ['barbarian'], level: 1, sourceName: 'Rage' },
      { key: 'quick-tempered', name: 'Temperamento Explosivo', traits: ['barbarian'], level: 1, sourceName: 'Quick-Tempered', actionType: 'free' },
    ],
    options: {
      giant: {
        features: [{ key: 'giant-instinct', name: 'Gigante', traits: ['barbarian'], level: 1, sourceName: 'Giant Instinct' }],
      },
    },
    saves: {
      fortitude: [{ level: 1, rank: 'expert' }, { level: 7, rank: 'master' }, { level: 13, rank: 'legendary' }],
      reflex: [{ level: 1, rank: 'trained' }, { level: 9, rank: 'expert' }],
      will: [{ level: 1, rank: 'expert' }, { level: 15, rank: 'master' }],
    },
    perception: [{ level: 1, rank: 'expert' }, { level: 17, rank: 'master' }],
    classDc: [{ level: 1, rank: 'trained' }, { level: 11, rank: 'expert' }, { level: 19, rank: 'master' }],
    armor: {
      unarmored: [{ level: 1, rank: 'trained' }, { level: 13, rank: 'expert' }, { level: 19, rank: 'master' }],
      light: [{ level: 1, rank: 'trained' }, { level: 13, rank: 'expert' }, { level: 19, rank: 'master' }],
      medium: [{ level: 1, rank: 'trained' }, { level: 13, rank: 'expert' }, { level: 19, rank: 'master' }],
      heavy: [{ level: 1, rank: 'untrained' }],
    },
    speedBonuses: [{ level: 3, value: 1.5 }],
    rageSpeedBonus: { level: 3, value: 1.5 },
  },
  Bard: {
    hitPoints: 8,
    keyAbility: 'cha',
    classDcAbility: 'cha',
    optionLabel: 'Musa',
    features: [
      { key: 'bard-spellcasting', name: 'Conjuração de Bardo', isSpellcastingAbility: true, traits: ['bard'], level: 1, sourceName: 'Bard Spellcasting' },
      { key: 'composition-spells', name: 'Feitiços de Composição', traits: ['bard', 'composition', 'focus'], level: 1, sourceName: 'Composition Spells' },
    ],
    options: {
      maestro: {
        features: [{ key: 'maestro-muse', name: 'Maestro', traits: ['bard'], level: 1, sourceName: 'Muse (Maestro)' }],
      },
    },
    saves: {
      fortitude: [{ level: 1, rank: 'trained' }, { level: 9, rank: 'expert' }],
      reflex: [{ level: 1, rank: 'trained' }, { level: 3, rank: 'expert' }],
      will: [{ level: 1, rank: 'expert' }, { level: 9, rank: 'master' }],
    },
    perception: [{ level: 1, rank: 'expert' }, { level: 11, rank: 'master' }],
    classDc: [{ level: 1, rank: 'trained' }],
    armor: {
      unarmored: [{ level: 1, rank: 'trained' }, { level: 13, rank: 'expert' }],
      light: [{ level: 1, rank: 'trained' }, { level: 13, rank: 'expert' }],
      medium: [{ level: 1, rank: 'untrained' }],
      heavy: [{ level: 1, rank: 'untrained' }],
    },
  },
  Monk: {
    hitPoints: 10,
    keyAbility: 'str',
    classDcAbility: 'keyAttribute',
    features: [
      { key: 'flurry-of-blows', name: 'Rajada de Golpes', traits: ['monk', 'flourish'], level: 1, sourceName: 'Flurry of Blows', actionType: 'one' },
      { key: 'powerful-fist', name: 'Punho Poderoso', traits: ['monk'], level: 1, sourceName: 'Powerful Fist' },
    ],
    saves: {
      fortitude: [{ level: 1, rank: 'expert' }],
      reflex: [{ level: 1, rank: 'expert' }],
      will: [{ level: 1, rank: 'expert' }],
    },
    perception: [{ level: 1, rank: 'trained' }, { level: 5, rank: 'expert' }],
    classDc: [{ level: 1, rank: 'trained' }, { level: 9, rank: 'expert' }, { level: 17, rank: 'master' }],
    armor: {
      unarmored: [{ level: 1, rank: 'expert' }, { level: 13, rank: 'master' }, { level: 17, rank: 'legendary' }],
      light: [{ level: 1, rank: 'untrained' }],
      medium: [{ level: 1, rank: 'untrained' }],
      heavy: [{ level: 1, rank: 'untrained' }],
    },
    speedBonuses: [
      { level: 3, value: 3 },
      { level: 7, value: 4.5 },
      { level: 11, value: 6 },
      { level: 15, value: 7.5 },
      { level: 19, value: 9 },
    ],
  },
  Sorcerer: {
    hitPoints: 6,
    keyAbility: 'cha',
    classDcAbility: 'cha',
    optionLabel: 'Linhagem',
    features: [
      { key: 'blood-magic', name: 'Magia de Sangue', traits: ['sorcerer'], level: 1, sourceName: 'Blood Magic' },
      { key: 'sorcerer-spellcasting', name: 'Conjuração de Feiticeiro', isSpellcastingAbility: true, traits: ['sorcerer'], level: 1, sourceName: 'Sorcerer Spellcasting' },
      { key: 'sorcerous-potency', name: 'Potência Feiticeira', traits: ['sorcerer'], level: 1, sourceName: 'Sorcerous Potency' },
    ],
    options: {
      imperial: {
        features: [{ key: 'imperial-bloodline', name: 'Imperial', traits: ['sorcerer'], level: 1, sourceName: 'Imperial Bloodline' }],
      },
    },
    saves: {
      fortitude: [{ level: 1, rank: 'trained' }, { level: 5, rank: 'expert' }],
      reflex: [{ level: 1, rank: 'trained' }, { level: 9, rank: 'expert' }],
      will: [{ level: 1, rank: 'expert' }, { level: 17, rank: 'master' }],
    },
    perception: [{ level: 1, rank: 'trained' }, { level: 11, rank: 'expert' }],
    classDc: [{ level: 1, rank: 'trained' }],
    armor: {
      unarmored: [{ level: 1, rank: 'trained' }, { level: 13, rank: 'expert' }],
      light: [{ level: 1, rank: 'untrained' }],
      medium: [{ level: 1, rank: 'untrained' }],
      heavy: [{ level: 1, rank: 'untrained' }],
    },
  },
};

export function proficiencyRankAtLevel(progression = [], level = 1) {
  return progression
    .filter(entry => entry.level <= level)
    .at(-1)?.rank ?? 'untrained';
}

export function proficiencyModifier(level, rank) {
  return rank === 'untrained' ? 0 : level + (proficiencyBonusByRank[rank] ?? 0);
}

export function classSpeedBonus(classProfile, level = 1) {
  return classProfile?.speedBonuses
    ?.filter(entry => entry.level <= level)
    .at(-1)?.value ?? 0;
}
