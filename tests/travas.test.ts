// Testes das travas do cérebro. Cada teste monta um cérebro de mentira numa pasta temporária
// (Arrumar), roda a verificação (Agir) e confere o resultado (Conferir).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { extrairCitacoes, paragrafosSemFonte } from "../scripts/travas/citacoes.ts";
import { lerFichamento, montarPares } from "../scripts/travas/fichamentos.ts";
import { verificarCerebro } from "../scripts/travas/regras.ts";

// Cria um cérebro temporário com os arquivos pedidos ({ "caminho": "conteúdo" }).
function cerebro(arquivos: Record<string, string>): string {
  const raiz = mkdtempSync(join(tmpdir(), "ogma-"));
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(raiz, caminho)), { recursive: true });
    writeFileSync(join(raiz, caminho), conteudo);
  }
  return raiz;
}

const FONTE_CESAR = `id: cesar\ntipo: livro\ntitulo: Guerra da Gália\nautores: [César]\nano: "c. 50 a.C."\nidioma: la\ndireito_autoral: dominio-publico\ncategoria: primaria-antiga\nconsultado_em: 2026-12-08\n`;
const aula = (corpo: string) =>
  `---\ntitulo: Druidas\ncultura: celtas\nordem: 1\nresumo: Quem eram.\n---\n\n${corpo}\n`;

test("extrai fonte e local de uma citação", () => {
  assert.deepEqual(extrairCitacoes("Texto [[fonte:cesar, VI.14]]."), [{ fonte: "cesar", local: "VI.14" }]);
});

test("aceita citação sem local e com espaços a mais", () => {
  assert.deepEqual(extrairCitacoes("a [[fonte:cesar]] b [[ fonte: tacito ,  12 ]]"), [
    { fonte: "cesar", local: null },
    { fonte: "tacito", local: "12" },
  ]);
});

test("parágrafo com citação só no fim conta como citado; títulos não exigem fonte", () => {
  const md = aula("# Os druidas\n\nPrimeira frase. Segunda frase [[fonte:cesar, VI.13]].\n\nParágrafo sem nada.");
  assert.deepEqual(paragrafosSemFonte(md), ["Parágrafo sem nada."]);
});

test("listas e citações em bloco também exigem fonte", () => {
  const md = aula("- item solto\n- outro\n\n> bloco sem fonte");
  assert.equal(paragrafosSemFonte(md).length, 2);
});

test("cérebro vazio passa", () => {
  assert.deepEqual(verificarCerebro(cerebro({})), []);
});

test("cérebro correto passa", () => {
  const raiz = cerebro({
    "fontes/cesar.yaml": FONTE_CESAR,
    "fichamentos/cesar.md": `---\nfonte: cesar\n---\n\n## VI.14\n> trecho\n`,
    "culturas/celtas/aulas/druidas.md": aula("Os druidas ensinavam de memória [[fonte:cesar, VI.14]]."),
  });
  assert.deepEqual(verificarCerebro(raiz), []);
});

test("recusa citação para fonte que não existe", () => {
  const raiz = cerebro({ "culturas/celtas/aulas/druidas.md": aula("Frase [[fonte:inventada, 1]].") });
  assert.match(verificarCerebro(raiz).join("\n"), /fonte "inventada" não existe/);
});

test("recusa parágrafo de aula sem fonte", () => {
  const raiz = cerebro({ "fontes/cesar.yaml": FONTE_CESAR, "culturas/celtas/aulas/druidas.md": aula("Frase solta.") });
  assert.match(verificarCerebro(raiz).join("\n"), /parágrafo sem fonte/);
});

test("recusa ficha de fonte cujo id não bate com o nome do arquivo", () => {
  const raiz = cerebro({ "fontes/outro-nome.yaml": FONTE_CESAR });
  assert.match(verificarCerebro(raiz).join("\n"), /id "cesar" diferente do nome do arquivo/);
});

test("recusa id com maiúscula ou acento", () => {
  const raiz = cerebro({ "fontes/César.yaml": FONTE_CESAR.replace("id: cesar", "id: César") });
  assert.match(verificarCerebro(raiz).join("\n"), /id inválido/);
});

