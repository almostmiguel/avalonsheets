import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { characters } from '../data/characters.js';
import { actionCategories } from '../data/actions.js';
import { pf2eTraits } from '../data/traits.js';
import { conditions } from '../data/conditions.js';
import { getItemDefinition } from '../data/items.js';

const CharacterContext = React.createContext(null);
const useCharacter = () => React.useContext(CharacterContext);
const proficiencyTierLabels = ['Treinado', 'Especialista', 'Mestre', 'Lendário'];
const languageTraits = {
  Vudrani: { label: 'Vudrani', description: 'Língua falada em Vudra, terra natal de Sajan.' },
  Comum: { label: 'Comum', description: 'Também chamado Taldano, é amplamente usado como língua comum na região do Mar Interior.' },
  Hallit: { label: 'Hallit', description: 'Língua dos Kellids, falada sobretudo nas terras setentrionais de Avistan, incluindo o Reino dos Senhores dos Mamutes.' },
  Dracônico: { label: 'Dracônico', description: 'Língua associada a dragões e a diversas tradições mágicas.' },
  Varisiano: { label: 'Varisiano', description: 'Língua tradicional do povo varisiano e falada na Varísia.' },
  Halfling: { label: 'Halfling', description: 'Língua comum entre halflings, falada por membros desta ancestralidade em diferentes regiões do Mar Interior.' },
  Diabólico: { label: 'Diabólico', description: 'Língua falada pelos diabos. É incomum entre os povos mortais do Mar Interior e está associada a habitantes dos planos infernais.' },
};
const skillAttributes = {
  str: { short: 'For', name: 'Força' },
  dex: { short: 'Des', name: 'Destreza' },
  con: { short: 'Con', name: 'Constituição' },
  int: { short: 'Int', name: 'Inteligência' },
  wis: { short: 'Sab', name: 'Sabedoria' },
  cha: { short: 'Car', name: 'Carisma' },
};

function FrameCorners() {
  return <div className="frame-corners" aria-hidden="true">{Array.from({ length: 4 }, (_, index) => <span key={index} />)}</div>;
}

function TraitChip({ trait, index, value }) {
  const [tooltip, setTooltip] = useState(false);
  const tooltipId = useId();
  const chipRef = useRef(null);
  const tooltipRef = useRef(null);
  const showTooltip = () => setTooltip(true);

  useLayoutEffect(() => {
    if (!tooltip) return undefined;
    const positionTooltip = () => {
      const element = tooltipRef.current;
      const anchor = chipRef.current?.getBoundingClientRect();
      if (!element || !anchor) return;
      const bounds = element.getBoundingClientRect();
      const margin = 12;
      const gap = 8;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const left = Math.max(margin, Math.min(width - bounds.width - margin, anchor.left + anchor.width / 2 - bounds.width / 2));
      const canPlaceAbove = anchor.top - gap - bounds.height >= margin;
      const canPlaceBelow = anchor.bottom + gap + bounds.height <= height - margin;
      const placeAbove = canPlaceAbove || !canPlaceBelow;
      const proposedTop = placeAbove ? anchor.top - bounds.height - gap : anchor.bottom + gap;
      const top = Math.max(margin, Math.min(height - bounds.height - margin, proposedTop));
      element.style.left = `${left}px`;
      element.style.top = `${top}px`;
      element.style.visibility = 'visible';
    };

    positionTooltip();
    window.addEventListener('resize', positionTooltip);
    window.addEventListener('scroll', positionTooltip, true);
    return () => {
      window.removeEventListener('resize', positionTooltip);
      window.removeEventListener('scroll', positionTooltip, true);
    };
  }, [tooltip]);

  return <>
    <span
      className="trait-chip"
      ref={chipRef}
      style={{ animationDelay: `${index * 24}ms` }}
      tabIndex={0}
      aria-label={`${trait.label}${value ? ` ${value}` : ''}: ${trait.description}`}
      aria-describedby={tooltip ? tooltipId : undefined}
      onMouseEnter={showTooltip}
      onMouseLeave={() => setTooltip(null)}
      onFocus={showTooltip}
      onBlur={() => setTooltip(null)}
    >{trait.label}{value && <> {value}</>}</span>
    {tooltip && createPortal(<span
      id={tooltipId}
      ref={tooltipRef}
      className="trait-tooltip"
      role="tooltip"
      style={{ visibility: 'hidden' }}
    >{trait.description}</span>, document.body)}
  </>;
}

function TraitList({ traits = [], values = {} }) {
  if (!traits.length) return null;
  const rarityOrder = { common: 0, uncommon: 1, rare: 2, unique: 3 };
  const sortedTraits = [...traits].sort((a, b) => {
    const rarityDifference = (rarityOrder[a] ?? 4) - (rarityOrder[b] ?? 4);
    if (rarityDifference) return rarityDifference;
    return (pf2eTraits[a]?.label ?? a).localeCompare(pf2eTraits[b]?.label ?? b, 'pt-PT', { sensitivity: 'base' });
  });
  return <div className="trait-list" aria-label="Traços">
    {sortedTraits.map((key, index) => {
      const trait = pf2eTraits[key];
      if (!trait) return null;
      return <TraitChip trait={trait} index={index} value={values[key]} key={key} />;
    })}
  </div>;
}

const entryRuleLabels = ['Requisitos', 'Requisito', 'Gatilho', 'Frequência', 'Pré-requisitos', 'Pré-requisito', 'Acesso', 'Custo'];

function renderInlineMarkup(text) {
  return String(text).split(/(\*\*.+?\*\*)/g).map((part, index) => {
    const boldMatch = part.match(/^\*\*(.+)\*\*$/s);
    return boldMatch ? <strong key={index}>{boldMatch[1]}</strong> : part;
  });
}

function EntryDescription({ description }) {
  if (!description) return null;

  let remainder = description.trim();
  const ruleRows = [];
  const rulePattern = new RegExp(`^(${entryRuleLabels.join('|')}):\\s*([^\\.]+)\\.\\s*`);
  let ruleMatch = rulePattern.exec(remainder);
  while (ruleMatch) {
    ruleRows.push({ label: ruleMatch[1], value: ruleMatch[2] });
    remainder = remainder.slice(ruleMatch[0].length).trimStart();
    ruleMatch = rulePattern.exec(remainder);
  }

  let statBlock = [];
  const firstSentenceEnd = remainder.indexOf('. ');
  if (firstSentenceEnd >= 0) {
    const firstSentence = remainder.slice(0, firstSentenceEnd + 1);
    const fields = firstSentence.slice(0, -1).split(';').map(field => field.trim()).filter(Boolean);
    const statStarts = /^(Alcance|Cone|Linha|Emanação|Área|Alvo|1 criatura|uma criatura|defesa|componente|dura|o efeito dura|sustentado|toque|pessoal)\b/i;
    const firstNonStatField = fields.findIndex(field => !statStarts.test(field));
    const metadataFields = firstNonStatField === -1 ? fields : fields.slice(0, firstNonStatField);
    if (metadataFields.length > 0) {
      statBlock = metadataFields.map(field => {
        const labeled = field.match(/^(Alcance|Área|Alvo|defesa|componente|dura)\s*:?[\s]+(.+)$/i);
        if (labeled) {
          const labelMap = { alcance: 'Alcance', área: 'Área', alvo: 'Alvo', defesa: 'Defesa', componente: 'Componente', dura: 'Duração' };
          return { label: labelMap[labeled[1].toLocaleLowerCase('pt-PT')] ?? labeled[1], value: labeled[2].replace(/^de\s+/i, '') };
        }
        if (/^(?:1|uma) criatura/i.test(field)) return { label: 'Alvo', value: field };
        if (/^defesa/i.test(field)) return { label: 'Defesa', value: field.replace(/^defesa\s*(?:de)?\s*/i, '') };
        if (/^(?:o efeito )?dura/i.test(field)) return { label: 'Duração', value: field.replace(/^(?:o efeito )?dura\s*/i, '') };
        if (/^sustentado/i.test(field)) return { label: 'Duração', value: field };
        if (/^(Cone|Linha|Emanação|toque|pessoal)/i.test(field)) return { label: 'Área', value: field };
        return { label: '', value: field };
      });
      remainder = metadataFields.length === fields.length
        ? remainder.slice(firstSentenceEnd + 2).trimStart()
        : `${fields.slice(metadataFields.length).join('; ')}${remainder.slice(firstSentenceEnd + 1)}`.trimStart();
    }
  }

  const paragraphs = remainder.split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean);
  return <div className="entry-popup-description">
    {ruleRows.length > 0 && <div className="entry-popup-ruleline">{ruleRows.map((row, index) => <span key={`${row.label}-${index}`}><strong>{row.label}</strong> {renderInlineMarkup(row.value)}.</span>)}</div>}
    {ruleRows.length > 0 && <hr className="entry-popup-divider" />}
    {statBlock.length > 0 && <div className="entry-popup-statblock">{statBlock.map((row, index) => <span key={`${row.label}-${index}`}>{row.label && <strong>{row.label} </strong>}{renderInlineMarkup(row.value)}</span>)}</div>}
    <div className="entry-popup-prose">{paragraphs.map((paragraph, index) => {
      const lines = paragraph.split('\n').map(line => line.trim()).filter(Boolean);
      const bulletStart = lines.findIndex(line => /^[-•]\s+/.test(line));
      const hasBulletBlock = bulletStart >= 0 && lines.slice(bulletStart).every(line => /^[-•]\s+/.test(line));
      if (hasBulletBlock) return <React.Fragment key={index}>
        {bulletStart > 0 && <p>{renderInlineMarkup(lines.slice(0, bulletStart).join(' '))}</p>}
        <ul>{lines.slice(bulletStart).map((line, lineIndex) => <li key={lineIndex}>{renderInlineMarkup(line.replace(/^[-•]\s+/, ''))}</li>)}</ul>
      </React.Fragment>;
      return <p key={index}>{paragraph.split('\n').map((line, lineIndex) => <React.Fragment key={lineIndex}>{lineIndex > 0 && <br />}{renderInlineMarkup(line.replace(/^[-•]\s+/, ''))}</React.Fragment>)}</p>;
    })}</div>
  </div>;
}

function SpellOutcomeDetails({ entry }) {
  const outcomes = [
    ['criticalSuccess', 'Sucesso Crítico'],
    ['success', 'Sucesso'],
    ['failure', 'Falha'],
    ['criticalFailure', 'Falha Crítica'],
  ].filter(([key]) => entry.degreeOfSuccess?.[key]);
  const heightened = entry.heightened ?? [];
  if (!outcomes.length && !heightened.length) return null;

  return <div className="entry-popup-spell-rules">
    {outcomes.map(([key, label]) => <p key={key}><strong>{label}</strong> {renderInlineMarkup(entry.degreeOfSuccess[key])}</p>)}
    {heightened.length > 0 && <>
      <hr className="entry-popup-divider" />
      {heightened.map((entry, index) => <p key={`${entry.level}-${index}`}><strong>Elevado ({entry.level})</strong> {renderInlineMarkup(entry.description)}</p>)}
    </>}
  </div>;
}

function EntryMetadata({ metadata = [] }) {
  if (!metadata?.length) return null;
  return <div className="entry-popup-metadata">{metadata.map((row, index) => row.inline
    ? <div className="entry-popup-metadata-inline" key={index}>{row.inline.map((item, itemIndex) => <React.Fragment key={item.label}>
      {itemIndex > 0 && <i aria-hidden="true">•</i>}
      <span><strong>{item.label}</strong>{item.value && <> {item.value}</>}</span>
    </React.Fragment>)}</div>
    : <div className="entry-popup-metadata-row" key={index}><strong>{row.label}</strong>{row.value && <> {row.value}</>}</div>)}</div>;
}

