# Método de pesquisa

## O fluxo, sempre nesta ordem

1. **Pesquisar** — achar a fonte (texto antigo, estudo acadêmico, peça de acervo).
2. **Registrar** — criar a ficha em `cerebro/fontes/<id>.yaml`.
3. **Fichar** — guardar em `cerebro/fichamentos/<id>.md` o trecho exato e onde ele está (página, capítulo,
   verso). Quando o trecho não pode ser reproduzido (obra protegida, trecho longo), uma paráfrase marcada.
4. **Escrever** — só então a aula ou o verbete, citando o fichamento.

O que não está no cérebro não existe para o Ogma. Ninguém (pessoa ou IA) escreve de memória.

## Formato do fichamento

`cerebro/fichamentos/<id-da-fonte>.md`, um bloco por passagem:

```markdown
---
fonte: cesar-guerra-galica
---

## VI.13
> trecho exato, copiado da edição registrada na ficha (no idioma dela)

- **Tradução (IA):** a passagem em português, quando a edição não é em português
- **Sustenta:** o que esta passagem permite afirmar
- **Certeza:** atestado | hipotese | tradicao
```

O trecho é sempre **copiado** da página ou do livro consultado, nunca reescrito de memória. Obra protegida:
só trecho curto (até umas 3 linhas) ou paráfrase marcada como tal.

## Como citar

No meio do texto, logo depois da afirmação:

```
César diz que os druidas não punham seus ensinamentos por escrito [[fonte:cesar-guerra-galica, VI.14]].
```

- `cesar-guerra-galica` é o `id` da ficha em `cerebro/fontes/`.
- Depois da vírgula, o local dentro da fonte (opcional, mas sempre que possível).

## Níveis de certeza

Cada afirmação de aula pertence a um destes:

| Nível | Quer dizer | Exemplo de uso |
|---|---|---|
| **atestado** | está nas fontes antigas ou na arqueologia | uma inscrição, um objeto escavado, um autor antigo |
| **hipótese** | interpretação de estudioso, discutida | "para tal autor, este deus seria…" |
| **tradição** | lenda, tradição medieval ou invenção moderna | textos escritos séculos depois, neodruidismo |

Os celtas quase não deixaram escrita; muito do que circula sobre eles é tradição posterior. Dizer isso com
clareza é parte do valor do Ogma.

## Tipos de fonte

- **primária antiga** — texto ou objeto da época, ou o mais próximo dela (autores gregos e romanos,
  manuscritos medievais, inscrições, peças).
- **estudo acadêmico** — livro ou artigo de pesquisador, com método e referências.
- **divulgação** — livro para o público geral; útil como porta de entrada, nunca como única fonte de uma afirmação forte.

## Traduções

- Se já existe tradução acadêmica em domínio público (inglês, francês, alemão), traduzimos a partir dela e
  dizemos qual. O original aparece ao lado quando houver.
- Latim e grego podem ser traduzidos direto, conferindo com a tradução existente.
- Irlandês antigo sem tradução nenhuma entra só como **tradução experimental**, com aviso forte.
- Toda tradução nossa leva a marca "feita com IA" até alguém revisá-la.
- Tradução antiga também tem direito autoral: só entra com tradutor e data conferidos.

## Imagens

- Só peças reais (museu, escavação, manuscrito), cada uma com acervo, datação, link e licença.
- Licenças aceitas: domínio público, CC0, CC BY, CC BY-SA. A licença é conferida no item, não só no campo
  que o acervo devolve.
- Reconstrução moderna ou imagem de IA só entra marcada como tal.

## Quem confere

A dona do projeto também está estudando e não faz a conferência fonte a fonte. Por isso:

1. Todo conteúdo entra por PR.
2. Antes do merge, um revisor que **não escreveu** o texto lê cada frase ao lado do trecho fichado e
   aponta o que não bate.
3. Toda página tem "achou um erro?", que abre uma issue pronta no GitHub.
4. As travas automáticas conferem o resto (seção abaixo).

## Travas automáticas

O site não é gerado (`npm run build` falha) se:

1. uma citação aponta para fonte que não existe;
2. um parágrafo de aula não tem nenhuma citação;
3. uma ficha de fonte ou de imagem não tem os campos obrigatórios;
4. uma imagem tem licença fora da lista aceita, ou uma obra completa não é domínio público/licença aberta;
5. uma tradução nossa não tem a marca "feita com IA" nem revisor;
6. uma aula cita fonte sem fichamento, ou um local que não está no fichamento (fichar antes de escrever).

O revisor independente segue o roteiro em [revisor-independente.md](revisor-independente.md).

Links externos quebrados geram aviso, não falha (sites caem e voltam).
