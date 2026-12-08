# Crônicas — ficha de Amiri

Ficha digital interativa da Amiri, bárbara humana de nível 1 de Pathfinder 2e Remastered. Inclui defesas, atributos, perícias, proficiências, condições, ações, talentos e inventário, com estado editável guardado no navegador.

## Executar localmente

Requer Node.js:

```sh
npm ci
npm run dev
```

Para gerar uma versão de produção, execute `npm run build`. A versão compilada fica em `dist/`.

## Publicação

O site é publicado no GitHub Pages através do workflow em `.github/workflows/deploy-pages.yml`. Cada push à branch `main` compila e publica a aplicação.

Na primeira publicação, confirme em **Settings → Pages** que a origem está definida como **GitHub Actions**. O site ficará disponível em:

<https://almostmiguel.github.io/avalonsheets/>

## Arquivos principais

- `src/data/characters.js`: personagem, estatísticas e inventário.
- `src/data/conditions.js`: catálogo de condições.
- `src/data/actions.js` e `src/data/traits.js`: ações e traços.
- `src/engine/rules.js`: regras e modificadores.
- `src/ui/App.jsx` e `src/ui/styles.css`: interface e estilos.
- `vite.config.js`: caminho base usado pelo GitHub Pages.