function EntryPopup({ entry, kind = 'Entrada', level, actionType, traits, metadata = [], trigger, triggerClassName = 'entry-popup-trigger', body, footer }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const popupRef = useRef(null);
  const popupId = useId();
  const titleId = useId();
  const twoHandDie = entry.weaponStats?.twoHandDie?.match(/d(\d+)/)?.[1]
    ?? entry.weaponAttack?.twoHandDamage?.match(/\d+d(\d+)/)?.[1]
    ?? entry.weaponStats?.twoHandDamage?.match(/\d+d(\d+)/)?.[1];
  const traitValues = twoHandDie ? { twoHand: `d${twoHandDie}` } : {};
  const hasItemProperties = metadata.length > 0 || Boolean(entry.weaponAttack || entry.weaponStats && (
    entry.weaponStats.damage || entry.weaponStats.range || entry.weaponStats.category || entry.weaponStats.group ||
    entry.weaponStats.price || entry.weaponStats.bulk || entry.weaponStats.hands
  ));

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusFrame = requestAnimationFrame(() => popupRef.current?.focus());
    const handleDialogKeys = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [...(popupRef.current?.querySelectorAll('button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])') ?? [])];
      if (!focusable.length) {
        event.preventDefault();
        popupRef.current?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (document.activeElement === popupRef.current) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleDialogKeys);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleDialogKeys);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return <>
    <button ref={triggerRef} type="button" className={triggerClassName} aria-haspopup="dialog" aria-expanded={isOpen} aria-controls={isOpen ? popupId : undefined} onClick={() => setIsOpen(true)}>{trigger}</button>
    {isOpen && createPortal(<div className="entry-popup-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
      <section ref={popupRef} id={popupId} className="entry-popup" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <header className="entry-popup-header">
          <div className="entry-popup-title-row">
            <h2 id={titleId}>{entry.name}{actionType && <span className="entry-popup-title-action"><ActionIcon type={actionType} /></span>}</h2>
            {kind && <div className="entry-popup-kind">{kind}{level !== undefined && level !== null && <span> {level}</span>}</div>}
          </div>
        </header>
        <div className="entry-popup-content">
          {traits?.length > 0 && <TraitList traits={traits} values={traitValues} />}
          {(entry.weaponStats || entry.weaponAttack) && <div className="entry-popup-weapon">
            {entry.weaponAttack
              ? <WeaponAttackDetails attack={entry.weaponAttack} combat={entry.weaponCombat} />
              : entry.weaponStats?.damage && <div className="entry-popup-weapon-combat"><div><strong>Dano</strong><span>{entry.weaponStats.damage}</span></div></div>}
            {entry.weaponStats?.range && <div className="entry-popup-weapon-combat">
              <div><strong>Alcance</strong><span>{entry.weaponStats.range}</span></div>
              <div><strong>Recarregar</strong><span>{entry.weaponStats.reload ? `${entry.weaponStats.reload} ${entry.weaponStats.reload === 1 ? 'ação' : 'ações'}` : '—'}</span></div>
            </div>}
            {(entry.weaponStats?.category || entry.weaponStats?.group) && <div className="entry-popup-item-classification">
              {entry.weaponStats.category && <div><strong>Categoria</strong><span>{entry.weaponStats.category}</span></div>}
              {entry.weaponStats.group && <div><strong>Grupo</strong><span>{entry.weaponStats.group}</span></div>}
            </div>}
          </div>}
          <EntryMetadata metadata={metadata} />
          {body}
          {hasItemProperties && entry.description && <hr className="entry-popup-weapon-divider" />}
          {entry.description && <EntryDescription description={entry.description} />}
          <SpellOutcomeDetails entry={entry} />
          {footer}
        </div>
      </section>
    </div>, document.body)}
  </>;
}

