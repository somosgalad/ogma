# Mudanças

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Cada fase fechada vira uma versão.

## [Não lançado]

## [1.1.0] — 17/12/2026 · Identidade "O fio" e duas culturas (#44)
O protótipo aprovado pela dona virou o site inteiro.
### Conteúdo
- Aulas vivas: 15 dos celtas (4 novas: o ogam, o Outro Mundo, o estilo La Tène e o tempo sagrado) e 10 dos egípcios, a segunda cultura. Cada frase com a fonte e o nível de certeza; as travas barram frase sem fonte.
- 74 fontes, 75 termos no glossário e 93 imagens com licença conferida.
- Vídeos curtos nas aulas (TED-Ed e Museu Britânico), carregados só depois do clique, por youtube-nocookie.
### Site
- Identidade "O fio" em todas as páginas e escolha da cultura na abertura e no menu.
- Abertura sem 3D, com efeitos leves (pedido da dona): parallax, números gigantes, faixas com as fontes, lente na grade, lupa nas fotos e "Ogma" que vira ogam perto do mouse. Medida a 60 quadros por segundo; com "reduzir movimento" fica parada e completa. A cena 3D (decisão 0005) saiu.
- Política de privacidade: seção "Vídeos das aulas" (miniaturas de i.ytimg.com e vídeo do YouTube só com clique). CSP ajustada.
- Favicon.

## [1.0.0] — 08/12/2026 · Fase 5 (Versão 1.0)
O tamanho combinado para a 1.0 em `docs/objetivo.md`, cumprido: 6 aulas, 30 fontes fichadas, 60 imagens reais, glossário inicial e obras completas (a Viagem de Bran inteira, traduzida; as demais com o texto completo a um clique, decisão da dona em 08/12).
### Conteúdo
- *Immram Brain* completo: §§ 31 a 66, inglês de Meyer conferido contra as páginas 16-34 digitalizadas e português feito com IA, ainda sem revisão humana.
- Glossário com 30 termos (/glossario, no menu): cada definição cita o trecho fichado; onde as fontes discordam, cita as duas.
- Três fontes antigas novas (Políbio, Tito Lívio, Suetônio): 30 fontes com trechos fichados.
- 31 imagens novas (62 no total), com licença conferida em cada uma: cabeças e estelas de pedra, pedras com ogam, Glauberg, Strettweg, Vix, carnyx, moedas, cerâmica de Hallstatt.
### Site
- http:// sempre leva a https:// e a Cloudflare não injeta mais estatísticas (Cache-Control no-transform).
- Auditorias finais: Ares (portão liberado, achados corrigidos) e Linceu (12 achados corrigidos: contraste das citações, abertura no celular, menu, foco, peças).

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
