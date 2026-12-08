# Mudanças

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Cada fase fechada vira uma versão.

## [Não lançado]
### Conteúdo
- *Immram Brain* completo: §§ 31 a 66 (viagem, canto de Manannán e volta de Bran), inglês de Meyer conferido contra as páginas 16-34 digitalizadas e português feito com IA, ainda sem revisão humana.

## [0.4.0] — 08/12/2026 · Fases 1 a 4
### Cérebro dos celtas (fase 1)
- 36 fontes na biblioteca, entre elas 16 estudos acadêmicos (10 com trechos fichados, #8), 6 obras em domínio público e 32 imagens de acervo com licença conferida.
- Seis aulas, cada frase com a fonte e o nível de certeza (atestado, hipótese, tradição).
### Design e telas (fases 2 e 3)
- Visual frio aprovado (decisão 0005): abertura com a pedra de ogam em 3D, som opcional e botão para pausar a animação.
- Leitura de aula com citações numeradas que abrem o trecho original ao lado do texto.
- Biblioteca com as fichas, galeria de peças para quem desenha, busca (Pagefind, no próprio site) e "Como pesquisamos".
- Segurança: CSP, cabeçalhos (HSTS, X-Frame-Options, nosniff) e links só em https, conferidos pelo Ares.
- Acessibilidade: correções dos 15 achados do Linceu (foco, teclado, contraste, idioma do original, painel que travava cliques).
### Primeira tradução (fase 4)
- *Immram Brain* lado a lado: §§ 1 a 30, inglês de Meyer (1895) e português feito com IA, ainda sem revisão humana.
### Ainda não é a 1.0
- Faltam para o tamanho de `docs/objetivo.md`: mais imagens, obras inteiras, glossário e o original em irlandês antigo (#17).

## [0.1.0] — 08/12/2026 · Fase 0 (Base)
- Documentação: objetivo, arquitetura, método de pesquisa e decisões.
- Esqueleto do site (Astro) e do cérebro, com esquemas.
- Travas que impedem conteúdo sem fonte.
- Organização no GitHub: modelos de issue e PR, etiquetas, marcos, Kanban, verificação automática, main protegido.
- No ar em https://ogma.galad.dev.br (Cloudflare Workers com arquivos estáticos), com prévia por PR.