function useAnimatedDisclosure(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const contentRef = useRef(null);
  useLayoutEffect(() => {
    if (!isOpen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const content = contentRef.current;
    if (!content) return;
    content.animate(
      [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 240, easing: 'ease-out', fill: 'both' },
    );
    content.querySelectorAll('.trait-chip').forEach((chip, index) => {
      chip.animate(
        [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 220, delay: 45 + index * 35, easing: 'ease-out', fill: 'both' },
      );
    });
  }, [isOpen]);
  const toggle = event => {
    event.preventDefault();
    setIsOpen(open => !open);
  };
  return { isOpen, contentRef, toggle };
}

function featPopupProps(feat, popupKind) {
  return { entry: feat, kind: popupKind, level: feat.level, actionType: feat.actionType, traits: feat.traits };
}

function FeatCard({ feat, kind = 'Talento' }) {
  const popupKind = kind.startsWith('Habilidade') ? 'Habilidade' : 'Talento';
  return <div className="feat-card" key={feat.key}>
    <EntryPopup {...featPopupProps(feat, popupKind)} triggerClassName="entry-popup-trigger feat-card-trigger" trigger={<>
      <span className="feat-expand-mark" aria-hidden="true">+</span>
      <span className="feat-heading-text">
        <strong>{feat.name}</strong>
        {feat.actionType && <span className="feat-actions"><ActionIcon type={feat.actionType} /></span>}
        <small>Nível {feat.level}</small>
      </span>
    </>} />
  </div>;
}

function FeatsView() {
  const character = useCharacter();
  const sortByPortugueseName = feats => [...feats].sort((left, right) => left.name.localeCompare(right.name, 'pt-PT'));
  const sections = [
    { key: 'class', title: 'Talentos de classe', feats: sortByPortugueseName(character.feats.class) },
    { key: 'ancestry', title: 'Talentos de ancestralidade', feats: sortByPortugueseName(character.feats.ancestry) },
    { key: 'general', title: 'Talentos gerais', feats: sortByPortugueseName(character.feats.general) },
    { key: 'skill', title: 'Talentos de perícia', feats: sortByPortugueseName(character.feats.skill) },
  ];
  const heritageFeatures = sortByPortugueseName(character.feats.heritageFeatures ?? []);
  const ancestryFeatures = sortByPortugueseName(character.feats.ancestryFeatures ?? []);

  return <section className="feats-view tab-view-enter" aria-label={`Talentos de ${character.name}`}>
    <h2 className="section-title">Talentos</h2>
    <div className="feats-grid">
      {sections.map(section => <section className="feat-category" key={section.key} aria-label={section.title}>
        <h3>{section.title}</h3>
        <div className="feat-list">
          {section.feats.map(feat => <FeatCard feat={feat} kind={section.title} key={feat.key} />)}
          {section.key === 'ancestry' && heritageFeatures.length > 0 && <>
            <h4 className="feat-subheading">Habilidades de herança</h4>
            {heritageFeatures.map(ability => <FeatCard feat={ability} kind="Habilidade de herança" key={ability.key} />)}
          </>}
          {section.key === 'ancestry' && ancestryFeatures.length > 0 && <>
            <h4 className="feat-subheading">Habilidades de ancestralidade</h4>
            {ancestryFeatures.map(ability => <FeatCard feat={ability} kind="Habilidade de ancestralidade" key={ability.key} />)}
          </>}
          {section.key === 'class' && character.feats.classFeatures.length > 0 && <>
            <h4 className="feat-subheading">Habilidades de classe</h4>
            {sortByPortugueseName(character.feats.classFeatures).map(ability => <FeatCard feat={ability} kind="Habilidade de classe" key={ability.key} />)}
          </>}
          {section.key === 'class' && character.feats.classOptionFeatures?.length > 0 && <>
            <h4 className="feat-subheading">{character.classOptionLabel}</h4>
            {sortByPortugueseName(character.feats.classOptionFeatures).map(option => <FeatCard feat={option} kind={character.classOptionLabel} key={option.key} />)}
          </>}
        </div>
      </section>)}
    </div>
  </section>;
}

function ResourcePips({ current, max, label, onChange }) {
  return <span className="resource-pips" role="group" aria-label={`${label}: ${current} de ${max} disponíveis`}>
    {Array.from({ length: max }, (_, index) => {
      const available = index < current;
      const nextValue = available ? index : index + 1;
      return <button type="button" className={`resource-pip${available ? ' available' : ''}`} key={index} aria-label={`${label} ${index + 1}: ${available ? 'disponível' : 'gasto'}`} aria-pressed={available} title={`${label} ${index + 1} · ${available ? 'disponível' : 'gasto'}`} onClick={() => onChange(nextValue)} />;
    })}
  </span>;
}

function spellPopupProps(spell, level, kind = 'Feitiço') {
  const metadata = [];
  const addRow = (key, label) => {
    if (spell[key]) metadata.push({ label, value: spell[key] });
  };
  const addInline = fields => {
    const inline = fields
      .filter(([key]) => spell[key])
      .map(([key, label]) => ({ label, value: spell[key] }));
    if (inline.length) metadata.push({ inline });
  };

  addRow('requirements', 'Requisitos');
  addRow('trigger', 'Gatilho');
  addRow('cost', 'Custo');
  addInline([['range', 'Alcance'], ['area', 'Área']]);
  addInline([['targets', 'Alvos'], ['defense', 'Defesa']]);
  addInline([['duration', 'Duração'], ['components', 'Componentes']]);

  return {
    entry: spell,
    kind,
    level: level ?? spell.rank,
    actionType: spell.actionType,
    traits: spell.traits,
    metadata,
  };
}

function SpellsView({ focusPoints, setFocusPoints, spellSlots, setSpellSlots }) {
  const character = useCharacter();
  const spellcasting = character.spells ?? {};
  const focusMax = spellcasting.focusPool?.max ?? 0;
  const focusSpells = spellcasting.focusSpells ?? [];
  const cantrips = spellcasting.cantrips ?? [];
  const spellRanks = spellcasting.spellSlots ?? [];

  return <section className="spells-view tab-view-enter" aria-label={`Feitiços de ${character.name}`}>
    <h2 className="section-title">Feitiços</h2>
    <div className="spells-scroll">
      {(spellcasting.tradition || Number.isFinite(spellcasting.spellAttack) || Number.isFinite(spellcasting.spellDc)) && <section className="spellcasting-summary" aria-label="Estatísticas de conjuração">
        {spellcasting.tradition && <span><small>Tradição</small><strong>{spellcasting.tradition}</strong></span>}
        {Number.isFinite(spellcasting.spellAttack) && <span><small>Ataque mágico</small><strong>+{spellcasting.spellAttack}</strong></span>}
        {Number.isFinite(spellcasting.spellDc) && <span><small>CD de feitiço</small><strong>{spellcasting.spellDc}</strong></span>}
      </section>}
      {cantrips.length > 0 && <section className="action-feature-group spell-feature-group" aria-label="Truques">
        <h3><span>Truques</span><small>ilimitados</small></h3>
        {cantrips.map(spell => <ActionCard key={spell.key} action={spell} popup={spellPopupProps(spell, 1, 'Truque')} />)}
      </section>}
      {spellRanks.map(({ rank, spells: rankSpells }) => <section className="action-feature-group spell-feature-group" aria-label={`Feitiços de ${rank}.º círculo`} key={rank}>
        <h3><span>Feitiços de {rank}.º círculo</span><ResourcePips current={spellSlots?.[rank] ?? 0} max={spellcasting.spellSlots.find(entry => entry.rank === rank)?.max ?? 0} label={`Espaços de ${rank}.º círculo`} onChange={value => setSpellSlots(current => ({ ...current, [rank]: value }))} /></h3>
        {rankSpells.map(spell => <ActionCard key={spell.key} action={spell} popup={spellPopupProps(spell, rank)} />)}
      </section>)}
      {(focusMax > 0 || focusSpells.length > 0) && <section className="action-feature-group spell-feature-group focus-spell-group" aria-label="Pontos e feitiços de foco">
        <h3 className="focus-pool-title"><span>Feitiços de foco</span>{focusMax > 0 && <ResourcePips current={focusPoints} max={focusMax} label="Pontos de foco" onChange={setFocusPoints} />}</h3>
        {focusSpells.map(spell => <ActionCard key={spell.key} action={spell} popup={spellPopupProps(spell, 1, 'Foco')} />)}
      </section>}
      {!focusMax && !focusSpells.length && !cantrips.length && !spellRanks.length && <p className="actions-empty">Esta personagem não tem feitiços registados.</p>}
    </div>
  </section>;
}

function ActionIcon({ type }) {
  if (!type || type === 'activity') return null;
  const labels = { one: 'Uma a\u00e7\u00e3o', two: 'Duas a\u00e7\u00f5es', three: 'Tr\u00eas a\u00e7\u00f5es', free: 'A\u00e7\u00e3o livre', reaction: 'Rea\u00e7\u00e3o' };
  const glyphs = { one: '1', two: '2', three: '3', free: '4', reaction: '5' };
  if (type === 'oneToThree') return <span className="pf2e-action-range" role="img" aria-label="Uma a tr\u00eas a\u00e7\u00f5es" title="Uma a tr\u00eas a\u00e7\u00f5es"><span className="pf2e-action-glyph" aria-hidden="true">{glyphs.one}</span><span className="pf2e-action-range-word" aria-hidden="true">a</span><span className="pf2e-action-glyph" aria-hidden="true">{glyphs.three}</span></span>;
  const label = labels[type] ?? labels.one;
  return <span className="pf2e-action-glyph" role="img" aria-label={label} title={label}>{glyphs[type] ?? glyphs.one}</span>;
}

function ActionCard({ action, onAction, actionLabel, actionActive = false, actionDisabled = false, kind, level, metadata = [], popup, trailing }) {
  const footer = onAction && <div className="action-card-controls">
    <button type="button" className={`action-state-button${actionActive ? ' active' : ''}`} onClick={onAction} aria-pressed={actionActive} disabled={actionDisabled}>{actionLabel}</button>
  </div>;
  const popupProps = popup ?? { entry: action, kind: kind ?? null, level: level ?? action.rank, actionType: action.actionType, traits: action.traits, metadata };
  return <div className="feat-card action-card">
    <EntryPopup {...popupProps} triggerClassName="entry-popup-trigger feat-card-trigger action-card-trigger" trigger={<>
      <span className="feat-expand-mark" aria-hidden="true">+</span>
      <span className="feat-heading-text">
        <strong>{action.name}</strong>
        {action.actionType && <span className="feat-actions"><ActionIcon type={action.actionType} /></span>}
        {trailing && <small>{trailing}</small>}
      </span>
    </>} footer={footer} />
  </div>;
}

function ActionCategory({ category }) {
  const { isOpen, contentRef, toggle } = useAnimatedDisclosure();
  return <details className="action-category" open={isOpen}>
    <summary aria-expanded={isOpen} onClick={toggle}>
      <span className="action-expand-mark" aria-hidden="true">+</span>
      <span className="action-category-title">{category.title}</span>
      <small>{category.actions.length}</small>
    </summary>
    {isOpen && <div className="action-category-list" ref={contentRef}>
        {category.actions.map((action, index) => <ActionCard key={`${category.key}-${index}`} action={{ ...action, actionType: ['exploration', 'downtime'].includes(category.key) ? null : action.actionType }} />)}
        <a className="action-source-link" href={category.source} target="_blank" rel="noreferrer">Consultar no Archives of Nethys</a>
      </div>}
  </details>;
}

function MechanicsGroup() {
  return <section className="action-feature-group mechanics-group" aria-label="Mec&#226;nicas">
    <h3>Mec&#226;nicas</h3>
    <div className="action-categories mechanics-category-list">
      {actionCategories.map(category => <ActionCategory category={category} key={category.key} />)}
    </div>
  </section>;
}

function getActionableInventoryItems(inventory) {
  return inventory.worn.filter(item => {
    const traits = item.traits ?? [];
    const isConsumableWithAction = traits.includes('consumable')
      && (traits.includes('alchemical') || traits.includes('elixir') || traits.includes('potion'));
    return isConsumableWithAction && (item.quantity ?? 1) > 0;
  });
}

function ItemActionsGroup({ items, weaponCombat }) {
  if (!items.length) return null;
  return <section className="action-feature-group" aria-label="Itens com ações">
    <h3>Itens</h3>
    {items.map(item => <InventoryItem item={item} weaponCombat={weaponCombat} asActionCard key={item.key} />)}
  </section>;
}

function getActionFeatEntries(character) {
  const { feats } = character;
  const sources = [
    [feats.classFeatures, 'Habilidade'],
    [feats.heritageFeatures, 'Habilidade'],
    [feats.ancestryFeatures, 'Habilidade'],
    [feats.class, 'Talento'],
    [feats.ancestry, 'Talento'],
    [feats.general, 'Talento'],
    [feats.skill, 'Talento'],
  ];
  const fromFeats = sources.flatMap(([entries = [], popupKind]) => entries
    .filter(entry => entry.actionType || entry.isSpellcastingAbility)
    .map(entry => ({ action: entry, source: 'feat', popup: featPopupProps(entry, popupKind) })));
  const granted = (character.grantedActions ?? []).map(entry => ({
    action: entry,
    source: 'granted',
    popup: { entry, kind: null, level: null, actionType: entry.actionType, traits: entry.traits },
  }));
  return [...granted, ...fromFeats];
}

function calculateWeaponAttack(attack, combat = {}) {
  const attackPenalty = (combat.attackPenalties?.[attack.ability ?? 'str'] ?? 0) + (combat.attackCircumstancePenalty ?? 0);
  const mapStep = attack.traits?.includes('agile') ? 4 : 5;
  const map = (attack.map ?? [attack.bonus, attack.bonus - mapStep, attack.bonus - mapStep * 2]).map(value => value - attackPenalty);
  const twoHanded = Boolean(combat.isTwoHanded && attack.twoHandDamage);
  let formula = twoHanded ? attack.twoHandDamage : attack.damage;
  const bonusMatch = formula.match(/^(.*?)(?:\s*([+-])\s*(\d+))?$/);
  if (bonusMatch) {
    const dice = bonusMatch[1].trim();
    let bonus = bonusMatch[3] ? Number(bonusMatch[3]) * (bonusMatch[2] === '-' ? -1 : 1) : 0;
    if ((attack.damageAbility ?? 'str') === 'str') bonus -= combat.strengthDamagePenalty ?? 0;
    if (combat.isRaging && (!attack.requiresEquipped || combat.isEquipped) && attack.isMelee && (attack.damageAbility ?? 'str') === 'str') {
      const giantInstinctLargeStrike = combat.giantInstinct && attack.isOversizedWeapon;
      const giantDamage = 6;
      const rageBonus = giantInstinctLargeStrike ? giantDamage : 2;
      const adjustedRageBonus = attack.traits?.includes('agile') ? Math.floor(rageBonus / 2) : rageBonus;
      bonus += adjustedRageBonus;
    }
    formula = bonus > 0 ? dice + ' + ' + bonus : bonus < 0 ? dice + ' - ' + Math.abs(bonus) : dice;
  }
  return { map, damage: formula };
}

function WeaponAttackDetails({ attack, combat = {} }) {
  const { map, damage } = calculateWeaponAttack(attack, combat);
  const toggleTwoHanded = combat.setIsTwoHanded;
  const damageLabel = attack.damageType;
  return <div className="entry-popup-weapon-combat">
    <div><strong>Ataque</strong><span>{map.map(value => (value >= 0 ? '+' : '') + value).join(' / ')}</span></div>
    <div className="entry-popup-weapon-damage"><strong>Dano</strong><span>{damage} {damageLabel}</span>
      {attack.twoHandDamage && toggleTwoHanded && <button type="button" className={'weapon-grip-toggle compact' + (combat.isTwoHanded ? ' active' : '')} onClick={() => toggleTwoHanded(value => !value)} aria-label={combat.isTwoHanded ? 'Empunhar com uma m&#227;o' : 'Empunhar com duas m&#227;os'} aria-pressed={Boolean(combat.isTwoHanded)} title={combat.isTwoHanded ? 'Empunhar com uma m&#227;o' : 'Empunhar com duas m&#227;os'}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3 21 10l-2 2-2-2-8 8-3-3 8-8-2-2 2-2Z" /><path d="m4 17 3 3-2 1-3-3 2-1Z" /><path d="M4 13 2 11M8 21l-2 2" /></svg>
      </button>}
    </div>
  </div>;
}

function getWeaponAttackEntries(character, inventory, equippedItems, tigerStanceActive) {
  const inventoryWeapons = inventory.worn
    .filter(item => item.equipmentType === 'weapon' && equippedItems[item.key])
    .map(item => ({ item, attack: resolveWeaponAttack(character, item) }))
    .filter(entry => entry.attack);
  const unarmedItem = getItemDefinition({ key: 'unarmed' });
  const unarmed = { item: unarmedItem, attack: resolveWeaponAttack(character, unarmedItem) };
  const grantedAttacks = (character.grantedAttacks ?? [])
    .filter(attack => !attack.requires || (attack.requires === 'tigerStanceActive' && tigerStanceActive))
    .map(attack => {
    const item = getItemDefinition({ key: attack.itemKey ?? attack.key, ...attack });
    return { item, attack: resolveWeaponAttack(character, item, attack) };
  });
  return [...inventoryWeapons, unarmed, ...grantedAttacks];
}

function ActionsView({ isRaging, toggleRage, isTwoHanded, setIsTwoHanded, tigerStanceActive, setTigerStanceActive, inventory, equippedItems, weaponCombat }) {
  const character = useCharacter();
  const itemActions = getActionableInventoryItems(inventory);
  const featActions = getActionFeatEntries(character);
  const attackEntries = getWeaponAttackEntries(character, inventory, equippedItems, tigerStanceActive);
  return <section className="actions-view tab-view-enter" aria-label={'A&#231;&#245;es de ' + character.name}>
    <h2 className="section-title">A&#231;&#245;es</h2>
    <div className="actions-scroll">
      <section className="action-feature-group" aria-label="Ataques com arma">
        <h3>Ataques com arma</h3>
      {attackEntries.map(({ item, attack }) => <InventoryItem item={item} attackProfile={attack} isEquipped weaponCombat={weaponCombat} asActionCard hidePopupClassification key={attack.key} />)}
      </section>
      {featActions.length > 0 && <section className="action-feature-group" aria-label="Talentos e habilidades com a&#231;&#245;es">
        <h3>Talentos e habilidades</h3>
        {featActions.map(({ action, source, popup }) => <ActionCard key={`${source}:${action.key}`} action={action} popup={popup} onAction={action.key === 'tiger-stance' ? () => setTigerStanceActive(active => !active) : action.key === 'rage' ? toggleRage : undefined} actionLabel={action.key === 'tiger-stance' ? (tigerStanceActive ? 'Sair da postura' : 'Assumir postura') : action.key === 'rage' ? (isRaging ? 'Desativar F\u00FAria' : 'Ativar F\u00FAria') : undefined} actionActive={action.key === 'tiger-stance' ? tigerStanceActive : action.key === 'rage' && isRaging} />)}
      </section>}
      <ItemActionsGroup items={itemActions} weaponCombat={weaponCombat} />
      <div className="action-categories"><MechanicsGroup /></div>
    </div>
  </section>;
}

function itemBulkUnits(item) {
  return (item.bulkUnits ?? 0) * (item.bulkByQuantity ? item.quantity ?? 1 : 1);
}

const weaponRankBonus = { untrained: 0, trained: 2, expert: 4, master: 6, legendary: 8 };

function weaponDamageFormula(die, modifier) {
  const dice = die.startsWith('d') ? `1${die}` : die;
  if (!modifier) return dice;
  return `${dice}${modifier > 0 ? '+' : ''}${modifier}`;
}

const sizeRank = {
  tiny: 0, minúsculo: 0, small: 1, pequeno: 1, medium: 2, médio: 2,
  large: 3, grande: 3, huge: 4, enorme: 4, gargantuan: 5, imenso: 5,
};
const itemSizeTraits = { small: 1, medium: 2, large: 3, huge: 4, gargantuan: 5 };

function isOversizedForGiantInstinct(character, traits) {
  const characterSize = sizeRank[character.details?.size?.toLocaleLowerCase('pt-PT')];
  if (characterSize === undefined) return false;
  const isSmallOrMedium = characterSize === sizeRank.small || characterSize === sizeRank.medium;
  const targetWeaponSize = isSmallOrMedium ? sizeRank.large : characterSize + 1;
  return traits.some(trait => itemSizeTraits[trait] === targetWeaponSize);
}

function resolveWeaponAttack(character, item, override = null) {
  const definition = getItemDefinition(item);
  if (definition.kind !== 'weapon' || !definition.damageDice) return override;
  const traits = [...new Set([...(definition.traits ?? []), ...(item.traits ?? []), ...(override?.traits ?? [])])];
  const attributes = Object.fromEntries(character.attributes.map(attribute => [attribute.key, attribute.mod]));
  const ability = override?.ability ?? definition.attackAbility ?? (traits.includes('finesse') && attributes.dex > attributes.str ? 'dex' : 'str');
  const proficiencyKey = override?.proficiencyKey ?? definition.proficiencyKey;
  const rank = character.proficiencies.weapons.find(proficiency => proficiency.key === proficiencyKey)?.rank ?? 'untrained';
  const proficiency = rank === 'untrained' ? 0 : (character.level ?? 0) + (weaponRankBonus[rank] ?? 0);
  const bonus = (attributes[ability] ?? 0) + proficiency;
  const mapStep = traits.includes('agile') ? 4 : 5;
  const damageAbility = override?.damageAbility ?? definition.damageAbility ?? 'str';
  const damageModifier = damageAbility === 'none' ? 0 : attributes[damageAbility] ?? 0;
  const powerfulFist = item.key === 'unarmed' && character.feats.classFeatures.some(feat => feat.key === 'powerful-fist');
  const damageDice = override?.damageDice ?? (powerfulFist ? '1d6' : definition.damageDice);
  return {
    ...override,
    key: item.key,
    itemKey: item.key,
    name: item.name,
    ability,
    damageAbility,
    proficiencyKey,
    bonus,
    map: [bonus, bonus - mapStep, bonus - mapStep * 2],
    damage: weaponDamageFormula(damageDice, damageModifier),
    twoHandDamage: definition.twoHandDie ? weaponDamageFormula(definition.twoHandDie, damageModifier) : undefined,
    damageType: definition.damageType,
    isMelee: definition.mode === 'melee',
    isOversizedWeapon: isOversizedForGiantInstinct(character, traits),
    requiresEquipped: item.equipmentType === 'weapon',
    traits,
  };
}

function sumBulkUnits(items = []) {
  return items.reduce((total, item) => total + itemBulkUnits(item), 0);
}

function formatBulk(units) {
  if (!units) return '—';
  const volumes = Math.floor(units / 10);
  const light = units % 10;
  if (!volumes) return `${light}L`;
  return light ? `${volumes},${light}` : `${volumes}`;
}

function itemPopupProps(item, { hideClassification = false } = {}) {
  const bulkLabel = formatBulk(itemBulkUnits(item));
  const weaponStats = getItemDefinition(item);
  const metadata = [
    weaponStats?.price ? { label: 'Preço', value: weaponStats.price } : null,
    (bulkLabel !== '—' || weaponStats?.hands) ? { inline: [
      bulkLabel !== '—' ? { label: 'Volume', value: bulkLabel } : null,
      weaponStats?.hands ? { label: 'Mãos', value: weaponStats.hands } : null,
    ].filter(Boolean) } : null,
    item.quantity ? { label: 'Quantidade', value: `${item.quantity}` } : null,
  ].filter(Boolean);
  const entry = { ...item, description: item.description ?? weaponStats?.description, weaponStats, weaponAttack: item.attackProfile, weaponCombat: item.weaponCombat };
  return { entry, kind: hideClassification ? null : 'Item', level: hideClassification ? null : item.level, traits: [...new Set([...(weaponStats.traits ?? []), ...(item.traits ?? [])])], metadata };
}

function InventoryItem({ item, onDragStart, isEquipped = false, onEquipToggle, attackProfile, weaponCombat, asActionCard = false, hidePopupClassification = false }) {
  const character = useCharacter();
  const profile = attackProfile ?? resolveWeaponAttack(character, item);
  const popupItem = { ...item, attackProfile: profile, weaponCombat: weaponCombat && { ...weaponCombat, isEquipped: isEquipped || Boolean(attackProfile) } };
  const bulkLabel = formatBulk(itemBulkUnits(item));
  if (asActionCard) {
    const quantity = item.quantity > 1 ? `×${item.quantity}` : null;
    return <ActionCard action={{ key: item.key, name: item.name }} popup={itemPopupProps(popupItem, { hideClassification: hidePopupClassification })} trailing={quantity} />;
  }
  return <div className="inventory-item">
    <div className="inventory-item-row" draggable onDragStart={onDragStart}>
      <EntryPopup {...itemPopupProps(popupItem)} triggerClassName="entry-popup-trigger inventory-item-trigger" trigger={<>
        <span className="inventory-expand-mark" aria-hidden="true">+</span>
        <span className="inventory-item-name">{item.name}</span>
        {item.quantity > 1 && <span className="inventory-quantity">{'\u00d7' + item.quantity}</span>}
        <span className="inventory-bulk-indicator" title={'Volume: ' + bulkLabel} aria-label={'Volume ' + bulkLabel}>{bulkLabel}</span>
      </>} />
      {item.equippable && onEquipToggle && <button type="button" draggable={false} className={`inventory-equip-button${isEquipped ? ' equipped' : ''}`} onClick={() => onEquipToggle(item.key)} aria-pressed={isEquipped} aria-label={`${isEquipped ? 'Desequipar' : 'Equipar'} ${item.name}`} title={isEquipped ? 'Desequipar' : 'Equipar'}>
        {isEquipped ? 'Desequipar' : 'Equipar'}
      </button>}
    </div>
  </div>;
}

function BackpackItem({ backpack, contents, contentsBulk, onDrop, weaponCombat }) {
  const { isOpen, contentRef, toggle } = useAnimatedDisclosure(true);
  return <section className="inventory-backpack">
    <div className="inventory-backpack-heading">
      <button type="button" className="inventory-expand-mark" aria-expanded={isOpen} onClick={toggle} aria-label={isOpen ? 'Colapsar conteúdo da mochila' : 'Expandir conteúdo da mochila'}>{isOpen ? '−' : '+'}</button>
      <EntryPopup entry={backpack} kind="Item" level={backpack.level ?? 0} metadata={[{ label: 'Capacidade', value: formatBulk(backpack.capacityUnits) }]} triggerClassName="entry-popup-trigger inventory-item-trigger" trigger={<><span className="inventory-item-name">{backpack.name}</span><span className="inventory-bulk-indicator" title="Volume: —">—</span></>} />
    </div>
    {isOpen && <div className="inventory-backpack-content" ref={contentRef}>
      <div className="inventory-pack-contents inventory-drop-zone" onDragOver={event => event.preventDefault()} onDrop={onDrop}>
        <h4>Conte&#250;do da mochila <span>{formatBulk(contentsBulk)} / {formatBulk(backpack.capacityUnits)}</span></h4>
        {contents.map(item => <InventoryItem item={item} weaponCombat={weaponCombat} onDragStart={event => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.key); }} key={item.key} />)}
        <span className="inventory-drop-hint">Larga aqui para guardar na mochila</span>
      </div>
    </div>}
  </section>;
}

