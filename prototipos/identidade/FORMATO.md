# Formato das aulas vivas do Ogma

Cada aula é um arquivo `aulas/<id>.json`. O motor (`aula.js`) desenha os blocos na ordem da lista.
Modelo pronto e aprovado pela dona: `aulas/02-druidas.json`. Copie o jeito dele.

## Regra de ouro: nada inventado

- Todo fato vem do cérebro do Ogma (`cerebro/`): aulas em `cerebro/culturas/celtas/aulas/`, trechos fichados em
  `cerebro/fichamentos/<fonte>.md`, fontes em `cerebro/fontes/`, peças em `cerebro/imagens/`, termos em `cerebro/glossario/`.
- Citação = `[[fonte:<id-da-fonte>, <lugar>]]`, onde `<lugar>` é EXATAMENTE o título `## ...` do trecho no fichamento
  (ex.: `VI.14`, `V.31.2-5`, `p. 43`, `PDF p. 9`, `Cláudio 25.5`). Só cite trecho que existe.
- Cada frase com fato precisa de citação na própria frase, no bloco ou na carta (`cita`). Frase de ligação ("Passe as
  cartas") não precisa.
- Diga quem fala e o limite da fonte ("segundo César", "Plínio não viu", "é tradição medieval, séculos depois").
  Nível de certeza do trecho (atestado, hipótese, tradição) deve ser respeitado: hipótese não vira fato.
- Datas e números só se estiverem no cérebro (campo `ano` das fontes, `datacao` das peças, texto dos trechos).
- Não diga o que uma peça "retrata" se a ficha não disser.
- Português do Brasil, frases curtas, sem frase de propaganda. Nada de texto corrido longo: no máximo 2 parágrafos curtos
  por bloco `texto`, e use `texto` pouco.

## Campos da aula

```json
{ "id": "03-deuses-e-sacrificios", "titulo": "...", "resumo": "uma frase", "minutos": 8,
  "aula_cerebro": "03-deuses-e-sacrificios",   // id do .md original, ou null se a aula é nova
  "peca_capa": "<id de cerebro/imagens>",
  "aprofundar": { vídeo longo opcional, mesmos campos do bloco video },
  "blocos": [ ... ] }
```

## Blocos (campo `tipo`)

Campos comuns (opcionais) em blocos de seção: `rotulo` (palavra curta, vira "03 · Rótulo"), `titulo` (decifra do
ogam), `lead` (texto de entrada, com citações), `depois` (texto curto embaixo).

| tipo | campos | para quê |
|---|---|---|
| `abertura` | `peca`, `frase`, `fatos` [{n, rotulo}] (3), `legenda` | sempre o 1º. Fatos = números reais e marcantes |
| `baralho` | `cartas` [{nome, ano?, de?, ate?, diz, quem?, repare?, cita {fonte, lugar}, peca?, final?}], `modo` "cena" opcional | cartas que passam. `de/ate` = anos (negativo = a.C.) e desenham a régua do tempo. `modo: "cena"` = passo a passo numerado; a última com `final: true` (fica bronze) mostra o limite da fonte |
| `abas` | `abas` [{nome, texto, extra?}], `inicial` | 2 a 4 opções lado a lado |
| `numero` | `valor` (inteiro), `unidade`, `antes?`, `texto` | um número gigante que conta |
| `repare` | `texto` | observação crítica: quem fala, o que a fonte não diz |
| `curiosidade` | `texto`, `peca?` | "Você sabia?" com foto opcional |
| `video` | `id`, `titulo`, `canal`, `inscritos`, `duracao`, `idioma?`, `nota?` | vídeo do YouTube (ver regras abaixo) |
| `quiz` | `perguntas` [{frase, opcoes [3], certa, porque, aspas?}] | "Quem disse?" ou pergunta. `aspas: false` para pergunta que não é citação |
| `galeria` | `pecas` [ids] | peças reais: a pessoa escolhe na tira e vê grande com a ficha |
| `tempo` | `marcos` [{quando, titulo, texto}] | linha do tempo clicável (3 a 7 marcos) |
| `termos` | `termos` [ids de cerebro/glossario] | cartas de vocabulário que viram |
| `cena` | `rotulo`, `titulo`, `citacao` (trecho traduzido real), `paragrafos`, `nota` | momento imersivo escuro, 1 por aula no máximo |
| `vira` | `antes` {rotulo, texto}, `agora` {rotulo, texto}, `botao`, `voltar` | comparação "fonte antiga × estudo de hoje" |

Ritmo de uma boa aula (8 a 13 blocos): abertura → baralho ou abas → numero ou curiosidade → repare → video →
quiz → cena ou galeria → vira → termos. Varie; não repita o mesmo tipo em seguida.

## Vídeos

- Só de canal GRANDE (500 mil inscritos ou mais), sobre o tema da aula, que deixe incorporar. No máximo 1 no meio e 1
  em `aprofundar`. Sem vídeo bom, sem vídeo.
- Conferir de verdade antes de usar:
  `curl -s "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=ID&format=json"` (título e canal) e
  `curl -sL -A "Mozilla/5.0" -H "Accept-Language: pt-BR" "https://www.youtube.com/watch?v=ID" | grep -oE '"label":"[0-9,. ]+(mil|milhão|milhões) de inscritos"|"playableInEmbed":(true|false)|"lengthSeconds":"[0-9]+"'`
- Fuja de canal sensacionalista ("bizarre facts", "mistérios"); prefira pesquisador, museu, documentário.
- A `nota` diz o que se sabe do canal; nunca afirme o conteúdo de um vídeo que você não conferiu.

## Conferir

`node prototipos/identidade/conferir.mjs` (da pasta do projeto) aponta citação que não existe, peça ou termo
inexistente, bloco com campo faltando e vídeo sem conferência. Aula só está pronta com 0 erros.
