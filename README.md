# Fichas de Personagem de Avalon

Um espaço para consultar e usar fichas interativas de personagens do mundo de **Avalon**, o meu cenário homebrew de **Pathfinder 2e Remastered**. As fichas combinam as regras do sistema com personagens, histórias e opções próprias deste cenário.

O site inclui atualmente as fichas de **Amiri**, **Sajan** e **Seoni**. Escolhe uma personagem para abrir a respetiva ficha e consultar o sumário, ações, talentos, inventário, feitiços, detalhes e notas. Também podes acompanhar condições e editar valores como PV, pontos de foco e pontos de herói. As alterações ficam guardadas neste navegador; o botão de reset repõe os valores predefinidos da ficha.

As fichas disponíveis são definidas no código do projeto. A interface não permite criar novas personagens.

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

- `src/data/characters.js`: personagens, estatísticas, equipamento e opções das fichas.
- `src/data/palettes.js`: paletas visuais de cada personagem.
- `src/assets/characters/`: renders usados nas fichas e na seleção de personagens.
- `src/assets/icons/`: ícones da interface.
- `src/data/conditions.js`: catálogo de condições.
- `src/data/actions.js` e `src/data/traits.js`: ações e traços.
- `src/engine/rules.js`: regras e modificadores aplicados à ficha.
- `src/ui/App.jsx` e `src/ui/styles.css`: interface e estilos.
- `docs/pregens/`: PDFs de referência das personagens pregen.
- `vite.config.js`: configuração do Vite e caminho base do GitHub Pages.
