# Ogma — plataforma de estudo de culturas · documento do projeto

> Nome: **Ogma** [dela, 08/12], endereço **ogma.galad.dev.br**. Na tradição medieval irlandesa (o *Tratado do
> Ogam*, In Lebor Ogaim), Ogma é o inventor do ogam, a primeira escrita do irlandês; estudiosos discutem essa
> ligação (Britannica; livreto de Maynooth). O próprio nome já mostra o método: tradição de um lado, debate
> acadêmico do outro. Homônimo conhecido: biblioteca de gráficos "Ogma" da Linkurious (outro ramo, para
> programadores); não achei plataforma de estudo com o nome (busca em PT e EN, 08/12).
> Escrito em 08/12/2026, a partir da conversa com a dona do projeto.
> Marcação: **[dela]** = decidido por ela · **[proposta]** = escolha do Claude, ela pode mudar.

---

## 1. Objetivo (o norte que todo passo percorre)

**Um lugar público e gratuito para estudar culturas a fundo (religião, modo de vida, arte), em que toda
informação aponta para a fonte de onde veio.** [dela]

Começa pelos **celtas** e cresce, uma cultura por vez, até virar uma biblioteca de muitas culturas
(gregos, romanos e outras, do mundo todo). [dela]

**Por que existe** [dela]: livros sobre culturas antigas são difíceis de achar e de acessar; os antigos
guardam mais informação; estudar várias culturas ajuda pessoas diferentes a conviverem. A dona estuda os
celtas com um único livro, pequeno, e quer ir muito mais fundo.

**O que torna diferente** [dela]: a IA como ponte para conhecimento antigo que pouca gente acessa, mas
**sem inventar nada**. Tudo nasce de um *cérebro* de fontes pesquisadas; o conteúdo conecta o antigo com a
linguagem de hoje e sempre diz "isso foi assim, segundo tal fonte, de tal autor".

**Pergunta que todo passo responde antes de começar:** *isso ajuda alguém a estudar uma cultura com
informação real e conferível?* Se não ajuda, não entra.

### Como se sabe que deu certo
- A dona consegue estudar os celtas pela plataforma muito além do livro que tem, e desenhar a partir das
  imagens reais. [dela]
- Qualquer pessoa entra sem cadastro, explora, e de qualquer frase chega à fonte. [dela]
- Nenhuma afirmação sem fonte no ar (conferido por máquina a cada publicação). [proposta]

## 2. O que entra, o que fica de fora, o que seria fracasso

**Entra na primeira versão (celtas):**
- **Abertura** bonita (introdução), sem login. [dela]
- **Aulas** escritas a partir das fontes, com imagens e lista de fontes no fim. [dela]
- **Biblioteca:** o máximo de obras de domínio público **completas**, inclusive obscuras e não traduzidas;
  as não traduzidas ganham tradução para o português **lado a lado com o original**, marcada como
  "tradução feita com IA". [dela] O resto vira **ficha de livro**: o que traz, trecho curto citado, autor,
  ano, onde achar ou comprar. [dela]
- **Estudos e artigos:** pesquisas acadêmicas (Brasil e mundo), com autor e onde ler. [dela]
- **Arte:** como aquele povo fazia imagens (técnica, material, estilo) e o máximo de imagens **reais**
  (peças de museu, escavação, manuscrito), cada uma com origem e licença, para quem desenha estudar o
  estilo. [dela] Reconstrução moderna ou imagem de IA só entra marcada como tal. [proposta]
- **Pesquisa:** um campo só para buscar em tudo (aulas, obras, fichas, artigos, imagens). [dela]
- **Nível de certeza** em cada afirmação: *atestado nas fontes* · *hipótese de estudioso* · *tradição ou
  lenda posterior*. Muito do que circula sobre os celtas é invenção moderna, e isso fica claro. [proposta]
- **Página "Como pesquisamos"**: o método, os níveis de certeza e como sugerir uma fonte. [proposta]

**Tamanho da versão 1.0 (celtas)** [proposta, ela pode mudar]: cerca de 6 aulas, 30 fontes fichadas,
3 obras de domínio público completas (ao menos 1 com tradução nossa), 60 imagens reais, glossário inicial.
Depois disso, cada camada nova é um marco.

**Fica de fora agora (pode vir depois):** mapa interativo (os dados do Pleiades ficam anotados nas fontes para depois), contas, comentários, envio de fontes pelo público, banco de dados,
outras culturas além dos celtas, aulas em vídeo ou áudio, pagamento.

