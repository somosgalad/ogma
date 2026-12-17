# Ogma

**Um lugar público e gratuito para estudar culturas a fundo — religião, modo de vida e arte — em que toda
informação aponta para a fonte de onde veio.**

Começa pelos **celtas** e cresce uma cultura por vez.

> Endereço: [ogma.galad.dev.br](https://ogma.galad.dev.br) · Situação: versão 1.1 no ar (v1.1.0), identidade "O fio", celtas e egípcios · próxima: fase 6, crescer (mais camadas e a próxima cultura, #18)

## O que tem (ou terá) aqui

| Parte | O que é |
|---|---|
| Aulas | escritas a partir das fontes; cada parágrafo cita de onde veio |
| Biblioteca | obras de domínio público completas, com tradução para o português lado a lado; fichas dos demais livros (o que trazem, trecho curto, onde achar) |
| Estudos e artigos | pesquisas acadêmicas do Brasil e do mundo, com autor |
| Arte | como cada povo fazia imagens e o máximo de imagens reais, com acervo e licença |
| Pesquisa | busca em tudo |

## A regra que não se quebra

Nada é inventado. Todo o conteúdo nasce da pasta [`cerebro/`](cerebro/): primeiro a fonte é registrada e
fichada, só depois o texto é escrito. Cada afirmação diz se é **atestada** nas fontes, **hipótese** de
estudioso ou **tradição/lenda posterior**. O site não é gerado se uma citação apontar para fonte que não
existe ou se um parágrafo de aula ficar sem fonte. Detalhes em [docs/metodo-de-pesquisa.md](docs/metodo-de-pesquisa.md).

## Por onde começar a ler

- [Objetivo](docs/objetivo.md) — o norte que todo passo percorre
- [Arquitetura](docs/arquitetura.md) — como o site é feito
- [Método de pesquisa](docs/metodo-de-pesquisa.md) — como o cérebro funciona
- [Decisões](docs/decisoes/) — o que foi decidido, quando e por quê
- [Como contribuir](CONTRIBUTING.md)

## Rodar no computador

```bash
npm install
npm run dev      # site em http://localhost:4321
npm test         # testes das travas
npm run build    # travas + site pronto em dist/
```

## Licenças

- Código: [MIT](LICENSE)
- Conteúdo escrito pelo Ogma: [CC BY-SA 4.0](LICENSE-CONTEUDO.md)
- Obras, imagens e trechos de terceiros seguem a licença de cada um, indicada na própria ficha.

Feito pela [Galad](https://galad.dev.br).
