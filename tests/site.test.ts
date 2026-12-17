// Testes da ponte entre o cérebro e as páginas (src/lib/cerebro.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ancora,
  autorCurto,
  definicaoEmHtml,
  obraLadoALado,
  slugAula,
  textoCorridoEmHtml,
  trechosDa,
} from "../src/lib/cerebro.ts";

// Desenho simples de citação, só para os testes do texto corrido.
const marca = (c: { fonte: string; local: string | null }) => `<a class="cita">${c.fonte}|${c.local}</a>`;

test("endereço da aula tira o número de ordem", () => {
  assert.equal(slugAula("celtas/aulas/02-druidas"), "druidas");
});

test("âncora do local vira texto simples, sem ponto nem acento", () => {
  assert.equal(ancora("VI.14"), "vi-14");
  assert.equal(
    ancora("Tratado do Ogam, Livro de Ballymote fol. 308b (Calder, p. 273)"),
    "tratado-do-ogam-livro-de-ballymote-fol-308b-calder-p-273",
  );
});

test("texto corrido: citação vira o link desenhado e o título ## desce para h3", () => {
  const html = textoCorridoEmHtml("## Quem fala\n\nUm [[fonte:cesar, VI.13]].", marca);
  assert.match(html, /<h3>Quem fala<\/h3>/);
  assert.match(html, /Um <a class="cita">cesar\|VI\.13<\/a>\./);
  assert.doesNotMatch(html, /\[\[/);
});

test("trechos do fichamento trazem a certeza à parte e sem a linha no texto", () => {
  const trechos = trechosDa("cesar-guerra-galica");
  const vi14 = trechos.find((t) => t.local === "VI.14");
  assert.equal(vi14?.certeza, "atestado");
  assert.doesNotMatch(vi14?.html ?? "", /Certeza/);
});

test("HTML cru e link javascript: do Markdown não viram código na página", () => {
  const html = textoCorridoEmHtml(
    'Texto <img src=x onerror=alert(1)> e [clique](javascript:alert(2)) [[fonte:cesar, VI" onmouseover="x]].',
    (c) => `<a data-cita="${c.local?.replace(/"/g, "&quot;")}">`,
  );
  assert.doesNotMatch(html, /<img/);
  assert.doesNotMatch(html, /javascript:/);
  assert.doesNotMatch(html, /" onmouseover="/);
});

test("link que começa com // (outro site disfarçado de interno) vira #", () => {
  const html = textoCorridoEmHtml(
    "Veja [aqui](//x.example/y) e [ali](/\\x.example) e [a](/&#47;x.example) [b](/&#92;x.example) [c](/&#9;/x.example) e [certo](/celtas).",
    () => "",
  );
  assert.doesNotMatch(html, /x\.example/);
  assert.match(html, /href="\/celtas"/);
});

test("obra lado a lado: cada parágrafo traz o inglês e a nossa tradução, verso a verso", () => {
  const trechos = obraLadoALado("imram-brain-meyer-1895");
  assert.equal(trechos.length, 66);
  assert.equal(trechos[0].local, "§ 1 (p. 2)");
  const quadra = trechos.find((t) => t.local.startsWith("§ 3 "));
  assert.match(quadra?.original ?? "", /apple-tree from Emain<br \/>/);
  assert.match(quadra?.traducao ?? "", /macieira de Emain<br \/>/);
});

test("o original do trecho leva o idioma (lang) para o leitor de tela", () => {
  const trechos = trechosDa("cesar-guerra-galica");
  assert.ok(trechos.some((t) => t.html.includes('<span lang="la">')));
});

test("definição do glossário mostra a fonte por extenso, com link ao trecho", () => {
  const html = definicaoEmHtml("Sacerdote *gaulês* [[fonte:cesar, VI.13]].", () => "César");
  assert.equal(
    html,
    'Sacerdote <em>gaulês</em> (<a class="cita-curta" href="/biblioteca/cesar#vi-13">César, VI.13</a>).',
  );
});

test("citações vizinhas do glossário dividem um parêntese; autor curto", () => {
  const html = definicaoEmHtml("Costume [[fonte:a, I.1]] [[fonte:b, II.2]].", (f) => f.toUpperCase());
  assert.match(html, /^Costume \(<a [^>]+>A, I\.1<\/a>; <a [^>]+>B, II\.2<\/a>\)\.$/);
  assert.equal(autorCurto({ autores: ["Caio Plínio Segundo (Plínio, o Velho)"] }), "Plínio, o Velho");
  assert.equal(autorCurto({ autores: ["Joseph Dunn (tradutor)"] }), "Joseph Dunn");
  assert.equal(
    autorCurto({ autores: ["A (tradutor)", "B"], citar_como: "Glossário de Cormac" }),
    "Glossário de Cormac",
  );
  assert.equal(
    autorCurto({ autores: ["Marcial Tenreiro-Bermúdez", "Pedro Moya-Maleno"] }),
    "Marcial Tenreiro-Bermúdez e outros",
  );
});

test("citação dentro de link ou citação malformada param o build com mensagem clara", () => {
  assert.throws(() => definicaoEmHtml('[c](https://a.b "[[fonte:x, 1]]")', () => "X"), /dentro de link/);
  assert.throws(() => textoCorridoEmHtml("Texto [[fonte: ]].", marca), /malformada/);
  assert.throws(() => textoCorridoEmHtml("Texto CITA9FIM.", marca), /marca interna/);
});