function InventoryView({ inventory, equippedItems, onMoveItem, onToggleEquipped, weaponCombat }) {
  const character = useCharacter();
  const backpack = inventory.worn.find(item => item.key === 'backpack');
  const stowedItems = inventory.stowed;
  const packedUnits = sumBulkUnits(stowedItems);
  const packedLoad = Math.max(0, packedUnits - (backpack?.capacityUnits ?? 0) / 2);
  const currentBulkUnits = sumBulkUnits(inventory.worn) + packedLoad;
  const sections = [
    { key: 'worn', title: 'Equipamento', items: inventory.worn },
  ];
  const acceptDrop = (event, target) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = 'move';
    const key = event.dataTransfer.getData('text/plain');
    if (key) onMoveItem(key, target);
  };

  return <section className="inventory-view tab-view-enter" aria-label={`Inventário de ${character.name}`}>
    <h2 className="section-title">Inventário</h2>
    <div className="inventory-overview">
      <div className="inventory-bulk">
        <span>Carga</span>
        <strong>{formatBulk(currentBulkUnits)}<small> / {character.inventory.bulk.maximum} {character.inventory.bulk.unit}</small></strong>
        <div className="bulk-meter" role="meter" aria-label="Carga transportada" aria-valuemin="0" aria-valuemax={character.inventory.bulk.maximum * 10} aria-valuenow={currentBulkUnits}>
          <span style={{ width: `${Math.min(currentBulkUnits / (character.inventory.bulk.maximum * 10) * 100, 100)}%` }} />
        </div>
      </div>
      <div className="inventory-wealth" aria-label="Riqueza">
        <span>Riqueza</span>
        {inventory.wealth.map(coin => <strong key={coin.key}>{coin.amount}<small>{coin.label}</small></strong>)}
      </div>
    </div>
    <div className="inventory-categories">
      {sections.map(section => <section className="inventory-category" key={section.key} aria-label={section.title}>
        <h3>{section.title}</h3>
        <div className="inventory-list inventory-drop-zone" onDragOver={event => event.preventDefault()} onDrop={event => acceptDrop(event, 'worn')}>
          {section.items.map(item => item.key === 'backpack'
            ? <BackpackItem backpack={item} contents={stowedItems} contentsBulk={packedUnits} weaponCombat={weaponCombat} onDrop={event => acceptDrop(event, 'stowed')} key={item.key} />
            : <InventoryItem item={item} weaponCombat={weaponCombat} isEquipped={Boolean(equippedItems[item.key])} onEquipToggle={onToggleEquipped} onDragStart={event => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.key); }} key={item.key} />)}
          <span className="inventory-drop-hint">Larga aqui para vestir</span>
        </div>
      </section>)}
    </div>
  </section>;
}

const conditionCategoryById = {
  confused: 'Ações e comportamento', controlled: 'Ações e comportamento', fascinated: 'Ações e comportamento', fatigued: 'Ações e comportamento', fleeing: 'Ações e comportamento', paralyzed: 'Ações e comportamento', quickened: 'Ações e comportamento', slowed: 'Ações e comportamento', stunned: 'Ações e comportamento',
  clumsy: 'Atributos e testes', drained: 'Atributos e testes', enfeebled: 'Atributos e testes', frightened: 'Atributos e testes', sickened: 'Atributos e testes', stupefied: 'Atributos e testes',
  grabbed: 'Defesa', offGuard: 'Defesa', prone: 'Defesa', restrained: 'Defesa', unconscious: 'Defesa',
  blinded: 'Detecção e sentidos', concealed: 'Detecção e sentidos', dazzled: 'Detecção e sentidos', deafened: 'Detecção e sentidos', hidden: 'Detecção e sentidos', invisible: 'Detecção e sentidos', observed: 'Detecção e sentidos', undetected: 'Detecção e sentidos', unnoticed: 'Detecção e sentidos',
  persistent: 'Dano contínuo', doomed: 'Morte e recuperação', dying: 'Morte e recuperação', wounded: 'Morte e recuperação', dead: 'Morte e recuperação',
  encumbered: 'Movimento', immobilized: 'Movimento',
  friendly: 'Relações', helpful: 'Relações', hostile: 'Relações', indifferent: 'Relações', unfriendly: 'Relações',
};

