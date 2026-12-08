# 0001 · Site gerado da pasta, sem banco, no Cloudflare Pages

- **Data:** 08/12/2026 · **Situação:** aceita
- **Quem decidiu:** a dona pediu que o Claude escolhesse entre GitHub Pages e Cloudflare; o Claude escolheu.

## Contexto
O público só lê: não há cadastro, comentário nem pagamento. A dona queria banco próprio (PostgreSQL), mas
ainda não tem servidor (deve comprar em 2027) e não quer depender do Mac dela, onde as coisas quebram.

## Opções
| Opção | A favor | Contra |
|---|---|---|
| **Páginas prontas no Cloudflare Pages** | nada rodando para cair; grátis; sem teto de 1 GB; domínio já no Cloudflare; prévia por PR | imagens muito grandes podem precisar de acervo externo |
| PostgreSQL em servidor | banco de verdade | não há servidor; o banco não teria função hoje |
| GitHub Pages | também publica sozinho | teto de 1 GB por site |

## Decisão
Páginas prontas, geradas da pasta `cerebro/`, no Cloudflare Pages.

## Quando rever
Quando houver servidor próprio **e** uma função que precise de banco (comentários, envio de fontes pelo
público). Como o conteúdo mora na pasta, a mudança não perde nada.