**Seria fracasso mesmo funcionando (anti-objetivos):**
- Qualquer afirmação sem fonte, ou fonte que não diz o que o texto afirma.
- Imagem de IA ou reconstrução passando por peça antiga.
- Livro protegido por direito autoral hospedado inteiro.
- Tela de login, paywall ou anúncio. [dela]
- Conteúdo "jogado", feito às pressas, ou organização frouxa no repositório. [dela]

## 3. O cérebro (a regra que impede inventar)

**Uma pasta só, `cerebro/`, é a única verdade do projeto.** [dela] Tudo que aparece no site sai dela; quando
o Claude escreve ou consulta qualquer coisa da plataforma, consulta a pasta, não a própria memória. [dela]
Não é preciso baixar tudo: a ficha da fonte basta quando o original está num acervo externo. [dela]

O fluxo é sempre: **pesquisar → registrar a fonte → fichar (trecho + página) → só então escrever.** [dela]

Estrutura [proposta]:

```
cerebro/
  fontes/            uma ficha por fonte (YAML): livro, artigo, estudo, manuscrito, peça, acervo
  fichamentos/       anotações por fonte: trecho citado, página, o que sustenta
  culturas/
    celtas/
      cultura.yaml   resumo, época, regiões, temas
      aulas/         aulas em Markdown, cada parágrafo cita fontes
      temas/         verbetes (religião, cotidiano, arte, divindades, lugares...)
  obras/             textos de domínio público: original + tradução, alinhados por trecho
  imagens/           ficha por imagem (peça, acervo, data, licença, link) + arquivo otimizado
  glossario/         termos, com fonte
```

Campos obrigatórios de uma **fonte** [proposta]: identificador, tipo, título, autor(es), ano, idioma,
editora ou periódico, ISBN/DOI quando houver, link ou onde achar, onde comprar, situação de direito
autoral (domínio público / protegido / licença aberta), tipo de fonte (primária antiga · estudo
acadêmico · divulgação), data da consulta.

**Citação no texto** [proposta]: marcação curta apontando para a fonte e a página, por exemplo
`[[fonte:cesar-guerra-galias, VI.14]]`, mais o nível de certeza do trecho.

**Fichamento com trecho literal** [proposta]: toda citação aponta para um fichamento que guarda o trecho
exato da fonte (ou a paráfrase marcada, quando o trecho não pode ser reproduzido). Assim a conferência
"a fonte diz mesmo isso?" é feita lendo o trecho ao lado da frase, sem caçar o livro.

**Quem confere o conteúdo** [dela, 08/12]: ela também está estudando e não tem como garantir que a fonte diz
o que a frase afirma; o conteúdo segue sem esperar a aprovação dela, e a conferência acontece com o estudo.
Para compensar [proposta]: (1) o conteúdo continua entrando por PR, por organização; (2) antes do merge, um
revisor independente (subagente que não escreveu a aula) lê cada frase ao lado do trecho fichado e aponta o
que não bate; (3) toda página tem "achou um erro?", que abre uma issue pronta no GitHub, sem coletar dado nosso.

**Livro dela** (conferido pela ficha catalográfica, foto de 08/12): *Celtas: deuses e ritos*, organizado por
João Eduardo Lupi e Adriana Zierer, coordenado por Silvia Vasconcelos. Cotia: Pandorga, 2024 (capa com o selo
BoraLê). 184 p., ISBN 978-65-5579-300-0. Protegido: entra como ficha, com trechos curtos e página a partir das
fotos que ela mandar.

**Tradução** [proposta]: quando já existe tradução acadêmica de domínio público (inglês, francês, alemão),
traduzimos a partir dela e dizemos de qual; o original aparece ao lado quando houver. Latim e grego podem
ser traduzidos direto, conferindo com a tradução existente. Irlandês antigo sem tradução nenhuma só entra
como "tradução experimental", com aviso forte. Modelo da obra: original · tradução-base · nossa tradução.

**Travas automáticas** (o site não é gerado se alguma falhar) [proposta]:
1. Toda citação aponta para uma fonte que existe em `cerebro/fontes/`.
2. Todo parágrafo de aula tem ao menos uma citação.
3. Toda ficha de fonte e de imagem tem os campos obrigatórios.
4. Toda imagem tem licença que permite exibir; toda obra completa está marcada como domínio público ou
   licença aberta.
