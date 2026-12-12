import { getItemDefinition } from './items.js';
import { grantedActionDefinitions, grantedAttackDefinitions } from './actions.js';
import { featDescriptions } from './feats.js';
import { ancestryCatalog } from './ancestries.js';
import { spellCatalog } from './spells.js';
import { classCatalog, classSpeedBonus, proficiencyModifier, proficiencyRankAtLevel } from './classes.js';
import { skillCatalog, standardSkillKeys } from './skills.js';

const characterModules = import.meta.glob('./characters/*.js', { eager: true, import: 'default' });

const emptyFeats = {
  ancestry: [],
  heritageFeatures: [],
  ancestryFeatures: [],
  class: [],
  classFeatures: [],
  general: [],
  skill: [],
};

function addEntryDescriptions(value, descriptions) {
  if (Array.isArray(value)) return value.map(entry => addEntryDescriptions(entry, descriptions));
  if (!value || typeof value !== 'object') return value;
  const result = Object.fromEntries(Object.entries(value).map(([key, child]) => [key, addEntryDescriptions(child, descriptions)]));
  if (result.key && descriptions[result.key] && !result.description) result.description = descriptions[result.key];
  return result;
}

function addSpellDetails(value) {
  if (Array.isArray(value)) return value.map(addSpellDetails);
  if (!value || typeof value !== 'object') return value;
  const result = Object.fromEntries(Object.entries(value).map(([key, child]) => [key, addSpellDetails(child)]));
  const definition = spellCatalog[result.key];
  return definition ? { ...definition, ...result, description: result.description ?? definition.description } : result;
}

function normalizeGrantedEntries(entries = [], definitions = {}) {
  return entries.map(entry => {
    const instance = typeof entry === 'string' ? { key: entry } : entry;
    return { ...(definitions[instance.key] ?? {}), ...instance };
  });
}

function normalizeCharacter(character) {
  const ancestry = ancestryCatalog[character.ancestry];
  const heritage = ancestry?.heritages?.[character.heritage];
  const classProfile = classCatalog[character.class];
  const level = character.level ?? 1;
  const classFeatures = [
    ...(classProfile?.features ?? []),
  ].filter(feature => (feature.level ?? 1) <= level);
  const classOptionFeatures = (classProfile?.options?.[character.classFeatureOption]?.features ?? [])
    .filter(feature => (feature.level ?? 1) <= level);
  const attributeModifiers = Object.fromEntries((character.attributes ?? []).map(attribute => [attribute.key, attribute.mod]));
  const classDcAbility = classProfile?.classDcAbility === 'keyAttribute'
    ? character.keyAttribute ?? classProfile.keyAbility
    : classProfile?.classDcAbility ?? character.keyAttribute ?? 'str';
  const calculateCheck = (attribute, rank) => (attributeModifiers[attribute] ?? 0) + proficiencyModifier(level, rank);
  const calculateRankedStat = (attribute, progression) => {
    const proficiency = proficiencyRankAtLevel(progression, level);
    return { value: calculateCheck(attribute, proficiency), ability: attribute, proficiency };
  };
  const armorLabels = { unarmored: 'Sem Armadura', light: 'Leve', medium: 'Média', heavy: 'Pesada' };
  const armorProficiencies = Object.entries(armorLabels).map(([key, label]) => ({
    key,
    label,
    rank: proficiencyRankAtLevel(classProfile?.armor?.[key], level),
  }));
  const listedSkillKeys = [...standardSkillKeys, ...Object.keys(character.skills ?? {}).filter(key => !standardSkillKeys.includes(key))];
  const skills = listedSkillKeys
    .map(key => {
      const definition = skillCatalog[key];
      if (!definition) return null;
      const proficiency = character.skills?.[key] ?? 'untrained';
      return {
        ...definition,
        proficiency,
        mod: calculateCheck(definition.attr, proficiency),
      };
    })
    .filter(Boolean);
  const stats = {
    hp: { current: null, max: (ancestry?.hitPoints ?? 0) + ((classProfile?.hitPoints ?? 0) + (attributeModifiers.con ?? 0)) * level },
    fortitude: calculateRankedStat('con', classProfile?.saves?.fortitude),
    reflex: calculateRankedStat('dex', classProfile?.saves?.reflex),
    will: calculateRankedStat('wis', classProfile?.saves?.will),
    perception: calculateRankedStat('wis', classProfile?.perception),
    classDc: { ...calculateRankedStat(classDcAbility, classProfile?.classDc), value: 10 + calculateCheck(classDcAbility, proficiencyRankAtLevel(classProfile?.classDc, level)), ability: classDcAbility },
    speed: {
      value: (ancestry?.speed ?? 0) + classSpeedBonus(classProfile, level),
      rageBonus: level >= (classProfile?.rageSpeedBonus?.level ?? Infinity) ? classProfile?.rageSpeedBonus?.value ?? 0 : 0,
      unit: 'm',
    },
  };
  return {
    ...character,
    level,
    classOptionLabel: classProfile?.optionLabel,
    details: character.details ?? {},
    attributes: character.attributes ?? [],
    skills,
    stats,
    languages: character.languages ?? [],
    equippedItems: character.equippedItems ?? {},
    feats: addEntryDescriptions({
      ...emptyFeats,
      ...character.feats,
      classFeatures,
      classOptionFeatures,
      ancestryFeatures: ancestry?.features ?? [],
      heritageFeatures: heritage?.features ?? [],
    }, featDescriptions),
    spells: character.spells ? addSpellDetails(character.spells) : undefined,
    grantedAttacks: normalizeGrantedEntries(character.grantedAttacks, grantedAttackDefinitions),
    grantedActions: normalizeGrantedEntries(character.grantedActions, grantedActionDefinitions),
    proficiencies: {
      ...character.proficiencies,
      armor: armorProficiencies,
      weapons: character.proficiencies?.weapons ?? [],
    },
    inventory: {
      bulk: { maximum: 0, unit: 'Volumes' },
      wealth: [],
      ...character.inventory,
      worn: (character.inventory?.worn ?? []).map(getItemDefinition),
      stowed: (character.inventory?.stowed ?? []).map(getItemDefinition),
    },
  };
}

export const characters = Object.fromEntries(
  Object.values(characterModules)
    .filter(character => character?.id)
    .map(normalizeCharacter)
    .sort((left, right) => (left.order ?? Number.MAX_SAFE_INTEGER) - (right.order ?? Number.MAX_SAFE_INTEGER))
    .map(character => [character.id, character]),
);
