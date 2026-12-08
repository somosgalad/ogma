# Arquitetura

## Visão geral

```
cerebro/  ──►  travas (scripts/travas)  ──►  Astro (src/)  ──►  dist/  ──►  Cloudflare Pages  ──►  ogma.galad.dev.br
 a verdade      conferem as regras           gera as páginas    páginas      publica o main
```

- **Não há servidor nem banco de dados.** O público só lê; o site é feito de páginas prontas. Nada
  rodando = nada para cair.
- **`cerebro/` é a única fonte de conteúdo.** O site é um espelho dela.
- **Travas antes do build:** `npm run build` roda `npm run travas` primeiro; qualquer problema interrompe.

## Pastas

```
ogma/
├── cerebro/                 conteúdo (a verdade)
│   ├── fontes/              uma ficha YAML por fonte
│   ├── fichamentos/         trechos exatos por fonte
│   ├── imagens/             ficha YAML por imagem (+ arquivo otimizado, quando hospedado)
│   ├── obras/               textos de domínio público: original + tradução-base + nossa tradução
│   ├── glossario/           termos, com fonte
│   └── culturas/celtas/     cultura.yaml, aulas/, temas/
├── src/                     o site (Astro)
│   ├── content.config.ts    esquemas: o que cada ficha precisa ter
│   ├── layouts/             moldura das páginas
│   └── pages/               uma página por endereço
├── scripts/travas/          regras que impedem conteúdo sem fonte
├── tests/                   testes das travas (node --test)
├── docs/                    objetivo, método, arquitetura, decisões, specs e planos
└── .github/                 modelos de issue e PR, verificação automática
```

## Peças e por quê

| Peça | Por quê |
|---|---|
| **Astro 7** | gera páginas prontas a partir de pastas; as coleções com esquema recusam ficha incompleta |
| **Pagefind** (fase 3) | busca dentro do próprio site, sem servidor |
| **YAML** para fichas | legível por gente no VS Code e por máquina |
| **Markdown** para aulas | texto puro, com citações no meio |
| **node --test** | testes sem dependência extra (Node 24 roda TypeScript direto) |
| **Biome** | revisão do código (o mesmo das outras plataformas) |
| **Cloudflare Pages** | publica sozinho a partir do `main`, prévia por PR, sem teto de 1 GB para imagens, domínio já está lá |

## Publicação no Cloudflare Pages

- Comando de build: `npm run build` · pasta de saída: `dist`.
- Versão do Node: `.node-version` (24), a mesma do Mac e da verificação automática. O Node 24 roda as
  travas em TypeScript direto, sem compilar.
- O Cloudflare publica o `main` em ogma.galad.dev.br e gera uma prévia para cada PR.

## Como uma mudança chega ao ar

1. Issue (com "como isso serve ao objetivo" e "como conferir").
2. Ramo `tipo/assunto` (ex.: `feat/travas`, `conteudo/fontes-cesar`).
3. PR com o modelo preenchido, `Resolve #N`; verificação automática roda testes e build.
4. Prévia do Cloudflare no PR.
5. Merge no `main` → Cloudflare publica.

Mais tarde, se houver servidor próprio e uma função que peça banco (comentários, envio de fontes), ver
[decisão 0001](decisoes/0001-site-gerado-da-pasta.md).