5. Tradução antiga reaproveitada só entra com tradutor e data conferidos (tradução também tem direito
   autoral); cada imagem é filtrada pela licença real do item, não só pelo campo do acervo.
6. Toda tradução tem a marca "feita com IA" até alguém revisá-la.
7. Links das fontes conferidos periodicamente (aviso, não trava, porque sites externos caem).

## 3b. O que já existe (radar do Hermes, 08/12/2026)

Achei peças separadas muito boas, mas **não achei** plataforma que junte tudo em português (procurei em CELT/UCC,
Perseus/Scaife, Europeana, Met, Rijksmuseum, Domínio Público/MEC, Gutenberg, sacred-texts, Wikisource,
Pleiades/Trismegistos e buscas em PT e EN; faltou espanhol, alemão, Ásia e abrir os sites um a um).

| Existente | O que faz | O que não faz |
|---|---|---|
| CELT (celt.ucc.ie) | corpus de textos irlandeses antigos, gratuito, com edições citadas | quase sem tradução, nada em português, sem aulas nem galeria |
| Perseus / Scaife | grego e latim com tradução, aberto | não cobre celtas, sem português, sem didática |
| Gutenberg, sacred-texts, Wikisource | livros antigos de domínio público | sem curadoria, sem certeza vs. lenda, recontos misturados |
| Europeana, Met (CC0), Rijksmuseum | acervos de imagens com API | vitrine de objetos, não ensinam |
| Periódicos acadêmicos BR (SEER) | artigos em português | soltos, sem ligação com a fonte antiga |

**Brechas que a plataforma ocupa:** tradução em português lado a lado; rótulo certeza/hipótese/lenda moderna
(a mais original, e encaixa nos celtas pelo excesso de "neodruidismo"); aula com citação em cada afirmação;
galeria para quem desenha com licença por peça; um lugar que liga texto, objeto, mapa e artigo.

**Matéria-prima:** CELT, Perseus/Open Greek and Latin, Gutenberg, Wikisource (textos); Met, Rijksmuseum,
Europeana (imagens, IIIF); Pleiades/Pelagios (mapas); eDIL (dicionário de irlandês antigo); periódicos BR
(citados, nunca copiados). Licença conferida item a item.

Para falar em público: "não achei, e procurei em …", nunca "ninguém faz isso".

## 4. Como se constrói

### Caminhos considerados
| Caminho | A favor | Contra |
|---|---|---|
| **A. Site gerado da pasta, páginas prontas, no Cloudflare Pages** ← escolhido | Nada rodando para cair; grátis; rápido; a pasta continua a única verdade; sem teto de 1 GB para as imagens; o domínio galad.dev.br já está no Cloudflare; o Cloudflare publica sozinho a partir do `main` (mesmo esquema das outras plataformas) e gera prévia por PR | Imagens muito grandes podem precisar morar em acervo externo |
| B. Banco PostgreSQL próprio em servidor | Banco de verdade, esquema conhecido (Atalaia) | Ela ainda não tem servidor (deve comprar em 2027); hoje o banco não teria função: o conteúdo mora na pasta |
| C. GitHub Pages | Também publica sozinho, com domínio próprio | Teto de 1 GB por site; biblioteca de imagens chega lá |

