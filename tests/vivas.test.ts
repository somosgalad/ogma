// Testes das travas das aulas vivas (scripts/travas/vivas.ts). Cada teste monta um cérebro de mentira numa
// pasta temporária com UMA aula válida, estraga uma coisa só e confere que a trava aponta exatamente aquilo.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { verificarVivas } from "../scripts/travas/vivas.ts";

const FONTE = `id: cesar\ntipo: livro\ntitulo: Guerra da Gália\nautores: [César]\nano: "c. 50 a.C."\nidioma: la\ndireito_autoral: dominio-publico\ncategoria: primaria-antiga\nconsultado_em: 2026-12-08\n`;
const FICHA = `---\nfonte: cesar\n---\n\n## VI.14\n> Magnum ibi numerum versuum ediscere dicuntur.\n\n- **Certeza:** atestado\n`;
const PECA = `id: cabeca\ntitulo: Cabeça\ncultura: celtas\ndatacao: x\nacervo: x\nlink: https://a.b\nlicenca: cc0\nreconstrucao_moderna: false\n`;
const TERMO = `id: druida\ntermo: Druida\ndefinicao: "Sacerdote [[fonte:cesar, VI.14]]."\n`;

const CURSO = {
  slug: "celtas",
  cultura: "Os celtas",
  numero: "01",
  regiao: "Europa",
  chamada: "Chamada.",
  destaque: "cabeca",
  pecas: ["cabeca"],
  modulos: [{ n: "I", titulo: "Crenças", descricao: "Ritos.", aulas: [{ id: "02-druidas", titulo: "Druidas" }] }],
};

// Uma aula pequena e correta: abertura, baralho com cita, repare, quiz e termos.
function aula() {
  return {
    id: "02-druidas",
    titulo: "Druidas",
    resumo: "Quem eram.",
    minutos: 8,
    aula_cerebro: null,
    peca_capa: "cabeca",
    blocos: [
      { tipo: "abertura", peca: "cabeca", frase: "Não escreviam [[fonte:cesar, VI.14]]." },
      {
        tipo: "baralho",
        titulo: "Quem fala",
        cartas: [{ nome: "César", diz: "Decoravam versos.", cita: { fonte: "cesar", lugar: "VI.14" } }],
      },
      { tipo: "repare", texto: "Quem fala é um general [[fonte:cesar, VI.14]]." },
      { tipo: "repare", texto: "Repare de novo [[fonte:cesar, VI.14]]." },
      {
        tipo: "quiz",
        perguntas: [{ frase: "Quem disse?", opcoes: ["César", "Plínio"], certa: "César", porque: "Foi ele." }],
      },
      { tipo: "termos", termos: ["druida"] },
    ],
  };
}

type Aula = ReturnType<typeof aula>;

// Monta o cérebro com a aula (já estragada pelo teste) e devolve os problemas que a trava achou.
function conferir(estragar: (a: Aula) => void = () => {}, curso: object = CURSO): string {
  const raiz = mkdtempSync(join(tmpdir(), "ogma-vivas-"));
  const a = aula();
  estragar(a);
  const arquivos: Record<string, string> = {
    "fontes/cesar.yaml": FONTE,
    "fichamentos/cesar.md": FICHA,
    "imagens/cabeca.yaml": PECA,
    "glossario/druida.yaml": TERMO,
    "culturas/celtas/curso.json": JSON.stringify(curso),
    "culturas/celtas/vivas/02-druidas.json": JSON.stringify(a),
  };
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(raiz, caminho)), { recursive: true });
    writeFileSync(join(raiz, caminho), conteudo);
  }
  return verificarVivas(raiz).join("\n");
}

test("aula viva correta passa (e dois 'repare' seguidos são permitidos)", () => {
  assert.equal(conferir(), "");
});

test("citação no texto para lugar que não foi fichado", () => {
  assert.match(
    conferir((a) => {
      a.blocos[0].frase = "Frase [[fonte:cesar, VI.99]].";
    }),
    /blocos\[0\]\.frase: lugar "VI\.99" não fichado em cesar/,
  );
});

test("cita de carta para fonte que não existe", () => {
  assert.match(
    conferir((a) => {
      a.blocos[1].cartas = [{ nome: "X", diz: "Y.", cita: { fonte: "inventada", lugar: "1" } }];
    }),
    /carta 1: fonte "inventada" não existe/,
  );
});

test("carta sem cita e sem citação no texto", () => {
  assert.match(
    conferir((a) => {
      a.blocos[1].cartas = [{ nome: "X", diz: "Sem fonte." }];
    }),
    /carta 1: sem citação/,
  );
});

test("citação sem lugar e citação malformada", () => {
  assert.match(
    conferir((a) => {
      a.blocos[2].texto = "Frase [[fonte:cesar]].";
    }),
    /sem lugar/,
  );
  assert.match(
    conferir((a) => {
      a.blocos[2].texto = "Frase [[fonte: ]].";
    }),
    /citação malformada/,
  );
});

test("peça e termo que não existem", () => {
  assert.match(
    conferir((a) => {
      a.blocos[0].peca = "sumida";
    }),
    /peça "sumida" não existe/,
  );
  assert.match(
    conferir((a) => {
      a.blocos[5].termos = ["sumido"];
    }),
    /termo "sumido" não existe no glossário/,
  );
});

test("campo obrigatório faltando aparece com o caminho", () => {
  assert.match(
    conferir((a) => {
      delete (a.blocos[0] as { frase?: string }).frase;
    }),
    /campo "blocos\.0\.frase"/,
  );
});

test("quiz com a 'certa' fora das opções", () => {
  assert.match(
    conferir((a) => {
      a.blocos[4].perguntas = [{ frase: "Quem?", opcoes: ["A", "B"], certa: "C", porque: "." }];
    }),
    /pergunta 1: "certa" não está nas opções/,
  );
});

test("o 1º bloco tem de ser a abertura", () => {
  assert.match(
    conferir((a) => void a.blocos.shift()),
    /o 1º bloco deve ser "abertura"/,
  );
});

test("dois blocos seguidos do mesmo tipo (fora o repare) são recusados", () => {
  assert.match(
    conferir((a) => void a.blocos.splice(2, 0, structuredClone(a.blocos[1]))),
    /bloco 3 \(baralho\): mesmo tipo do bloco anterior/,
  );
});

test("aula fora do curso.json e curso com slug errado", () => {
  const semAula = { ...CURSO, modulos: [{ ...CURSO.modulos[0], aulas: [{ id: "01-outra", titulo: "Outra" }] }] };
  assert.match(conferir(undefined, semAula), /não está no curso\.json/);
  assert.match(conferir(undefined, { ...CURSO, slug: "gauleses" }), /slug "gauleses" diferente da pasta "celtas"/);
});

test("JSON quebrado é apontado sem derrubar a conferência", () => {
  const raiz = mkdtempSync(join(tmpdir(), "ogma-vivas-"));
  mkdirSync(join(raiz, "culturas/celtas/vivas"), { recursive: true });
  writeFileSync(join(raiz, "culturas/celtas/curso.json"), JSON.stringify(CURSO));
  writeFileSync(join(raiz, "culturas/celtas/vivas/02-druidas.json"), "{ quebrado");
  assert.match(verificarVivas(raiz).join("\n"), /02-druidas\.json: JSON inválido/);
});
