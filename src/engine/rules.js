import { conditions } from '../data/conditions.js';

// Pathfinder bonuses/penalties of one type do not stack with other bonuses/penalties of that type.
function combine(modifiers) {
  const grouped = {};
  for (const modifier of modifiers) (grouped[modifier.type] ??= []).push(modifier);
  let total = 0;
  for (const [type, group] of Object.entries(grouped)) {
    if (type === 'untyped') total += group.reduce((sum, item) => sum + item.value, 0);
    else {
      const bonuses = group.filter(item => item.value > 0);
      const penalties = group.filter(item => item.value < 0);
      if (bonuses.length) total += Math.max(...bonuses.map(item => item.value));
      if (penalties.length) total += Math.min(...penalties.map(item => item.value));
    }
  }
  return total;
}
const targets = (target, key) => target === key || target === 'checks' && (key.startsWith('skill:') || ['attack','fortitude','reflex','will','perception','classDc'].includes(key)) || target === 'saves' && ['fortitude','reflex','will'].includes(key);

export function calculateCharacter(character, session) {
  const effects = [];
  for (const ability of character.abilities) if (session.activeAbilities.includes(ability.id)) effects.push(...(ability.effects ?? []));
  for (const [id, value] of Object.entries(session.conditions)) {
    const condition = conditions.find(item => item.id === id);
    if (condition) for (const effect of condition.effects ?? []) effects.push({ ...effect, value: effect.perLevel ? effect.perLevel * character.level * (value || 1) : (effect.multiplier ?? effect.value ?? 1) * (value || 1) });
  }
  const get = key => {
    const applied = effects.filter(effect => targets(effect.target, key));
    const modifiers = applied.map(effect => ({ ...effect, value: effect.value }));
    return { value: null, change: combine(modifiers), modifiers: applied };
  };
  const stats = Object.fromEntries(Object.entries(character.stats).filter(([key]) => key !== 'hp').map(([key, stat]) => {
    const result = get(key);
    const abilityAdjustment = stat.ability ? get(`attr:${stat.ability}`).change : 0;
    const abilityModifiers = stat.ability ? effects.filter(effect => effect.target === `attr:${stat.ability}`) : [];
    return [key, { ...stat, value: stat.value + result.change + abilityAdjustment, base: stat.value, modifiers: [...result.modifiers, ...abilityModifiers] }];
  }));
  const attributes = Object.fromEntries(character.attributes.map(attr => { const result = get(`attr:${attr.key}`); return [attr.key, { ...attr, effectiveMod: attr.mod + result.change, modifiers: result.modifiers }]; }));
  const skills = character.skills.map(skill => {
    const penalties = effects.filter(effect => targets(effect.target, `skill:${skill.key}`) || effect.target === `attr:${skill.attr}`).map(effect => ({ ...effect, value: effect.value }));
    return { ...skill, base: skill.mod, value: skill.mod + combine(penalties), modifiers: penalties };
  });
  const attackEffects = effects.filter(effect => effect.target === 'attack' || effect.target === 'checks');
  const damageEffects = effects.filter(effect => effect.target === 'damage');
  const meleeDamageEffects = effects.filter(effect => effect.target === 'meleeDamage');
  const attackChange = combine(attackEffects.map(effect => ({ ...effect, value: effect.value })));
  const attacks = character.attacks.map(attack => ({ ...attack, modifier: attack.bonus + attackChange + (attack.attribute ? attributes[attack.attribute].effectiveMod - character.attributes.find(attr => attr.key === attack.attribute).mod : 0) }));
  return { stats, attributes, skills, attacks, hpMax: character.stats.hp.max + combine(effects.filter(effect => effect.target === 'hpMax').map(effect => ({ ...effect, value: effect.value }))), attackChange, damageChange: combine(damageEffects.map(effect => ({ ...effect, value: effect.value }))), meleeDamageChange: combine(meleeDamageEffects.map(effect => ({ ...effect, value: effect.value }))), effects };
}
