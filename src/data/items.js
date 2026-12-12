// Character inventories only need keys, quantities, and instance-specific overrides.


export const itemCatalog = {
  // Weapons
  'bastard-sword': {
    kind: 'weapon', name: 'Espada bastarda', rarity: 'common',
    equippable: true, equipmentType: 'weapon', category: 'Marcial',
    group: 'Espada', price: '4 po', bulk: '1',
    bulkUnits: 10, hands: '1', proficiencyKey: 'martial',
    damageDice: '1d8', damageType: 'cortante', twoHandDie: 'd12',
    attackAbility: 'str', damageAbility: 'str', mode: 'melee',
    traits: ['twoHand'],
    description: "Esta espada de lâmina larga, por vezes chamada espada de mão e meia, tem uma empunhadura mais longa para poder ser empunhada com uma mão ou usada com duas mãos de modo a proporcionar maior potência cortante.",
  },
  javelin: {
    kind: 'weapon', name: 'Azagaia', equippable: true,
    equipmentType: 'weapon', category: 'Simples', group: 'Dardo',
    price: '1 pp', bulk: 'L', bulkUnits: 1,
    bulkByQuantity: true, hands: '1', proficiencyKey: 'simple',
    damageDice: '1d6', damageType: 'perfurante', attackAbility: 'dex',
    damageAbility: 'str', mode: 'ranged', range: 'Incremento 9 m',
    traits: ['thrown'],
    description: "Esta lança fina é bem equilibrada para arremesso, mas não foi concebida para combate corpo a corpo.",
  },
  'temple-sword': {
    kind: 'weapon', name: 'Espada de templo', equippable: true,
    equipmentType: 'weapon', category: 'Marcial', group: 'Espada',
    price: '2 po', bulk: '1', bulkUnits: 10,
    hands: '1', proficiencyKey: 'martial', damageDice: '1d8',
    damageType: 'cortante', attackAbility: 'str', damageAbility: 'str',
    mode: 'melee', traits: ['monk', 'trip'],
    description: "Esta lâmina pesada é favorecida pelos guardiões de locais religiosos. Apresenta uma lâmina distinta em forma de crescente que parece ser uma mistura de foice e espada. Tem frequentemente orifícios perfurados na lâmina ou no pomo para que sinos ou outros amuletos sagrados possam ser fixados à arma como auxílio para a oração ou meditação.",
  },
  staff: {
    kind: 'weapon', name: 'Bastão', equippable: true,
    equipmentType: 'weapon', category: 'Simples', group: 'Clava',
    price: '0 pc', bulk: '1', bulkUnits: 10,
    hands: '1', proficiencyKey: 'simple', damageDice: '1d4',
    damageType: 'contundente', twoHandDie: 'd8', attackAbility: 'str',
    damageAbility: 'str', mode: 'melee', traits: ['twoHand'],
    description: "Este longo pedaço de madeira pode ajudar a caminhar e desferir um golpe poderoso.",
  },
  dart: {
    kind: 'weapon', name: 'Dardo', equippable: true,
    equipmentType: 'weapon', category: 'Simples', group: 'Dardo',
    price: '1 pc', bulk: 'L', bulkUnits: 1,
    bulkByQuantity: true, hands: '1', proficiencyKey: 'simple',
    damageDice: '1d4', damageType: 'perfurante', attackAbility: 'dex',
    damageAbility: 'str', mode: 'ranged', range: 'Incremento 6 m',
    traits: ['agile', 'thrown6'],
    description: "Esta arma de arremesso é maior do que uma flecha, mas mais curta do que uma azagaia. Tem normalmente uma haste curta de madeira que termina numa ponta metálica e é por vezes estabilizada com penas ou pelo.",
  },
  crossbow: {
    kind: 'weapon', name: 'Besta', equippable: true,
    equipmentType: 'weapon', category: 'Simples', group: 'Besta',
    price: '3 po', bulk: '1', bulkUnits: 10,
    hands: '2', proficiencyKey: 'simple', damageDice: '1d8',
    damageType: 'perfurante', attackAbility: 'dex', damageAbility: 'none',
    mode: 'ranged', range: 'Incremento 36 m', reload: 1,
    traits: ['reload'],
    description: "Esta arma à distância possui um conjunto semelhante a um arco montado numa estrutura com pega chamada fuste. O fuste dispõe de um mecanismo para trancar a corda no lugar, ligado a um mecanismo de gatilho que liberta a tensão e dispara um virote.",
  },
  shortbow: {
    kind: 'weapon', name: 'Arco curto', equippable: true,
    equipmentType: 'weapon', category: 'Marcial', group: 'Arco',
    price: '3 po', bulk: '1', bulkUnits: 10,
    hands: '2', proficiencyKey: 'martial', damageDice: '1d6',
    damageType: 'perfurante', attackAbility: 'dex', damageAbility: 'none',
    mode: 'ranged', range: 'Incremento 18 m', traits: ['deadlyD10'],
    description: "Este arco mais pequeno é feito de uma única peça de madeira e é o preferido de escaramuçadores e cavaleiros.",
  },
  shortsword: {
    kind: 'weapon', name: 'Espada curta', equippable: true,
    equipmentType: 'weapon', category: 'Marcial', group: 'Espada',
    price: '1 po', bulk: '1', bulkUnits: 10,
    hands: '1', proficiencyKey: 'martial', damageDice: '1d6',
    damageType: 'perfurante', damageAbility: 'str', mode: 'melee',
    traits: ['agile', 'finesse', 'versatileS'],
    description: "Estas lâminas surgem numa variedade de formas e estilos, mas têm normalmente 60 centímetros de comprimento.",
  },
  unarmed: {
    kind: 'weapon', name: 'Golpe Desarmado', category: 'Desarmado',
    group: 'Briga', proficiencyKey: 'unarmed', damageDice: '1d4',
    damageType: 'contundente', damageAbility: 'str', mode: 'melee',
    traits: ['agile', 'finesse', 'nonlethal', 'unarmed'],
    description: "Um ataque feito sem arma empunhada, como um soco.",
  },
  'tiger-claw': {
    kind: 'weapon', name: 'Garras de tigre', category: 'Ataque desarmado',
    group: 'Desarmado', proficiencyKey: 'unarmed', damageDice: '1d8',
    damageType: 'cortante', attackAbility: 'dex', damageAbility: 'str',
    mode: 'melee', traits: ['agile', 'finesse', 'nonlethal', 'unarmed'],
    description: "Ataque desarmado de garras que causa 1d8 de dano cortante e tem os traços Ágil, Acuidade, Não Letal e Desarmado. Num acerto crítico, causa também 1d4 de dano persistente de sangramento.",
  },

  // Armor and clothing
  'hide-armor': {
    kind: 'item', name: 'Armadura de peles', equippable: true,
    equipmentType: 'armor', bulkUnits: 20, armorBonus: 3,
    dexCap: 2, proficiencyKey: 'medium', traits: [],
    description: "Uma mistura de peles, couro resistente e, por vezes, couro cozido moldado, esta armadura oferece proteção graças às suas camadas de couro, embora o seu volume abrande o utilizador e reduza a mobilidade.",
  },
  'padded-armor': {
    kind: 'item', name: 'Armadura acolchoada', equippable: true,
    equipmentType: 'armor', bulkUnits: 1, armorBonus: 1,
    dexCap: 3, proficiencyKey: 'light', traits: ['comfort'],
    description: "Esta armadura é simplesmente uma camada de tecido pesado acolchoado, mas é por vezes usada por ser tão barata. A armadura acolchoada é mais fácil de danificar e destruir do que outros tipos de armadura. A armadura pesada inclui um casaco interior de armadura acolchoada no seu Preço, embora perca o traço conforto quando usada por baixo de uma armadura pesada. Podes vestir apenas esse casaco interior de armadura acolchoada para dormir, se a tua armadura pesada for destruída ou noutras alturas em que não estejas a vestir a armadura pesada completa. Isto permite-te manter uma armadura mágica investida e beneficiar do poder de quaisquer runas na armadura pesada associada, mas ninguém mais pode vestir a tua armadura pesada sem o casaco interior acolchoado.",
  },
  'explorer-clothing': { kind: 'item', name: 'Roupa de explorador', bulkUnits: 0, traits: ['comfort'], description: "A roupa de explorador é suficientemente resistente para poder ser reforçada a fim de te proteger, apesar de não ser uma armadura completa. Apresenta-se sob muitas formas, embora os tipos mais comuns se assemelhem a vestes clericais, trajes de monge ou túnicas de mago, uma vez que os membros destas três classes tendem a evitar usar armadura." },

  // Alchemical items and consumables
  'minor-elixir': {
    kind: 'item', name: 'Elixir de vida menor', bulkUnits: 1,
    bulkByQuantity: true, traits: ['alchemical', 'consumable', 'elixir', 'healing'],
    description: "Os elixires de vida aceleram os processos naturais de cura e o sistema imunitário de uma criatura viva. Ao beber este elixir, recuperas 1d6 Pontos de Vida e recebes um bónus de item de +1 em salvaguardas contra doenças e venenos durante 10 minutos.",
  },
  'bottled-lightning': {
    kind: 'item', name: 'Relâmpago engarrafado menor', bulkUnits: 1,
    bulkByQuantity: true, traits: ['alchemical', 'bomb', 'consumable', 'electricity', 'splash'],
    description: "O relâmpago engarrafado está cheio de reagentes voláteis que criam uma explosão de eletricidade quando expostos ao ar. O relâmpago engarrafado causa 1d6 de dano de eletricidade e 1 de dano de eletricidade de respingo. Num acerto, o alvo fica desprevenido até ao início do teu próximo turno.",
  },
  'lesser-antidote': {
    kind: 'item', name: 'Antídoto menor', bulkUnits: 1,
    traits: ['alchemical', 'consumable', 'elixir'],
    description: "Um antídoto protege-te contra toxinas. Ao beber um antídoto, recebes um bónus de item de +2 em salvaguardas de Fortitude contra venenos durante 6 horas.",
  },
  'lesser-dread-ampoule': {
    kind: 'item', name: 'Ampola de pavor menor', bulkUnits: 1,
    actionType: 'one', traits: ['alchemical', 'bomb', 'consumable', 'emotion', 'fear', 'mental', 'poison', 'splash'],
    description: "Este frasco está cheio de um gás púrpura turvo que interfere brevemente com a atividade cerebral normal. Uma ampola de pavor causa 1d6 de dano mental e 1 de dano mental de respingo. Num acerto, o alvo fica assustado 1, ou assustado 2 num acerto crítico.",
  },

  // Adventuring gear
  backpack: { kind: 'item', name: 'Mochila', bulkUnits: 0, capacityUnits: 40, description: "Uma mochila comporta até 4 de Volume de itens, e os primeiros 2 de Volume desses itens não contam para os teus limites de Volume. Se estiveres a carregar ou a guardar a mochila em vez de a trazeres às costas, o seu Volume é leve em vez de insignificante." },
  bedroll: { kind: 'item', name: 'Saco de dormir', bulkUnits: 1, description: "" },
  chalk: { kind: 'item', name: 'Giz', bulkUnits: 0, description: "" },
  'flint-steel': { kind: 'item', name: 'Pederneira e aço', bulkUnits: 0, description: "A pederneira e o aço são úteis para fazer uma fogueira se tiveres tempo para apanhar uma faísca, embora a sua utilização seja geralmente demasiado morosa para ser prática durante um encontro. Mesmo em condições ideais, usar a pederneira e o aço para acender uma chama requer gastar pelo menos 3 ações e, muitas vezes, significativamente mais tempo." },
  'grappling-hook': { kind: 'item', name: 'Gancho de escalada', bulkUnits: 1, description: "Podes lançar um gancho de escalada com uma corda atada para tornar uma subida mais fácil. Para fixar um gancho de escalada, faz uma jogada de ataque à distância usando a tua proficiência em armas simples contra uma CD consoante o alvo, tipicamente pelo menos CD 20. Este ataque possui o traço secreto. Num sucesso, o gancho fica firmemente preso, mas numa falha crítica, parece seguro, mas solta-se e cai quando estiveres a meio da escalada." },
  crowbar: { kind: 'item', name: 'Pé de cabra', bulkUnits: 1, description: "Ao Forçar a Abertura de um objeto que não tem uma pega fácil, um pé-de-cabra facilita a obtenção da alavancagem necessária. Sem um pé-de-cabra, forçar algo para abrir sofre uma penalidade de item de –2 no teste de Atletismo para Forçar a Abertura." },
  rations: {
    kind: 'item', name: 'Rações (1 semana)',
    bulkUnits: 1, bulkByQuantity: true,
    description: "",
  },
  rope: { kind: 'item', name: 'Corda (15 m)', bulkUnits: 1, description: "" },
  soap: { kind: 'item', name: 'Sabão', bulkUnits: 0, description: "" },
  torch: { kind: 'item', name: 'Tocha', bulkUnits: 1, bulkByQuantity: true, description: "Uma tocha emite luz plena num raio de 6 metros (e penumbra nos 6 metros seguintes) durante 1 hora. Pode ser usada como uma arma improvisada que causa 1d4 de dano contundente mais 1 de dano de fogo." },
  waterskin: { kind: 'item', name: 'Odre', bulkUnits: 1, description: "Quando está cheio, um odre contém aproximadamente água suficiente para 1 dia para uma criatura Pequena ou Média." },
  candle: { kind: 'item', name: 'Vela', bulkUnits: 0, bulkByQuantity: true, description: "Uma vela acesa emite penumbra num raio de 3 metros durante 8 horas." },
  'writing-set': { kind: 'item', name: 'Estojo de escrita', bulkUnits: 1, description: "Com um estojo de escrita, podes redigir correspondência e transcrever pergaminhos. O estojo inclui material de escrita — como vários tipos de papel e pergaminho —, bem como tinta, uma pena ou caneta de tinta, lacre e um sinete simples. Se tiveres escrito muito, podes reabastecer o kit com tinta e papel extra." },
  flute: { kind: 'item', name: 'Flauta', bulkUnits: 1, description: "Instrumento musical de sopro usado para tocar melodias." },
  'thieves-tools': { kind: 'item', name: 'Ferramentas de ladrão', bulkUnits: 1, description: "Precisas de um kit de ferramentas de ladrão para Arrombar Fechaduras ou Desativar Dispositivos (de determinados tipos) com a perícia Ladinagem. Caso o teu kit de ferramentas de ladrão esteja quebrado, podes repará-lo trocando as gazúas por gazúas de substituição compatíveis com o teu kit; isto não requer a utilização da ação Reparar. Se tiveres o kit de ferramentas de ladrão vestido, podes sacá-lo e guardá-lo como parte da ação que o utiliza. Podes utilizar um kit de ferramentas com 1 mão se o tiveres vestido ou com 2 se o estiveres a segurar." },

  // Ammunition
  arrows: { kind: 'item', name: 'Flechas', bulkUnits: 1, description: "Estes projéteis são a munição para arcos. A haste de uma flecha é feita de madeira. É estabilizada em voo por penas numa extremidade e apresenta uma ponta metálica na outra." },
  bolts: { kind: 'item', name: 'Virotes', bulkUnits: 1, description: "Mais curtos do que as flechas tradicionais mas semelhantes na construção, os virotes são a munição usada pelas bestas." },
};

export function getItemDefinition(item) {
  const definition = itemCatalog[item.key] ?? {};
  const itemStats = item.itemStats ?? {};
  const weaponStats = item.weaponStats ?? {};
  return {
    ...definition,
    ...itemStats,
    ...weaponStats,
    ...item,
    description: item.description ?? itemStats.description ?? weaponStats.description ?? definition.description,
    traits: [...new Set([...(definition.traits ?? []), ...(itemStats.traits ?? []), ...(weaponStats.traits ?? []), ...(item.traits ?? [])])],
  };
}