function ConditionsView({ activeConditions, automaticConditions, currentHp, deathThreshold, onSetCondition }) {
  const character = useCharacter();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const pickerRef = useRef(null);
  const searchRef = useRef(null);
  const active = conditions.filter(condition => (activeConditions[condition.id] ?? 0) > 0 || (automaticConditions[condition.id] ?? 0) > 0);
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  const matchingConditions = conditions.filter(condition => !condition.automaticOnly && normalize(condition.name).includes(normalize(query)));
  const conditionGroups = [...new Set(matchingConditions.map(condition => conditionCategoryById[condition.id] ?? 'Outras'))]
    .sort((left, right) => left.localeCompare(right, 'pt-PT'))
    .map(category => ({
      category,
      items: matchingConditions.filter(condition => (conditionCategoryById[condition.id] ?? 'Outras') === category).sort((left, right) => left.name.localeCompare(right.name, 'pt-PT')),
    }));

  useEffect(() => {
    if (!isPickerOpen) return undefined;
    searchRef.current?.focus();
    const handlePointerDown = event => { if (!pickerRef.current?.contains(event.target)) setIsPickerOpen(false); };
    const handleKeyDown = event => { if (event.key === 'Escape') setIsPickerOpen(false); };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => { document.removeEventListener('pointerdown', handlePointerDown); document.removeEventListener('keydown', handleKeyDown); };
  }, [isPickerOpen]);

  function addCondition(condition) {
    const current = activeConditions[condition.id] ?? 0;
    const max = condition.id === 'dying' ? deathThreshold : condition.max;
    const next = condition.id === 'dying' && current === 0
      ? 1 + (activeConditions.wounded ?? 0)
      : Math.max(current, 0) + 1;
    onSetCondition(condition.id, condition.scalable ? Math.min(max, next) : 1);
    setQuery('');
    setIsPickerOpen(false);
  }

  return <section className="conditions-view tab-view-enter" aria-label="Gestor de condi&#231;&#245;es">
    <h2 className="section-title">Condi&#231;&#245;es</h2>
    <div className="condition-picker-wrap" ref={pickerRef}>
      <button type="button" className={`condition-picker-trigger${isPickerOpen ? ' open' : ''}`} aria-haspopup="listbox" aria-expanded={isPickerOpen} onClick={() => setIsPickerOpen(open => !open)}>
        <span className="condition-picker-plus" aria-hidden="true">+</span>
        <span>Adicionar condi&#231;&#227;o</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
      </button>
      {isPickerOpen && <div className="condition-picker-menu">
        <label className="condition-picker-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.4" /><path d="m16 16 4.5 4.5" /></svg>
          <input ref={searchRef} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Procurar condi&#231;&#227;o..." aria-label="Filtrar condi&#231;&#245;es" />
          <kbd>ESC</kbd>
        </label>
        <div className="condition-picker-options" role="listbox" aria-label="Condi&#231;&#245;es dispon&#237;veis">
          {conditionGroups.length ? conditionGroups.map(group => <div className="condition-picker-group" role="group" aria-label={group.category} key={group.category}>
            <h3 className="condition-picker-group-title">{group.category}</h3>
            {group.items.map(condition => {
              const value = Math.max(activeConditions[condition.id] ?? 0, automaticConditions[condition.id] ?? 0);
              return <button type="button" role="option" aria-selected="false" className="condition-picker-option" key={condition.id} onClick={() => addCondition(condition)}>
                <span>{condition.name}</span>
                {value > 0 && <small>{condition.scalable ? `${value} ativa` : 'Ativa'}</small>}
                <span className="condition-option-plus" aria-hidden="true">+</span>
              </button>;
            })}
          </div>) : <p className="condition-picker-empty">Nenhuma condi&#231;&#227;o encontrada.</p>}
        </div>
      </div>}
    </div>
    <div className="condition-list" aria-live="polite">
      {active.length ? active.map(condition => {
        const manualValue = activeConditions[condition.id] ?? 0;
        const automaticValue = automaticConditions[condition.id] ?? 0;
        const value = Math.max(manualValue, automaticValue);
        const maxValue = condition.id === 'dying' ? deathThreshold : condition.max;
        return <article className="condition-card" key={condition.id}>
          <div className="condition-card-heading">
            <h3>{condition.name}{condition.scalable && <strong>{value}</strong>}</h3>
            {automaticValue > 0 && <span className="condition-source">{condition.id === 'clumsy' ? 'Equipado' : condition.id === 'dying' ? 'PV 0' : ['blinded', 'prone'].includes(condition.id) ? 'Inconsciente' : condition.id === 'offGuard' ? (automaticConditions.unconscious > 0 || activeConditions.unconscious > 0 ? 'Inconsciente' : 'Outra condição') : condition.id === 'immobilized' ? 'Agarrado / Restringido' : condition.id === 'dead' ? 'Limite de Morrendo' : 'Automática'}</span>}
          </div>
          <p>{condition.id === 'doomed' ? `Reduz para ${deathThreshold} o valor de Morrendo em que ${character.name} morre.` : condition.id === 'dying' ? `${condition.description} Limite para morrer: ${deathThreshold}.` : condition.description}</p>
          <div className="condition-card-controls">
            {condition.scalable && <div className="condition-stepper" aria-label={`Nível de ${condition.name}`}>
              <button type="button" className="condition-step-button" onClick={() => onSetCondition(condition.id, Math.max(condition.id === 'dying' && currentHp === 0 ? 1 : 0, manualValue - 1))} aria-label={`Diminuir ${condition.name}`} disabled={manualValue <= (condition.id === 'dying' && currentHp === 0 ? 1 : 0)}>&#8722;</button>
              <span className="condition-step-value">{automaticValue > 0 && manualValue <= automaticValue ? `${automaticValue} ${condition.id === 'clumsy' ? 'pelo equipamento' : 'automático'}` : `Valor ${manualValue}`}</span>
              <button type="button" className="condition-step-button" onClick={() => onSetCondition(condition.id, Math.min(maxValue, condition.id === 'dying' && manualValue === 0 ? 1 + (activeConditions.wounded ?? 0) : manualValue + 1))} aria-label={`Aumentar ${condition.name}`} disabled={manualValue >= maxValue}>+</button>
            </div>}
            {manualValue > 0 && !(condition.id === 'dying' && currentHp === 0) && <button type="button" className="condition-remove-button" onClick={() => onSetCondition(condition.id, 0)} aria-label={`Remover ${condition.name}`} title={`Remover ${condition.name}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v6m4-6v6" /></svg>
            </button>}
          </div>
        </article>;
      }) : <p className="conditions-empty">Nenhuma condi&#231;&#227;o ativa.</p>}
    </div>
  </section>;
}

function DetailsView() {
  const character = useCharacter();
  const details = character.details ?? {};
  const personalDetails = [
    ['Idade', details.age], ['Altura', details.height], ['Peso', details.weight],
    ['Género', details.gender], ['Pronomes', details.pronouns],
  ];
  const originDetails = [
    ['Facção', details.faction], ['Etnia', details.ethnicity],
    ['Nacionalidade', details.nationality], ['Terra natal', details.homeland],
  ];
  return <section className="details-view tab-view-enter" aria-label="Detalhes da personagem">
    <h2 className="section-title">Detalhes</h2>
    <div className="details-grid">
      <section className="details-panel details-flavor">
        {(character.historyArtwork ?? character.artwork) && <img className={`details-flavor-art${character.historyArtwork ? ' details-flavor-art-background' : ''}`} src={character.historyArtwork ?? character.artwork} alt="" aria-hidden="true" />}
        <div className="details-flavor-heading"><span>História</span></div>
        <p>{details.flavor}</p>
      </section>
      <section className="details-panel details-meta-panel details-origin">
        <h3>Origem</h3>
        <dl>{originDetails.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      <section className="details-panel details-meta-panel details-personal">
        <h3>Dados pessoais</h3>
        <dl>{personalDetails.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      <section className="details-panel details-culture">
        <h3>Línguas e características</h3>
        <div className="details-facts">
          <div className="details-fact"><span>Idiomas</span><div className="details-fact-chips">{character.languages.map((language, index) => <TraitChip trait={languageTraits[language] ?? { label: language, description: `Idioma conhecido por ${character.name}.` }} index={index} key={language} />)}</div></div>
          <div className="details-fact"><span>Traços</span><TraitList traits={details.traits} /></div>
          <div className="details-fact"><span>Tamanho</span><div className="details-fact-chips"><TraitChip trait={pf2eTraits[details.size === 'Pequeno' ? 'small' : 'medium']} index={0} /></div></div>
        </div>
      </section>
    </div>
  </section>;
}

const defaultNotePages = [{ id: 'notes-main', title: 'Notas', content: '' }];
const noteAllowedTags = new Set(['P', 'DIV', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'PRE', 'CODE']);

function sanitizeNotesHtml(value = '') {
  if (typeof DOMParser === 'undefined') return '';
  const parsed = new DOMParser().parseFromString(String(value), 'text/html');
  const cleanNode = node => {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent ?? '');
    if (node.nodeType !== Node.ELEMENT_NODE) return document.createDocumentFragment();
    const fragment = document.createDocumentFragment();
    if (!noteAllowedTags.has(node.tagName)) {
      [...node.childNodes].forEach(child => fragment.append(cleanNode(child)));
      return fragment;
    }
    const clean = document.createElement(node.tagName.toLowerCase());
    if (['P', 'DIV', 'H1', 'H2', 'H3', 'BLOCKQUOTE'].includes(node.tagName)) {
      const align = node.style?.textAlign;
      if (['left', 'center', 'right', 'justify'].includes(align)) clean.style.textAlign = align;
    }
    [...node.childNodes].forEach(child => clean.append(cleanNode(child)));
    return clean;
  };
  const container = document.createElement('div');
  [...parsed.body.childNodes].forEach(child => container.append(cleanNode(child)));
  return container.innerHTML;
}

function NotesView({ pages, activePageId, onSelectPage, onCreatePage, onRenamePage, onEditPage, onReorderPages, onDeletePage }) {
  const editorRef = useRef(null);
  const draggedPageId = useRef(null);
  const activePage = pages.find(page => page.id === activePageId) ?? pages[0];

  useLayoutEffect(() => {
    if (editorRef.current && activePage) editorRef.current.innerHTML = sanitizeNotesHtml(activePage.content);
  }, [activePage?.id]);

  function applyFormat(command, value = null) {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    onEditPage(activePage.id, sanitizeNotesHtml(editorRef.current.innerHTML));
  }

  function toolbarButton(label, command, content, className = '', value = null) {
    return <button type="button" className={`notes-toolbar-button${className ? ` ${className}` : ''}`} aria-label={label} title={label} onMouseDown={event => event.preventDefault()} onClick={() => applyFormat(command, value)}>{content}</button>;
  }

  return <section className="notes-view tab-view-enter" aria-label="Notas da personagem">
    <h2 className="section-title">Notas</h2>
    <div className="notes-layout">
      <aside className="notes-sidebar" aria-label="Páginas de notas">
        <div className="notes-page-list">
          {pages.map(page => <button type="button" key={page.id} className={`notes-page-tab${page.id === activePage?.id ? ' active' : ''}`} onClick={() => onSelectPage(page.id)} draggable onDragStart={event => { draggedPageId.current = page.id; event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', page.id); }} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const from = draggedPageId.current ?? event.dataTransfer.getData('text/plain'); if (from && from !== page.id) onReorderPages(from, page.id); draggedPageId.current = null; }} onDragEnd={() => { draggedPageId.current = null; }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16H6zM9 8h6M9 12h6M9 16h4" /></svg>
            <span>{page.title || 'Sem título'}</span>
          </button>)}
        </div>
        <button type="button" className="notes-add-page" onClick={onCreatePage}><span aria-hidden="true">＋</span> Adicionar página</button>
      </aside>
      {activePage && <div className="notes-editor-pane">
        <div className="notes-toolbar" role="toolbar" aria-label="Formatação do texto">
          {toolbarButton('Limpar formatação', 'removeFormat', '✥')}
          {toolbarButton('Anular', 'undo', '↶')}
          {toolbarButton('Refazer', 'redo', '↷')}
          <span className="notes-toolbar-divider" />
          {toolbarButton('Negrito', 'bold', <strong>B</strong>)}
          {toolbarButton('Itálico', 'italic', <em>I</em>)}
          {toolbarButton('Sublinhado', 'underline', <u>U</u>)}
          <span className="notes-toolbar-divider" />
          {toolbarButton('Título', 'formatBlock', 'H2', 'notes-format-heading', 'H2')}
          {toolbarButton('Subtítulo', 'formatBlock', 'H3', 'notes-format-subheading', 'H3')}
          <span className="notes-toolbar-divider" />
          {toolbarButton('Lista com pontos', 'insertUnorderedList', '☷')}
          {toolbarButton('Lista numerada', 'insertOrderedList', '≡')}
          {toolbarButton('Citação', 'formatBlock', '❝', 'notes-format-quote', 'BLOCKQUOTE')}
          <span className="notes-toolbar-divider" />
          {toolbarButton('Alinhar à esquerda', 'justifyLeft', '☰')}
          {toolbarButton('Centrar texto', 'justifyCenter', '☷')}
          {toolbarButton('Alinhar à direita', 'justifyRight', '☰')}
          <span className="notes-toolbar-spacer" />
          <button type="button" className="notes-toolbar-button notes-delete-page" aria-label="Apagar página" title="Apagar página" disabled={pages.length <= 1} onClick={() => onDeletePage(activePage.id)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" /></svg>
          </button>
        </div>
        <input className="notes-page-title" value={activePage.title} aria-label="Título da página" onChange={event => onRenamePage(activePage.id, event.target.value)} />
        <div className="notes-paper-scroll">
          <div ref={editorRef} className="notes-paper" contentEditable suppressContentEditableWarning role="textbox" aria-label="Conteúdo da página" aria-multiline="true" data-placeholder="Escreve aqui as tuas notas…" onInput={event => onEditPage(activePage.id, sanitizeNotesHtml(event.currentTarget.innerHTML))} onPaste={event => { event.preventDefault(); document.execCommand('insertText', false, event.clipboardData.getData('text/plain')); onEditPage(activePage.id, sanitizeNotesHtml(editorRef.current?.innerHTML)); }} />
        </div>
      </div>}
    </div>
  </section>;
}

function conditionValue(conditionState, id) {
  return Math.max(0, Number(conditionState[id]) || 0);
}

function conditionCheckPenalty(conditionState, attribute) {
  const universalPenalty = Math.max(conditionValue(conditionState, 'frightened'), conditionValue(conditionState, 'sickened'));
  const attributeConditions = { str: 'enfeebled', dex: 'clumsy', con: 'drained', int: 'stupefied', wis: 'stupefied', cha: 'stupefied' };
  return Math.max(universalPenalty, conditionValue(conditionState, attributeConditions[attribute]));
}

function conditionSkillPenalty(conditionState, attribute) {
  return Math.max(conditionCheckPenalty(conditionState, attribute), conditionValue(conditionState, 'fascinated') > 0 ? 2 : 0);
}

function conditionPerceptionPenalty(conditionState) {
  return Math.max(
    conditionCheckPenalty(conditionState, 'wis'),
    conditionValue(conditionState, 'fascinated') > 0 ? 2 : 0,
    conditionValue(conditionState, 'deafened') > 0 ? 2 : 0,
    conditionValue(conditionState, 'blinded') > 0 ? 4 : 0,
    conditionValue(conditionState, 'unconscious') > 0 ? 4 : 0,
  );
}

function conditionAcStatusPenalty(conditionState) {
  return Math.max(conditionCheckPenalty(conditionState, 'dex'), conditionValue(conditionState, 'fatigued') > 0 ? 1 : 0, conditionValue(conditionState, 'unconscious') > 0 ? 4 : 0);
}

function conditionAcCircumstancePenalty(conditionState) {
  return ['offGuard', 'confused', 'grabbed', 'restrained', 'prone', 'paralyzed', 'unconscious'].some(id => conditionValue(conditionState, id) > 0) ? 2 : 0;
}

function conditionAttackCircumstancePenalty(conditionState) {
  return conditionValue(conditionState, 'prone') > 0 ? 2 : 0;
}

function conditionSavePenalty(conditionState, attribute) {
  return Math.max(
    conditionCheckPenalty(conditionState, attribute),
    conditionValue(conditionState, 'fatigued') > 0 ? 1 : 0,
    attribute === 'dex' && conditionValue(conditionState, 'unconscious') > 0 ? 4 : 0,
  );
}

function FloatingSheetMenu({ onSelect, onReset, onBackToRoster }) {
  const character = useCharacter();
  const [activeItem, setActiveItem] = useState('sumario');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const allItems = [
    { key: 'sumario', label: 'Sum\u00e1rio', icon: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></> },
    { key: 'acoes', label: 'A\u00e7\u00f5es', icon: <><path d="m14.5 17.5 3 3L22 16l-3-3" /><path d="m8.5 15.5 7-7" /><path d="m11 7 6-6 2 2-6 6" /><path d="m5 17 2 2 6-6" /><path d="m4 8 4 4M5 5l4 4" /></> },
    ...(character.spells ? [{ key: 'feiticos', label: 'Feitiços', icon: <><path d="M4 5.5c2.8-.9 5.5-.5 8 1.2v13c-2.5-1.7-5.2-2.1-8-1.2z" /><path d="M20 5.5c-2.8-.9-5.5-.5-8 1.2v13c2.5-1.7 5.2-2.1 8-1.2z" /><path d="M7 9h2M7 12h2M15 9h2M15 12h2" /></> }] : []),
    { key: 'inventario', label: 'Invent\u00e1rio', icon: <><path d="m4 7 8-4 8 4v10l-8 4-8-4z" /><path d="m4 7 8 4 8-4M12 11v10M8 5l8 4" /></> },
    { key: 'talentos', label: 'Talentos', icon: <><circle cx="12" cy="9" r="5.5" /><path d="m8.6 13.4-1.1 7 4.5-2.4 4.5 2.4-1.1-7" /><path d="m12 6.5.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.8-1.6.8.3-1.8-1.3-1.2 1.8-.3z" /></> },
    { key: 'detalhes', label: 'Detalhes', icon: <><path d="M5 4h13a2 2 0 0 1 2 2v14H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2Z" /><path d="M4 17a3 3 0 0 1 3-3h13M8 8h8M8 11h6" /></> },
    { key: 'condicoes', label: 'Condi\u00e7\u00f5es', icon: <><path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z" /><path d="M12 8v8M8 12h8" /></> },
    { key: 'notas', label: 'Notas', icon: <><path d="M5 3h10l4 4v14H5z" /><path d="M15 3v5h5M8 12h8M8 16h6" /></> },
  ];
  const items = allItems;

  return <nav id="sheet-navigation" className={`floating-sheet-menu${isCollapsed ? ' collapsed' : ''}`} aria-label="Menu da ficha">
    <button type="button" className="floating-menu-item roster-return-button" aria-label="Escolher personagem" title="Escolher personagem" onClick={onBackToRoster}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5M9 21v-7h6v7" /></svg>
    </button>
    <span className="floating-menu-divider roster-menu-divider" aria-hidden="true" />
    {items.map(item => <React.Fragment key={item.key}>
      {item.key === 'condicoes' && <span className="floating-menu-divider condition-menu-divider" aria-hidden="true" />}
      <button type="button" className={`floating-menu-item${activeItem === item.key ? ' active' : ''}${isCollapsed && !['sumario', 'condicoes'].includes(item.key) ? ' hidden' : ''}`} aria-label={item.label} title={item.label} aria-hidden={isCollapsed && !['sumario', 'condicoes'].includes(item.key)} aria-pressed={activeItem === item.key} aria-expanded={item.key === 'sumario' ? !isCollapsed : undefined} aria-controls={item.key === 'sumario' ? 'sheet-navigation' : undefined} tabIndex={isCollapsed && !['sumario', 'condicoes'].includes(item.key) ? -1 : 0} onClick={() => {
      if (item.key === 'sumario') {
        if (isCollapsed && activeItem === 'sumario') {
          setIsCollapsed(false);
        } else if (isCollapsed) {
          setActiveItem('sumario');
          onSelect?.('sumario');
        } else if (activeItem === 'sumario') {
          setIsCollapsed(true);
        } else {
          setActiveItem('sumario');
          onSelect?.('sumario');
        }
      } else {
        setActiveItem(item.key);
        onSelect?.(item.key);
      }
    }}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{item.icon}</svg>
      </button>
    </React.Fragment>)}
    <span className="floating-menu-divider" aria-hidden="true" />
    <button type="button" className="floating-menu-item reset-sheet-button" aria-label="Repor ficha predefinida" title="Repor ficha predefinida" onClick={() => { if (onReset?.()) { setActiveItem('sumario'); setIsCollapsed(false); } }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2.64 6.36" /><path d="M3 4v7h7" /></svg>
    </button>
  </nav>;
}

const sheetStoragePrefix = 'pf2e-character-sheet:';
const sheetStorageVersion = 'v3';
const sheetStorageKey = id => `${sheetStoragePrefix}${id}:${sheetStorageVersion}`;

function clearPreviousSheetPersistence() {
  if (typeof window === 'undefined') return;
  try {
    const previousKeys = Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
      .filter(key => key?.startsWith(sheetStoragePrefix) && !key.endsWith(`:${sheetStorageVersion}`));
    previousKeys.forEach(key => window.localStorage.removeItem(key));
  } catch {
    // The sheet can still load with defaults when browser storage is unavailable.
  }
}

clearPreviousSheetPersistence();

function readSavedSheet(id, defaultInventory) {
  try {
    const raw = JSON.parse(window.localStorage.getItem(sheetStorageKey(id)) ?? 'null');
    if (!raw || typeof raw !== 'object') return {};
    const saved = raw;
    const hasSavedInventory = saved.inventory && Array.isArray(saved.inventory.worn) && Array.isArray(saved.inventory.stowed) && Array.isArray(saved.inventory.wealth);
    const defaultItems = new Map([...defaultInventory.worn, ...defaultInventory.stowed].map(item => [item.key, item]));
    const refreshItemDefinition = item => {
      const current = defaultItems.get(item.key);
      if (!current) return item;
      return {
        ...current,
        ...(Object.hasOwn(item, 'quantity') ? { quantity: item.quantity } : {}),
        traits: [...new Set([...(current.traits ?? []), ...(item.traits ?? [])])],
      };
    };
    const inventory = hasSavedInventory ? {
      ...saved.inventory,
      worn: saved.inventory.worn.map(refreshItemDefinition),
      stowed: saved.inventory.stowed.map(refreshItemDefinition),
    } : undefined;
    const restoredPages = Array.isArray(saved.notePages)
      ? saved.notePages.filter(page => page && typeof page.id === 'string').map(page => ({ id: page.id, title: typeof page.title === 'string' ? page.title : 'Sem título', content: sanitizeNotesHtml(page.content) }))
      : [];
    const notePages = restoredPages.length ? restoredPages : defaultNotePages;
    return {
      ...(inventory ? { inventory } : {}),
      ...(saved.equippedItems && typeof saved.equippedItems === 'object' ? { equippedItems: saved.equippedItems } : {}),
      ...(saved.activeConditions && typeof saved.activeConditions === 'object' ? { activeConditions: saved.activeConditions } : {}),
      ...(Number.isFinite(saved.currentHp) ? { currentHp: saved.currentHp } : {}),
      ...(typeof saved.stableAtZero === 'boolean' ? { stableAtZero: saved.stableAtZero } : {}),
      ...(Number.isFinite(saved.temporaryHp) ? { temporaryHp: saved.temporaryHp } : {}),
      ...(Number.isFinite(saved.focusPoints) ? { focusPoints: saved.focusPoints } : {}),
      ...(saved.spellSlots && typeof saved.spellSlots === 'object' ? { spellSlots: saved.spellSlots } : {}),
      ...(Array.isArray(saved.heroPoints) && saved.heroPoints.length === 3 ? { heroPoints: saved.heroPoints.map(Boolean) } : {}),
      ...(typeof saved.isRaging === 'boolean' ? { isRaging: saved.isRaging } : {}),
      ...(typeof saved.isTwoHanded === 'boolean' ? { isTwoHanded: saved.isTwoHanded } : {}),
      ...(typeof saved.tigerStanceActive === 'boolean' ? { tigerStanceActive: saved.tigerStanceActive } : {}),
      notePages,
      activeNotePageId: notePages.some(page => page.id === saved.activeNotePageId) ? saved.activeNotePageId : notePages[0].id,
    };
  } catch {
    return {};
  }
}
function CharacterSheetContent({ onBackToRoster }) {
  const character = useCharacter();
  const palette = character.palette;
  const sheetRef = useRef(null);
  const [fullscreenPrompt, setFullscreenPrompt] = useState(false);
  const [fullscreenMessage, setFullscreenMessage] = useState('');
  const sortedSkills = [...character.skills].sort((a, b) => a.name.localeCompare(b.name, 'pt-PT'));
  const skillSplit = Math.ceil(sortedSkills.length / 2);
  const skillColumns = [sortedSkills.slice(0, skillSplit), sortedSkills.slice(skillSplit)];
  const [savedInitial] = useState(() => readSavedSheet(character.id, character.inventory));
  const [inventory, setInventory] = useState(() => savedInitial.inventory ?? character.inventory);
  const [equippedItems, setEquippedItems] = useState(() => savedInitial.equippedItems ?? character.equippedItems ?? {});
  const [activeConditions, setActiveConditions] = useState(() => savedInitial.activeConditions ?? {});
  const [currentHp, setCurrentHp] = useState(() => Math.max(0, Math.min(character.stats.hp.max, savedInitial.currentHp ?? character.stats.hp.max)));
  const [stableAtZero, setStableAtZero] = useState(() => savedInitial.stableAtZero ?? false);
  const [editingHp, setEditingHp] = useState(false);
  const [temporaryHp, setTemporaryHp] = useState(() => Math.max(0, savedInitial.temporaryHp ?? 0));
  const maxFocusPoints = character.spells?.focusPool?.max ?? 0;
  const [focusPoints, setFocusPoints] = useState(() => Math.max(0, Math.min(maxFocusPoints, savedInitial.focusPoints ?? maxFocusPoints)));
  const defaultSpellSlots = Object.fromEntries((character.spells?.spellSlots ?? []).map(({ rank, max }) => [rank, max]));
  const [spellSlots, setSpellSlots] = useState(() => Object.fromEntries(Object.entries(defaultSpellSlots).map(([rank, max]) => [rank, Math.max(0, Math.min(max, savedInitial.spellSlots?.[rank] ?? max))])));
  const [editingTemporaryHp, setEditingTemporaryHp] = useState(false);
  const [heroPoints, setHeroPoints] = useState(() => savedInitial.heroPoints ?? [true, false, false]);
  const [sheetView, setSheetView] = useState('sumario');
  const [notePages, setNotePages] = useState(() => savedInitial.notePages ?? defaultNotePages);
  const [activeNotePageId, setActiveNotePageId] = useState(() => savedInitial.activeNotePageId ?? savedInitial.notePages?.[0]?.id ?? defaultNotePages[0].id);
  const [isRaging, setIsRaging] = useState(() => savedInitial.isRaging ?? false);
  const [isTwoHanded, setIsTwoHanded] = useState(() => savedInitial.isTwoHanded ?? false);
  const [tigerStanceActive, setTigerStanceActive] = useState(() => savedInitial.tigerStanceActive ?? false);
  useLayoutEffect(() => {
    for (const [property, value] of Object.entries(palette)) {
      document.documentElement.style.setProperty(property, value);
    }
  }, [palette]);
  const giantInstinct = [
    ...character.feats.classFeatures,
    ...(character.feats.classOptionFeatures ?? []),
  ].some(feat => feat.key === 'giant-instinct');
  const giantWeaponEquipped = giantInstinct && inventory.worn.some(item =>
    item.equipmentType === 'weapon' && equippedItems[item.key] &&
    isOversizedForGiantInstinct(character, [...new Set([...(getItemDefinition(item).traits ?? []), ...(item.traits ?? [])])])
  );
  const equipmentConditions = Object.fromEntries((character.equipmentConditions ?? []).map(({ itemKey, condition, value }) => [
    condition,
    inventory.worn.some(item => item.key === itemKey) && equippedItems[itemKey] ? value : 0,
  ]));
  const deathThreshold = 4 + (character.feats.general.some(feat => feat.key === 'diehard') ? 1 : 0) - conditionValue(activeConditions, 'doomed');
  const dyingValue = conditionValue(activeConditions, 'dying');
  const isUnconscious = currentHp === 0 || dyingValue > 0 || conditionValue(activeConditions, 'unconscious') > 0;
  const automaticConditions = {
    clumsy: Math.max(equipmentConditions.clumsy ?? 0, giantWeaponEquipped ? 1 : 0),
    dying: currentHp === 0 && dyingValue > 0 ? dyingValue : 0,
    unconscious: currentHp === 0 || dyingValue > 0 ? 1 : 0,
    blinded: isUnconscious ? 1 : 0,
    prone: isUnconscious ? 1 : 0,
    offGuard: ['confused', 'grabbed', 'restrained', 'prone', 'paralyzed', 'unconscious'].some(id => conditionValue(activeConditions, id) > 0) || isUnconscious ? 1 : 0,
    immobilized: ['grabbed', 'restrained'].some(id => conditionValue(activeConditions, id) > 0) ? 1 : 0,
    dead: deathThreshold <= 0 || dyingValue >= deathThreshold ? 1 : 0,
  };
  const conditionLevels = {
    ...activeConditions,
    clumsy: Math.max(conditionValue(activeConditions, 'clumsy'), automaticConditions.clumsy, conditionValue(activeConditions, 'encumbered') > 0 ? 1 : 0),
    unconscious: Math.max(conditionValue(activeConditions, 'unconscious'), automaticConditions.unconscious),
    blinded: Math.max(conditionValue(activeConditions, 'blinded'), automaticConditions.blinded),
    prone: Math.max(conditionValue(activeConditions, 'prone'), automaticConditions.prone),
    offGuard: Math.max(conditionValue(activeConditions, 'offGuard'), automaticConditions.offGuard),
    immobilized: Math.max(conditionValue(activeConditions, 'immobilized'), automaticConditions.immobilized),
  };
  const statPenalties = Object.fromEntries(['str', 'dex', 'con', 'int', 'wis', 'cha'].map(attribute => [attribute, conditionCheckPenalty(conditionLevels, attribute)]));
  const weaponCombat = {
    attackPenalties: statPenalties,
    attackCircumstancePenalty: conditionAttackCircumstancePenalty(conditionLevels),
    strengthDamagePenalty: conditionValue(conditionLevels, 'enfeebled'),
    isRaging,
    giantInstinct,
    isTwoHanded,
    setIsTwoHanded,
  };
  const maxHp = Math.max(1, character.stats.hp.max - conditionValue(conditionLevels, 'drained') * character.level);
  const savingThrows = [
    { key: 'fortitude', label: 'Fortitude', ...character.stats.fortitude, value: character.stats.fortitude.value - conditionSavePenalty(conditionLevels, 'con') },
    { key: 'reflex', label: 'Reflexos', ...character.stats.reflex, value: character.stats.reflex.value - conditionSavePenalty(conditionLevels, 'dex') },
    { key: 'will', label: 'Vontade', ...character.stats.will, value: character.stats.will.value - conditionSavePenalty(conditionLevels, 'wis') },
  ];
  const equippedArmor = inventory.worn.find(item => item.equipmentType === 'armor' && equippedItems[item.key]);
  const armorProficiencyKey = equippedArmor?.proficiencyKey ?? 'unarmored';
  const armorRank = character.proficiencies.armor.find(item => item.key === armorProficiencyKey)?.rank ?? 'untrained';
  const proficiencyBonus = armorRank === 'legendary' ? 8 : armorRank === 'master' ? 6 : armorRank === 'expert' ? 4 : armorRank === 'trained' ? 2 : 0;
  const proficiencyLevel = armorRank === 'untrained' ? 0 : character.level;
  const dexterityModifier = character.attributes.find(attribute => attribute.key === 'dex')?.mod ?? 0;
  const armorDexterity = Math.min(dexterityModifier, equippedArmor?.dexCap ?? Infinity);
  const calculatedAc = 10 + armorDexterity + proficiencyLevel + proficiencyBonus + (equippedArmor?.armorBonus ?? 0);
  const effectiveAc = calculatedAc - conditionAcStatusPenalty(conditionLevels) - conditionAcCircumstancePenalty(conditionLevels);
  const effectivePerception = character.stats.perception.value - conditionPerceptionPenalty(conditionLevels);
  const effectiveClassDc = character.stats.classDc.value - conditionCheckPenalty(conditionLevels, character.stats.classDc.ability ?? 'str');
  const speedWithClassFeatures = character.stats.speed.value + (isRaging ? character.stats.speed.rageBonus : 0);
  const effectiveSpeed = ['immobilized', 'grabbed', 'restrained'].some(id => conditionValue(conditionLevels, id) > 0) ? 0 : Math.max(1.5, speedWithClassFeatures - (conditionValue(conditionLevels, 'encumbered') > 0 ? 3 : 0));
  const temporaryHpRatio = Math.min(temporaryHp / maxHp, 1);
  const heartGlow = temporaryHp > 0 ? 0.12 + temporaryHpRatio * 0.48 : 0;

  useEffect(() => {
    const mobileLandscape = window.matchMedia('(orientation: landscape) and (pointer: coarse) and (max-width: 1024px)');
    const syncFullscreenPrompt = () => {
      const shouldPrompt = mobileLandscape.matches && !document.fullscreenElement;
      setFullscreenPrompt(shouldPrompt);
      if (!shouldPrompt) setFullscreenMessage('');
    };
    const requestFullscreen = () => {
      if (!mobileLandscape.matches || document.fullscreenElement) return;
      const root = document.documentElement;
      if (typeof root.requestFullscreen !== 'function') {
        setFullscreenPrompt(true);
        setFullscreenMessage('Este navegador não permite colocar a ficha em ecrã inteiro.');
        return;
      }
      root.requestFullscreen().then(() => {
        setFullscreenPrompt(false);
        setFullscreenMessage('');
      }).catch(() => {
        setFullscreenPrompt(true);
        setFullscreenMessage('O navegador bloqueou a ativação automática. Toque para entrar em ecrã inteiro.');
      });
    };
    const onOrientationChange = () => {
      syncFullscreenPrompt();
      requestFullscreen();
    };
    window.addEventListener('orientationchange', onOrientationChange);
    mobileLandscape.addEventListener?.('change', syncFullscreenPrompt);
    document.addEventListener('fullscreenchange', syncFullscreenPrompt);
    syncFullscreenPrompt();
    return () => {
      window.removeEventListener('orientationchange', onOrientationChange);
      mobileLandscape.removeEventListener?.('change', syncFullscreenPrompt);
      document.removeEventListener('fullscreenchange', syncFullscreenPrompt);
    };
  }, []);

  function enterFullscreen() {
    const root = document.documentElement;
    if (typeof root.requestFullscreen !== 'function') {
      setFullscreenMessage('Este navegador não permite colocar a ficha em ecrã inteiro.');
      return;
    }
    root.requestFullscreen().then(() => {
      setFullscreenPrompt(false);
      setFullscreenMessage('');
    }).catch(() => setFullscreenMessage('Não foi possível ativar o ecrã inteiro neste navegador.'));
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(sheetStorageKey(character.id), JSON.stringify({ inventory, equippedItems, activeConditions, currentHp, stableAtZero, temporaryHp, focusPoints, spellSlots, heroPoints, isRaging, isTwoHanded, tigerStanceActive, notePages, activeNotePageId }));
    } catch (error) {
      console.warn('Não foi possível guardar o estado da ficha neste navegador.', error);
    }
  }, [inventory, equippedItems, activeConditions, currentHp, stableAtZero, temporaryHp, focusPoints, spellSlots, heroPoints, isRaging, isTwoHanded, tigerStanceActive, notePages, activeNotePageId]);

  useEffect(() => {
    setCurrentHp(current => Math.min(current, maxHp));
  }, [maxHp]);

  useEffect(() => {
    if (currentHp !== 0 || dyingValue > 0 || stableAtZero || deathThreshold <= 0) return;
    setActiveConditions(current => current.dying ? current : { ...current, dying: Math.min(deathThreshold, 1 + conditionValue(current, 'wounded')) });
  }, [currentHp, dyingValue, stableAtZero, deathThreshold]);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let animationFrame = 0;
    let pointer = null;
    const reset = () => {
      pointer = null;
      sheet.style.setProperty('--pointer-x', '0');
      sheet.style.setProperty('--pointer-y', '0');
    };
    const move = event => {
      pointer = event;
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        if (!pointer) return;
        const bounds = sheet.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, ((pointer.clientX - bounds.left) / bounds.width - .5) * 2));
        const y = Math.max(-1, Math.min(1, ((pointer.clientY - bounds.top) / bounds.height - .5) * 2));
        sheet.style.setProperty('--pointer-x', x.toFixed(3));
        sheet.style.setProperty('--pointer-y', y.toFixed(3));
      });
    };

    sheet.addEventListener('pointermove', move, { passive: true });
    sheet.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    return () => {
      sheet.removeEventListener('pointermove', move);
      sheet.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  function updateCurrentHp(value) {
    const nextHp = Math.max(0, Math.min(maxHp, Math.round(Number(value) || 0)));
    setCurrentHp(nextHp);
    if (nextHp > 0) {
      setStableAtZero(false);
      setActiveConditions(current => {
        const next = { ...current };
        if (next.dying > 0) {
          delete next.dying;
          next.wounded = Math.min(999, (current.wounded ?? 0) + 1);
        }
        delete next.unconscious;
        return next;
      });
    } else if (currentHp > 0 && deathThreshold > 0) {
      setStableAtZero(false);
      setActiveConditions(current => {
        if (current.dying > 0) return current;
        return { ...current, dying: Math.min(deathThreshold, 1 + conditionValue(current, 'wounded')) };
      });
    }
  }

  function setCondition(id, value) {
    const previousValue = conditionValue(activeConditions, id);
    const nextValue = Math.max(0, Math.round(Number(value) || 0));
    setActiveConditions(current => {
      const definition = conditions.find(condition => condition.id === id);
      const maximum = id === 'dying' ? Math.max(0, deathThreshold) : definition?.max;
      const minimum = id === 'dying' && currentHp === 0 && deathThreshold > 0 ? 1 : 0;
      const clampedValue = Math.max(minimum, Math.min(definition?.scalable ? maximum : 1, nextValue));
      const next = { ...current };
      if (clampedValue === 0) delete next[id];
      else next[id] = clampedValue;
      if (id === 'dying' && previousValue > 0 && clampedValue === 0) next.wounded = Math.min(999, conditionValue(current, 'wounded') + 1);
      return next;
    });
    if (id === 'dying' && value > 0) { setStableAtZero(false); setCurrentHp(0); }
    if (id === 'drained' && nextValue > previousValue) updateCurrentHp(currentHp - (nextValue - previousValue) * Math.max(1, character.level));
  }

  function moveInventoryItem(key, target) {
    if (key === 'backpack') return;
    setInventory(current => {
      const from = target === 'stowed' ? 'worn' : 'stowed';
      const item = current[from].find(entry => entry.key === key);
      if (!item) return current;
      return {
        ...current,
        [from]: current[from].filter(entry => entry.key !== key),
        [target]: [...current[target], item],
      };
    });
    setEquippedItems(current => ({ ...current, [key]: false }));
    if (['bastard-sword', 'staff'].includes(key) && target === 'stowed') setIsTwoHanded(false);
  }

  function toggleEquippedItem(key) {
    const item = inventory.worn.find(entry => entry.key === key);
    if (!item?.equippable) return;
    const willEquip = !equippedItems[key];
    setEquippedItems(current => ({ ...current, [key]: willEquip }));
    if (['bastard-sword', 'staff'].includes(key) && !willEquip) setIsTwoHanded(false);
  }

  function toggleRage() {
    if (!isRaging) setTemporaryHp(value => Math.max(value, 3));
    setIsRaging(!isRaging);
  }

  function createNotePage() {
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `note-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const page = { id, title: `Nova página ${notePages.length + 1}`, content: '' };
    setNotePages(current => [...current, page]);
    setActiveNotePageId(id);
  }

  function renameNotePage(id, title) {
    setNotePages(current => current.map(page => page.id === id ? { ...page, title } : page));
  }

  function editNotePage(id, content) {
    setNotePages(current => current.map(page => page.id === id ? { ...page, content: sanitizeNotesHtml(content) } : page));
  }

  function reorderNotePages(fromId, toId) {
    setNotePages(current => {
      const fromIndex = current.findIndex(page => page.id === fromId);
      const toIndex = current.findIndex(page => page.id === toId);
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return current;
      const reordered = [...current];
      const [moved] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, moved);
      return reordered;
    });
  }

  function deleteNotePage(id) {
    if (notePages.length <= 1) return;
    if (!window.confirm('Apagar esta página de notas?')) return;
    const index = notePages.findIndex(page => page.id === id);
    const remaining = notePages.filter(page => page.id !== id);
    setNotePages(remaining);
    if (activeNotePageId === id) setActiveNotePageId(remaining[Math.max(0, index - 1)].id);
  }

  function resetSheet() {
    if (!window.confirm(`Repor a ficha de ${character.name} aos valores predefinidos? As alterações guardadas neste navegador serão apagadas.`)) return false;
    setInventory(character.inventory);
    setEquippedItems(character.equippedItems ?? {});
    setActiveConditions({});
    setCurrentHp(character.stats.hp.max);
    setStableAtZero(false);
    setTemporaryHp(0);
    setFocusPoints(maxFocusPoints);
    setSpellSlots(defaultSpellSlots);
    setHeroPoints([true, false, false]);
    setIsRaging(false);
    setIsTwoHanded(false);
    setTigerStanceActive(false);
    setNotePages(defaultNotePages);
    setActiveNotePageId(defaultNotePages[0].id);
    setEditingHp(false);
    setEditingTemporaryHp(false);
    setSheetView('sumario');
    return true;
  }

  return <>
    <main ref={sheetRef} className={`immersive-sheet name-font-${character.nameFont ?? 'aaksaraan'}`} style={palette}>
      <div className="page-grain" aria-hidden="true" />
      <div className="page-vignette" aria-hidden="true" />
      <div className="frame-border" aria-hidden="true"><FrameCorners /></div>

      <header className="identity-header">
        <div className="identity-name"><h1><span>{character.name}</span>{character.surname && <span className="identity-surname">{character.surname}</span>}</h1></div>
        <div className="hero-points" role="group" aria-label="Pontos de herói">
          {heroPoints.map((checked, index) => <label className="hero-point-toggle" key={index}>
            <input type="checkbox" checked={checked} onChange={event => setHeroPoints(points => points.map((point, pointIndex) => pointIndex === index ? event.target.checked : point))} aria-label={`Ponto de herói ${index + 1}`} />
            <span aria-hidden="true">{checked ? '★' : '☆'}</span>
          </label>)}
        </div>
        <div className="identity-meta">
          {character.subclassLabel ? <span className="class-inline swap-label" tabIndex={0} aria-label={`${character.classLabel}; subclasse ${character.subclassLabel}`}>
            <span>{character.classLabel}</span>
            <span aria-hidden="true">{character.subclassLabel}</span>
          </span> : <span className="class-inline">{character.classLabel}</span>}
          <span className="field-separator" aria-hidden="true">✦</span>
          <span className="ancestry-inline swap-label" tabIndex={0} aria-label={`${character.ancestryLabel}; herança ${character.heritageLabel}`}>
            <span>{character.ancestryLabel}</span>
            <span aria-hidden="true">{character.heritageLabel}</span>
          </span>
          <span className="field-separator" aria-hidden="true">✦</span>
          <span className="background-inline">{character.backgroundLabel}</span>
          <span className="field-separator" aria-hidden="true">✦</span>
          <div className="level-field" aria-label={`Nível ${character.level}`}>
            <span className="level-label">NÍVEL</span>
            <span className="level-number">{character.level}</span>
          </div>
        </div>
      </header>

      {sheetView === 'acoes' ? <ActionsView isRaging={isRaging} toggleRage={toggleRage} isTwoHanded={isTwoHanded} setIsTwoHanded={setIsTwoHanded} tigerStanceActive={tigerStanceActive} setTigerStanceActive={setTigerStanceActive} inventory={inventory} equippedItems={equippedItems} weaponCombat={weaponCombat} /> : sheetView === 'talentos' ? <FeatsView /> : sheetView === 'feiticos' ? <SpellsView focusPoints={focusPoints} setFocusPoints={setFocusPoints} spellSlots={spellSlots} setSpellSlots={setSpellSlots} /> : sheetView === 'inventario' ? <InventoryView inventory={inventory} equippedItems={equippedItems} onMoveItem={moveInventoryItem} onToggleEquipped={toggleEquippedItem} weaponCombat={weaponCombat} /> : sheetView === 'condicoes' ? <ConditionsView activeConditions={activeConditions} automaticConditions={automaticConditions} currentHp={currentHp} deathThreshold={deathThreshold} onSetCondition={setCondition} /> : sheetView === 'detalhes' ? <DetailsView /> : sheetView === 'notas' ? <NotesView pages={notePages} activePageId={activeNotePageId} onSelectPage={setActiveNotePageId} onCreatePage={createNotePage} onRenamePage={renameNotePage} onEditPage={editNotePage} onReorderPages={reorderNotePages} onDeletePage={deleteNotePage} /> : <>
      <h2 className="vitals-heading section-title tab-view-enter">Defesas</h2>
      <div className="vitals-cluster tab-view-enter">
        <section className="defenses-display" aria-label="Resistências e imunidades">
          <div className="defense-entry">
            <span>Resistências</span>
            <strong>{character.resistances.length ? character.resistances.join(', ') : '—'}</strong>
          </div>
          <div className="defense-entry">
            <span>Imunidades</span>
            <strong>{character.immunities.length ? character.immunities.join(', ') : '—'}</strong>
          </div>
        </section>

        <section className="vitality-display" aria-label="Pontos de vida" style={{ '--heart-color-mix': `${Math.round(currentHp / maxHp * 100)}%`, '--heart-glow-size': `${heartGlow}cqw`, '--heart-glow-soft-size': `${heartGlow * 1.8}cqw` }}>
          <svg className={`vitality-heart${temporaryHp > 0 ? ' has-temporary-hp' : ''}`} viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28S2 19.7 2 10A7.4 7.4 0 0 1 16 6.2 7.4 7.4 0 0 1 30 10c0 9.7-14 18-14 18Z" /></svg>
          <div className="vitality-info">
            <div className="vitality-primary-row">
              <div className="vitality-values">
                {editingHp ? <input type="number" min="0" max={maxHp} step="1" value={currentHp} onChange={event => updateCurrentHp(event.target.value)} onKeyDown={event => event.key === 'Enter' && setEditingHp(false)} aria-label="Pontos de vida atuais" /> : <strong>{currentHp}</strong>}
                <span aria-hidden="true">/</span>
                <strong>{maxHp}</strong>
              </div>
              <span className="vitality-unit">PV</span>
              <button type="button" className="vitality-edit" onClick={() => setEditingHp(editing => !editing)} aria-label={editingHp ? 'Concluir edição dos pontos de vida' : 'Editar pontos de vida atuais'} aria-expanded={editingHp}>{editingHp ? '✓' : '✎'}</button>
            </div>
            <div className="temporary-hp-values">
              {editingTemporaryHp ? <div className="temporary-hp-editor">
                <input type="number" min="0" step="1" value={temporaryHp} onChange={event => setTemporaryHp(Math.max(0, Math.round(Number(event.target.value) || 0)))} onKeyDown={event => event.key === 'Enter' && setEditingTemporaryHp(false)} aria-label="Pontos de vida temporários" />
                <span>PV Temp.</span>
                <button type="button" onClick={() => setEditingTemporaryHp(false)} aria-label="Concluir edição de PV temporários">✓</button>
              </div> : <div className="temporary-hp-editor">
                <strong>{temporaryHp}</strong>
                <span>PV Temp.</span>
                <button type="button" onClick={() => setEditingTemporaryHp(true)} aria-label="Editar PV temporários">✎</button>
              </div>}
            </div>
          </div>
        </section>

      <section className="armor-class-display" aria-label={`Classe de armadura ${effectiveAc}`}>
          <div className="armor-emblem">
            <div className="armor-symbol" aria-hidden="true" />
            <strong>{effectiveAc}</strong>
            <span>CA</span>
          </div>
        </section>

        <section className="saving-throws-display" aria-label="Salvaguardas">
          <div className="saving-throws-list">
            {savingThrows.map(save => <div className="saving-throw-row" key={save.key}>
              <span className="saving-throw-name">{save.label}</span>
              <strong>{save.value >= 0 ? `+${save.value}` : save.value}</strong>
              <span className={`save-proficiency ${save.proficiency}`} aria-label={save.proficiency === 'expert' ? 'Especialista' : save.proficiency === 'trained' ? 'Treinado' : 'Destreinado'}>
                <span className="save-rank-pips">
                  {proficiencyTierLabels.map(label => <i className="tier-dot" key={label} data-tier={label} title={label} tabIndex={0} role="img" aria-label={label} />)}
                </span>
              </span>
            </div>)}
          </div>
        </section>

        <section className="key-stats-display" aria-label="Estatísticas principais">
          <div className="saving-throws-list">
            <div className="saving-throw-row">
              <span className="saving-throw-name">Percepção</span>
              <strong>{effectivePerception >= 0 ? '+' : ''}{effectivePerception}</strong>
              <span className={`save-proficiency ${character.stats.perception.proficiency}`}><span className="save-rank-pips">{proficiencyTierLabels.map(label => <i className="tier-dot" key={label} data-tier={label} title={label} tabIndex={0} role="img" aria-label={label} />)}</span></span>
            </div>
            <div className="saving-throw-row">
              <span className="saving-throw-name">CD de classe</span>
              <strong>{effectiveClassDc}</strong>
              <span className={`save-proficiency ${character.stats.classDc.proficiency}`}><span className="save-rank-pips">{proficiencyTierLabels.map(label => <i className="tier-dot" key={label} data-tier={label} title={label} tabIndex={0} role="img" aria-label={label} />)}</span></span>
            </div>
            <div className="saving-throw-row">
              <span className="saving-throw-name">Velocidade</span>
              <strong>{effectiveSpeed.toLocaleString('pt-PT')}{character.stats.speed.unit}</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="attributes-display tab-view-enter" aria-label="Atributos">
        <h2 className="section-title">Atributos</h2>
        <div className="attributes-list">
          {character.attributes.map(attribute => <div className={`attribute-item${attribute.key === character.keyAttribute ? ' key-attribute' : ''}`} key={attribute.key}>
            <span>{attribute.label}</span>
            <strong>{attribute.mod >= 0 ? `+${attribute.mod}` : attribute.mod}</strong>
          </div>)}
        </div>
      </section>

      <section className="skills-display tab-view-enter" aria-label="Perícias">
        <h2 className="section-title">Perícias</h2>
        <div className="skills-columns">
          {skillColumns.map((skills, columnIndex) => <div className="skills-list" key={columnIndex}>
            {skills.map(skill => <div className="skill-item" key={skill.key}>
              <span className="skill-name">{skill.name}</span>
              <span className="skill-attribute" title={`Atributo-chave: ${skillAttributes[skill.attr].name}`} aria-label={`Atributo-chave: ${skillAttributes[skill.attr].name}`}>{skillAttributes[skill.attr].short}</span>
              {(() => { const mod = skill.mod - conditionSkillPenalty(conditionLevels, skill.attr); return <strong>{mod >= 0 ? `+${mod}` : mod}</strong>; })()}
              <span className={`skill-rank ${skill.proficiency}`} aria-label={skill.proficiency === 'trained' ? 'Treinado' : 'Destreinado'}>
                {proficiencyTierLabels.map(label => <i className="tier-dot" key={label} data-tier={label} title={label} tabIndex={0} role="img" aria-label={label} />)}
              </span>
            </div>)}
          </div>)}
        </div>
      </section>

      <section className="proficiencies-display tab-view-enter" aria-label="Proficiências">
        <h2 className="section-title">Proficiências</h2>
        <div className="proficiency-groups">
          <section className="proficiency-group" aria-label="Proficiências de armadura">
            <h3>Armadura</h3>
            {character.proficiencies.armor.map(item => <div className="proficiency-row" key={item.key}>
              <span>{item.label}</span>
              <span className={`proficiency-rank ${item.rank}`} aria-label={item.rank === 'trained' ? 'Treinado' : 'Destreinado'}>
                {proficiencyTierLabels.map(label => <i className="tier-dot" key={label} data-tier={label} title={label} tabIndex={0} role="img" aria-label={label} />)}
              </span>
            </div>)}
          </section>
          <section className="proficiency-group" aria-label="Proficiências com armas">
            <h3>Armas</h3>
            {character.proficiencies.weapons.map(item => <div className="proficiency-row" key={item.key}>
              <span>{item.label}</span>
              <span className={`proficiency-rank ${item.rank}`} aria-label={item.rank === 'trained' ? 'Treinado' : 'Destreinado'}>
                {proficiencyTierLabels.map(label => <i className="tier-dot" key={label} data-tier={label} title={label} tabIndex={0} role="img" aria-label={label} />)}
              </span>
            </div>)}
          </section>
        </div>
      </section>
      </>}

      <section className="portrait-stage" aria-label={`Retrato de ${character.name}`}>
        {character.artwork && <img className={`character-art character-art-normal active${character.artworkClassName ? ` ${character.artworkClassName}` : ''}`} src={character.artwork} alt={character.name} />}
        {character.artwork && <div className="portrait-shadow" aria-hidden="true" />}
      </section>

      <FloatingSheetMenu onSelect={setSheetView} onReset={resetSheet} onBackToRoster={onBackToRoster} />
    </main>

    <aside className="rotate-message" role="status">
      <span className="rotate-symbol" aria-hidden="true">↻</span>
      <p>Vire o dispositivo para a horizontal</p>
    </aside>
    {fullscreenPrompt && <aside className="fullscreen-prompt" role="status">
      {fullscreenMessage && <p>{fullscreenMessage}</p>}
      {!fullscreenMessage.startsWith('Este navegador não permite') && <button type="button" onClick={enterFullscreen}>Entrar em ecrã inteiro</button>}
    </aside>}
  </>;
}

function CharacterSheet({ character, onBackToRoster }) {
  return <CharacterContext.Provider value={character}>
    <CharacterSheetContent onBackToRoster={onBackToRoster} />
  </CharacterContext.Provider>;
}

function CharacterSelectScreen({ onSelect }) {
  return <main className="character-select-screen">
    <header className="roster-heading">
      <span className="roster-eyebrow">Avalon Sheets</span>
      <h1>Personagens</h1>
      <p>Escolhe uma ficha.</p>
    </header>
    <section className="roster-section" aria-labelledby="roster-icons-title">
      <div className="roster-section-heading">
        <h2 id="roster-icons-title">Icónicos</h2>
        <span aria-hidden="true" />
      </div>
      <div className="character-roster">
        {Object.values(characters).map(character => {
          const rosterPalette = character.palette;
          return <button type="button" className="character-roster-card" data-character={character.id} data-name-font={character.nameFont ?? 'aaksaraan'} key={character.id} onClick={() => onSelect(character.id)} aria-label={`Abrir ficha de ${character.name}`} style={{ '--surface-base': rosterPalette['--surface-base'], '--surface-mid': rosterPalette['--surface-mid'], '--surface-glow': rosterPalette['--surface-glow'] }}>
            <span className="roster-avatar">
              {character.artwork ? <img src={character.artwork} alt="" /> : <span aria-hidden="true">{character.name.slice(0, 1)}</span>}
            </span>
            <span className="roster-card-info">
              <span className="roster-card-name">{character.name}</span>
            </span>
          </button>;
        })}
      </div>
    </section>
    <p className="roster-management-note">As fichas disponíveis são criadas por mim.</p>
  </main>;
}

export default function App() {
  const [activeCharacterId, setActiveCharacterId] = useState(null);
  const character = activeCharacterId ? characters[activeCharacterId] : null;
  const palette = character?.palette ?? characters.amiri.palette;

  useEffect(() => {
    if (character) return;
    for (const [property, value] of Object.entries(palette)) document.documentElement.style.setProperty(property, value);
  }, [character, palette]);

  if (!character) return <CharacterSelectScreen onSelect={setActiveCharacterId} />;
  return <CharacterSheet character={character} onBackToRoster={() => setActiveCharacterId(null)} />;
}
