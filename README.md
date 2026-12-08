# Crônicas — ficha de Amiri

Protótipo visual para a ficha de Amiri, bárbara icônica de nível 1. Esta etapa se concentra no enquadramento imersivo da página e no cabeçalho com nome, classe, antecedente e nível. Os painéis de estatísticas e controles de sessão estão temporariamente fora da tela.

## Executar

Requer Node.js. Na pasta do projeto:

```sh
npm install
npm run dev
```

Para criar uma compilação de produção, use `npm run build`.

## Arquivos principais

- `src/data/characters.js` guarda os dados de identidade e tema apresentados no cabeçalho.
- `src/ui/App.jsx` monta o quadro e os campos de identidade.
- `src/ui/styles.css` define a moldura, profundidade, tipografia e adaptação a telas estreitas.
- `20190306-Amiri-Photoroom(1).png` é a arte central usada pela ficha.
- `Pregens-Amiri-Lvl1.pdf` é a referência do personagem.

O motor de regras e o catálogo de condições ainda estão no projeto, mas esta versão focada no cabeçalho não os apresenta na interface.