Escolha: **A**. Ela pediu que o Claude decidisse entre GitHub Pages e Cloudflare. [dela: "você me diz qual
é o melhor"] Quando o servidor dela existir, reavaliar levar para lá com PostgreSQL **se** já houver função
que precise de banco (comentários, envio de fontes). A mudança não perde nada, porque o conteúdo está na pasta.

### Peças [proposta]
- **Astro 7** (gerador de site; versão atual 7.4.x, conferida no npm em 08/12/2026): cada pasta do cérebro
  vira uma "coleção" com esquema; campo faltando ou citação quebrada **impede a geração**.
- **Pagefind 1.6** (busca dentro do próprio site, sem servidor).
- TypeScript; Biome para revisão do código; Playwright para testes das telas.
- Código comentado em português, explicando o porquê (regra da pasta de projetos).
- Imagens otimizadas na geração; as muito grandes exibidas direto do acervo do museu quando ele permitir.

### Repositório e GitHub (organização máxima) [dela: Kanban, issues, PR, tudo; usar o máximo do GitHub]
- Repositório **público** na organização **somosgalad** (subdomínio é da Galad). [proposta]
- Pasta local `~/Documents/VScode/ogma.nosync` (repositório próprio, como o Phantastes; `.nosync`
  evita as cópias " 2" do iCloud). [proposta]
- **Documentação no repositório:** README, `docs/objetivo.md`, `docs/arquitetura.md`, `docs/metodo-de-pesquisa.md`,
  `docs/decisoes/` (um arquivo por decisão importante, com data e motivo), CONTRIBUTING, CHANGELOG.
- **Modelos de issue** (formulários): Nova função · Correção · Nova fonte · Conferir fonte · Nova obra/tradução ·
  Nova imagem · Nova cultura. Cada um pede o vínculo com o objetivo e como conferir que ficou pronto.
- **Modelo de PR** com lista de conferência: qual issue resolve, como serve ao objetivo, travas verdes,
  prints quando mexe em tela.
- **Etiquetas** por tipo, área (cérebro, site, design, infraestrutura) e prioridade.
- **Marcos** = fases (seção 5).
- **Project (Kanban)** com colunas A fazer · Fazendo · Em revisão · Feito e campos Fase, Área, Prioridade.
- **Proteção do `main`:** só entra por PR.
- **Verificação automática** (GitHub Actions) a cada PR: gerar o site, rodar as travas, testes. Na Galad o
  Actions nunca rodou (atalaia: zero execuções); conferir na fase 0 e, se estiver bloqueado, as mesmas
  verificações rodam por script antes de cada envio.
- **Prévia por PR** pelo Cloudflare; merge só com o "pode" dela.
- **Releases** ao fechar cada fase, com o que mudou.
- Commits sem coautoria do Claude (regra dela para repositórios públicos).

### Quem faz o quê [proposta]
| Papel | Quem |
|---|---|
| Pesquisa e cérebro (fontes, fichamentos, traduções, aulas) | Claude, com Hermes/Eliza para ampliar a busca; ela lê e aponta o que está fraco |
| Arquitetura e código | Claude, com revisão do Hefesto |
| Design (abertura, leitura, navegação) | squad /atelie: Pítia → Dédalo → Calíope → Zéfiro → Linceu; nada chega a ela sem o Linceu |
| Segurança antes de ir ao ar | Ares (portão) |
| Lista de publicação | Héstia |
| Aprovação de cada fase e de cada merge | ela |

Ela quer ver o código depois: tudo organizado em pastas e legível no VS Code. [dela]

## 5. Fases (cada uma termina com algo que ela vê e aprova)

0. **Base:** repositório `somosgalad/ogma`, documentação, estrutura do GitHub (modelos, etiquetas, marcos, Kanban, proteção),
   esqueleto do Astro, esquemas do cérebro e travas automáticas, publicação de uma página provisória no
   subdomínio ogma.galad.dev.br.
1. **Cérebro dos celtas, primeira camada:** fontes antigas (autores gregos e romanos que escreveram sobre os
   celtas, textos irlandeses e galeses medievais), estudos acadêmicos de referência, acervos de imagens com
   licença aberta. Ela vê a lista de fontes (sem precisar conferir uma a uma) antes das aulas.
2. **Design:** abertura, página de cultura, leitura de aula, ficha de livro, obra lado a lado, galeria,
   busca. Via /atelie, com referências reais e as regras anti-"cara de IA". Ela aprova vendo.
3. **Telas com o conteúdo real:** biblioteca, aulas, arte, busca, "Como pesquisamos".
4. **Primeira obra traduzida lado a lado** (escolhida com ela entre as que a fase 1 encontrar).
5. **Ir ao ar:** Ares, Linceu, lista da Héstia, os itens da seção 4 das regras da pasta de projetos
   (página de privacidade simples dizendo que não coleta dados nem usa rastreio, canal de contato,
   identificação no rodapé, acessibilidade básica), "aprovado" dela. Release 1.0.
6. **Depois:** mais camadas dos celtas; próxima cultura (gregos? romanos?) escolhida por ela.

## 6. Em aberto

**Dela:**
- ~~Licença~~ decidida [dela, 08/12]: conteúdo CC BY-SA 4.0, código MIT.

**Fica com quem constrói:** detalhes dos esquemas, nomes de pastas internas do site, ferramentas de teste,
formato exato da marcação de citação, como as imagens grandes são servidas.
