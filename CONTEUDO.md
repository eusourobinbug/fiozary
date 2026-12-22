# Notas de conteúdo — Fiozary reduzido

Esta versão foi preparada para o primeiro lançamento público, sem o catálogo completo.

## O que entrou

- Código do aplicativo (aulas, editor, contador, preço, estoque, siglas, foto pelo caminho manual).
- **29 receitas próprias** em `src/receitas-proprias.js`, criações de Jairo Carvalho (Robin Bug) confirmadas por ele em 22/12/2026, com crédito "Receita do Fiozary, por Robin Bug" na tela, no cartão e no texto exportado/compartilhado.
- **6 receitas clássicas** em `src/receitas-classicas.js`, traduzidas e adaptadas de livros em domínio público, com crédito em cada item:
  - "My Crochet Sampler", de Miss Lambert (1847);
  - "Handbook of Wool Knitting and Crochet" (1918).
  - O crédito aparece na tela da receita e no texto exportado/compartilhado.
- Desenhos gerados por código e o ícone do aplicativo.

## O que ficou fora, de propósito

1. **Catálogo completo** (`src/catalogo.json`, pasta `banco/` e dados de coleta): 5.829 itens derivados de sete sites de receitas. Não entra enquanto não houver revisão fonte por fonte de termos, atribuição, qualidade e processo de remoção. Também saíram a navegação do banco de peças e as promessas de "milhares de receitas completas".
2. **Dependência de ambiente externo de IA**: a leitura automática de foto e o download por integração foram removidos. Ficou o caminho manual, sem promessa de IA embutida.

## Pendências antes de publicar

- Confirmar a edição/fonte exata dos livros de 1847 e 1918 usados nas clássicas.
- Conferir os canais dos vídeos linkados nas aulas e manter só links que continuem no ar.
- Confirmar autoria/direitos do banner `src/assets/robin-bug.webp` e do ícone; eles ficam fora da licença MIT de qualquer forma.
- Se o catálogo completo for retomado: revisar termos das sete fontes, atribuição visível, exportação com fonte/link/aviso, teste físico das receitas e canal de remoção.
