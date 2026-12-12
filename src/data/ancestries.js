export const ancestryCatalog = {
  halfling: {
    key: 'halfling',
    name: 'Halfling',
    source: 'Player Core',
    hitPoints: 6,
    size: 'Pequeno',
    speed: 7.5,
    features: [
      {
        key: 'keen-eyes',
        name: 'Olhos Aguçados',
        sourceName: 'Keen Eyes',
        traits: ['halfling'],
        level: 1,
        description: 'Recebes +2 de bônus circunstancial ao Procurar criaturas escondidas ou não detetadas a até 9 m. Ao fazer um teste simples para atingir uma criatura oculta ou escondida, a CD baixa para 3 ou 9, respetivamente.',
      },
      {
        key: 'small-ancestry',
        name: 'Pequeno',
        sourceName: 'Small',
        traits: ['halfling'],
        level: 1,
        description: 'A tua categoria de tamanho é Pequena. Ocupas um espaço de 1,5 m por 1,5 m.',
      },
    ],
    heritages: {
      gutsy: {
        key: 'gutsy',
        name: 'Halfling Destemido',
        source: 'Player Core',
        features: [
          {
            key: 'gutsy-halfling',
            name: 'Halfling Destemido',
            sourceName: 'Gutsy Halfling',
            traits: ['halfling'],
            level: 1,
            description: 'Quando obténs sucesso num salvamento contra um efeito de Emoção, o resultado passa a ser um sucesso crítico.',
          },
        ],
      },
    },
  },
  human: {
    key: 'human',
    name: 'Humano',
    source: 'Player Core',
    hitPoints: 8,
    size: 'Médio',
    speed: 7.5,
    features: [],
    heritages: {
      versatile: {
        key: 'versatile',
        name: 'Humano Versátil',
        source: 'Player Core',
        features: [
          {
            key: 'versatile-human',
            name: 'Humano Versátil',
            sourceName: 'Versatile Human',
            traits: ['human'],
            level: 1,
            description: 'Escolhes um talento geral de 1.º nível cujos pré-requisitos cumpras. Podes escolhê-lo em qualquer momento durante a criação da personagem.',
          },
        ],
      },
      skilled: {
        key: 'skilled',
        name: 'Humano Habilidoso',
        source: 'Player Core',
        features: [
          {
            key: 'skilled-human',
            name: 'Humano Habilidoso',
            sourceName: 'Skilled Human',
            traits: ['human'],
            level: 1,
            description: 'Ficas Treinado numa perícia à tua escolha. Ao 5.º nível, tornas-te Especialista nessa perícia.',
          },
        ],
      },
    },
  },
};
