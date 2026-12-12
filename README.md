# Fichas de Personagem de Avalon

Um espaço para consultar e usar fichas interativas de personagens do mundo de **Avalon**, o meu cenário homebrew de **Pathfinder 2e Remastered**. As fichas combinam as regras do sistema com personagens, histórias e opções próprias deste cenário.

O site inclui atualmente as fichas de **Amiri**, **Sajan**, **Seoni**, e **Lem**. Escolhe uma personagem para abrir a respetiva ficha e consultar o sumário, ações, talentos, inventário, feitiços, detalhes e notas. Também podes acompanhar condições e editar valores como PV, pontos de foco, espaços de magia e pontos de herói. As alterações ficam guardadas neste navegador; o botão de reset repõe os valores predefinidos da ficha.

As fichas disponíveis são definidas no código do projeto. A interface não permite criar novas personagens.

O código deve, no entanto, ser trabalhado de forma totalmente optimizada e modular, para que a criação de novos personagens não seja atrapalhado pelo backend do projeto.

## Ver o site

<https://almostmiguel.github.io/avalonsheets/>

## Executar localmente

Requer Node.js:

```sh
npm ci
npm run dev
```

Para gerar uma versão de produção, execute `npm run build`. A versão compilada fica em `dist/`; `npm run preview` permite pré-visualizá-la localmente.

## Publicação

O site é publicado no GitHub Pages pelo workflow em `.github/workflows/deploy-pages.yml`. Cada push à branch `main` compila e publica a aplicação.

Na primeira publicação, confirme em **Settings → Pages** que a origem está definida como **GitHub Actions**.

## Estrutura do projeto

- `src/data/characters/`: um módulo `.js` por personagem, com os dados, paleta, regras próprias e imports dos seus recursos visuais.
- `src/data/characters.js`: descobre automaticamente os módulos da pasta, aplica valores predefinidos aos campos opcionais e ordena a seleção.
- `src/data/items.js`: catálogo de propriedades mecânicas base dos itens e armas, incluindo dados, traços, atributo de ataque, peso e proficiência.
- `src/data/items.js`: descrições partilhadas dos itens.
- `src/data/feats.js` e `src/data/spells.js`: descrições partilhadas de talentos e feitiços.
- `src/data/actions.js`: ações gerais, ações concedidas e ataques concedidos por outras habilidades.
- `src/assets/characters/`: renders usados nas fichas e na seleção de personagens.
- `src/assets/icons/`: ícones da interface.
- `src/data/conditions.js`: catálogo de condições.
- `src/data/actions.js` e `src/data/traits.js`: ações e traços.
- `src/engine/rules.js`: regras e modificadores aplicados à ficha.
- `src/ui/App.jsx` e `src/ui/styles.css`: interface e estilos.
- `docs/pregens/`: PDFs de referência das personagens pregen.
- `vite.config.js`: configuração do Vite e caminho base do GitHub Pages.

## Adicionar uma personagem

Crie `src/data/characters/<id>.js` e exporte a ficha por omissão. O registo e a ordem da seleção são automáticos; não adicione imports à interface nem uma entrada numa lista central.

O módulo contém a identidade, valores, proficiências, feats, features, feitiços, inventário, dados de apresentação e a paleta CSS da personagem. Em `worn` e `stowed`, use apenas `{ key }`, quantidade quando necessário e exceções específicas da instância, como o traço `large` da espada da Amiri. Defina propriedades comuns em `items.js` e descrições em `items.js`; use `equippedItems` para indicar o equipamento equipado por omissão. Importe imagens e outros recursos diretamente no módulo. Para uma regra automática específica, descreva-a como dados sempre que possível; por exemplo, `equipmentConditions` associa uma condição a um item equipado.

Use os módulos de dados correspondentes para reutilizar descrições partilhadas. Descrições exclusivas podem ficar no próprio registo da personagem. Ataques concedidos, como as Garras de Tigre da Postura do Tigre, são declarados como `grantedAttacks`; não dupliques perfis calculados numa lista `weaponAttacks` por personagem.