test("recusa imagem com licença fora da lista", () => {
  const raiz = cerebro({
    "imagens/peca.yaml":
      "id: peca\ntitulo: Peça\ncultura: celtas\ndatacao: x\nacervo: x\nlink: x\nlicenca: todos-os-direitos\nreconstrucao_moderna: false\n",
  });
  assert.match(verificarCerebro(raiz).join("\n"), /licença "todos-os-direitos" não permitida/);
});

test("recusa obra completa de fonte protegida", () => {
  const raiz = cerebro({
    "fontes/livro-novo.yaml": FONTE_CESAR.replace("id: cesar", "id: livro-novo").replace(
      "dominio-publico",
      "protegido",
    ),
    "obras/livro-novo/obra.yaml": "fonte: livro-novo\ntraducao_nossa: false\n",
  });
  assert.match(verificarCerebro(raiz).join("\n"), /obra protegida/);
});

test("recusa tradução nossa sem marca de IA nem revisor", () => {
  const raiz = cerebro({
    "fontes/cesar.yaml": FONTE_CESAR,
    "obras/cesar/obra.yaml": "fonte: cesar\ntraducao_nossa: true\ntraducao_ia: false\n",
  });
  assert.match(verificarCerebro(raiz).join("\n"), /tradução sem a marca/);
});

const termo = (definicao: string) => `id: druida\ntermo: Druida\ndefinicao: "${definicao}"\n`;

test("recusa termo do glossário sem fonte ou com fonte inexistente", () => {
  assert.match(verificarCerebro(cerebro({ "glossario/druida.yaml": termo("Sacerdote.") })).join("\n"), /sem fonte/);
  const raiz = cerebro({ "glossario/druida.yaml": termo("Sacerdote [[fonte:sumida, I.1]].") });
  assert.match(verificarCerebro(raiz).join("\n"), /fonte "sumida" não existe/);
});

// --- Fichamento obrigatório (issue #11): a aula só cita passagem que já foi fichada ---

const FICHA_CESAR = `---\nfonte: cesar\n---\n\n## VI.14\n> They are said there to learn by heart a great number of verses.\n\n- **Certeza:** atestado\n`;

test("glossário só cita passagem fichada, com local", () => {
  const base = { "fontes/cesar.yaml": FONTE_CESAR, "fichamentos/cesar.md": FICHA_CESAR };
  const sem = verificarCerebro(cerebro({ ...base, "glossario/druida.yaml": termo("Sacerdote [[fonte:cesar]].") }));
  assert.match(sem.join("\n"), /sem local/);
  const outro = verificarCerebro(
    cerebro({ ...base, "glossario/druida.yaml": termo("Sacerdote [[fonte:cesar, VI.13]].") }),
  );
  assert.match(outro.join("\n"), /não fichado/);
  const certo = verificarCerebro(
    cerebro({ ...base, "glossario/druida.yaml": termo("Sacerdote [[fonte:cesar, VI.14]].") }),
  );
  assert.deepEqual(certo, []);
});

test("lê os blocos do fichamento pelo local", () => {
  const blocos = lerFichamento(FICHA_CESAR);
  assert.deepEqual([...blocos.keys()], ["VI.14"]);
  assert.match(blocos.get("VI.14") ?? "", /learn by heart/);
});

test("recusa citação de fonte sem fichamento", () => {
  const raiz = cerebro({
    "fontes/cesar.yaml": FONTE_CESAR,
    "culturas/celtas/aulas/druidas.md": aula("Frase [[fonte:cesar, VI.14]]."),
  });
  assert.match(verificarCerebro(raiz).join("\n"), /fonte "cesar" citada sem fichamento/);
});

test("recusa citação de local que não está no fichamento", () => {
  const raiz = cerebro({
    "fontes/cesar.yaml": FONTE_CESAR,
    "fichamentos/cesar.md": FICHA_CESAR,
    "culturas/celtas/aulas/druidas.md": aula("Frase [[fonte:cesar, VI.99]]."),
  });
  assert.match(verificarCerebro(raiz).join("\n"), /local "VI.99" não fichado em cesar/);
});

test("monta a frase ao lado do trecho para o revisor", () => {
  const raiz = cerebro({ "fichamentos/cesar.md": FICHA_CESAR });
  const pares = montarPares(aula("Os druidas decoravam versos [[fonte:cesar, VI.14]]."), raiz);
  assert.match(pares, /Os druidas decoravam versos/);
  assert.match(pares, /learn by heart/);
});
