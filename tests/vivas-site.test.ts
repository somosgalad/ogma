// Testes da ponte entre as aulas vivas e as páginas (src/lib/vivas.ts): o texto com citação que vira HTML,
// o trecho que a gaveta mostra e a ordem do curso.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { AulaViva, Curso } from "../src/lib/esquema-vivas.ts";
import {
  autorDoRotulo,
  citacoesDaAula,
  filaDoCurso,
  idiomaDoRotulo,
  rotuloCita,
  textoVivo,
  trechoGaveta,
} from "../src/lib/vivas.ts";

const autor = () => "César";

test("citação vira link para o trecho na biblioteca, com a chave que abre a gaveta", () => {
  const html = textoVivo("Não escreviam [[fonte:cesar-guerra-galica, VI.14]].", autor);
  assert.equal(
    html,
    'Não escreviam <a class="cita" href="/biblioteca/cesar-guerra-galica#vi-14" data-cita="cesar-guerra-galica|VI.14"><i aria-hidden="true"></i>César VI.14</a>.',
  );
});

test("texto do JSON é escapado; só **negrito** vira tag", () => {
  const html = textoVivo('<img src=x onerror=alert(1)> e **forte** e "aspas"', autor);
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img/);
  assert.match(html, /<b>forte<\/b>/);
  assert.match(html, /&quot;aspas&quot;/);
});

test("lugar com aspas não escapa do atributo", () => {
  const html = textoVivo('X [[fonte:cesar, VI" onmouseover="x]].', autor);
  assert.doesNotMatch(html, /" onmouseover="/);
  assert.match(html, /data-cita="cesar\|VI&quot; onmouseover=&quot;x"/);
});

test("citação sem lugar para o build (as travas já barram; esta é a segunda rede)", () => {
  assert.throws(() => textoVivo("X [[fonte:cesar]].", autor), /sem lugar/);
});

test("rótulo curto: sem prenome romano e sem o parêntese do lugar", () => {
  assert.equal(autorDoRotulo("Caio Júlio César"), "César");
  assert.equal(autorDoRotulo("Plínio, o Velho"), "Plínio");
  assert.equal(rotuloCita("Olivieri", "p. 97 (Resumo)"), "Olivieri p. 97");
});

test("citações da aula: texto, cartas, texto corrido e termos, sem repetir", () => {
  const aula = {
    blocos: [
      { tipo: "abertura", frase: "A [[fonte:a, 1]] e de novo [[fonte:a, 1]]." },
      { tipo: "baralho", cartas: [{ nome: "X", diz: "Y", cita: { fonte: "b", lugar: "2" } }] },
    ],
  } as unknown as AulaViva;
  const todas = citacoesDaAula(aula, "Corrido [[fonte:c, 3]].", "Termo [[fonte:d, 4]].");
  assert.deepEqual(
    todas.map((c) => `${c.fonte}|${c.lugar}`),
    ["a|1", "b|2", "c|3", "d|4"],
  );
});

test("trecho da gaveta: tradução por IA, o que sustenta, certeza e o original por idioma", () => {
  const t = trechoGaveta("cesar-guerra-galica", "VI.14");
  assert.ok(t);
  assert.equal(t.certeza, "atestado");
  assert.equal(t.traducaoIa, true);
  assert.match(t.traducao ?? "", /^Os druidas costumam ficar longe da guerra/);
  assert.match(t.sustenta ?? "", /isentos de guerra/);
  assert.deepEqual(
    t.citacoes.map((c) => idiomaDoRotulo(c.rotulo)),
    ["la", "en"],
  );
  assert.equal(trechoGaveta("cesar-guerra-galica", "não existe"), null);
});

test("fila do curso numera as aulas de todos os módulos em sequência", () => {
  const curso = {
    modulos: [
      { n: "I", titulo: "A", descricao: "", aulas: [{ id: "01-a", titulo: "A" }] },
      {
        n: "II",
        titulo: "B",
        descricao: "",
        aulas: [
          { id: "02-b", titulo: "B" },
          { id: "03-c", titulo: "C" },
        ],
      },
    ],
  } as unknown as Curso;
  assert.deepEqual(
    filaDoCurso(curso).map((a) => `${a.n}:${a.id}:${a.modulo.n}`),
    ["1:01-a:I", "2:02-b:II", "3:03-c:II"],
  );
});
