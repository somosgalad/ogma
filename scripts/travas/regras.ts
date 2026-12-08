// As regras do cérebro (docs/metodo-de-pesquisa.md, seção "Travas automáticas").
// verificarCerebro devolve a lista de problemas encontrados; lista vazia = tudo certo.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { parse } from "yaml";
import { extrairCitacoes, paragrafosSemFonte } from "./citacoes.ts";
import { fichamentoDa } from "./fichamentos.ts";

const ID_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LICENCAS_DE_IMAGEM = ["dominio-publico", "cc0", "cc-by", "cc-by-sa"];

// Lista todos os arquivos de uma pasta (e subpastas) com a extensão pedida. Pasta inexistente = lista vazia.
function arquivos(pasta: string, extensao: string): string[] {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return arquivos(caminho, extensao);
    return nome.endsWith(extensao) ? [caminho] : [];
  });
}

function lerYaml(caminho: string): Record<string, unknown> {
  return (parse(readFileSync(caminho, "utf8")) ?? {}) as Record<string, unknown>;
}

export function verificarCerebro(raiz: string): string[] {
  const problemas: string[] = [];
  const onde = (caminho: string) => relative(raiz, caminho);

  // 1. Fontes: id válido e igual ao nome do arquivo (é assim que as citações as encontram).
  const fontes = new Map<string, Record<string, unknown>>();
  for (const caminho of arquivos(join(raiz, "fontes"), ".yaml")) {
    const ficha = lerYaml(caminho);
    const id = String(ficha.id ?? "");
    if (!ID_VALIDO.test(id)) problemas.push(`${onde(caminho)}: id inválido "${id}" (use só a-z, 0-9 e hífen)`);
    else if (id !== basename(caminho, ".yaml"))
      problemas.push(`${onde(caminho)}: id "${id}" diferente do nome do arquivo`);
    fontes.set(id, ficha);
  }
  const exigirFonte = (id: string, caminho: string) => {
    if (!fontes.has(id)) problemas.push(`${onde(caminho)}: fonte "${id}" não existe em fontes/`);
  };

  // 2. Aulas e temas: toda citação aponta para fonte existente; aula não tem parágrafo sem fonte.
  for (const caminho of arquivos(join(raiz, "culturas"), ".md")) {
    const texto = readFileSync(caminho, "utf8");
    for (const { fonte } of extrairCitacoes(texto)) exigirFonte(fonte, caminho);
    if (caminho.includes("/aulas/") && basename(caminho) !== "LEIA.md") {
      for (const p of paragrafosSemFonte(texto))
        problemas.push(`${onde(caminho)}: parágrafo sem fonte: "${p.slice(0, 60)}"`);
      // Fichar antes de escrever: a aula só cita fonte fichada e, com local, só local fichado.
      for (const { fonte, local } of extrairCitacoes(texto)) {
        if (!fontes.has(fonte)) continue; // já apontado acima
        const fichamento = fichamentoDa(raiz, fonte);
        if (!fichamento) problemas.push(`${onde(caminho)}: fonte "${fonte}" citada sem fichamento`);
        else if (local && !fichamento.has(local))
          problemas.push(`${onde(caminho)}: local "${local}" não fichado em ${fonte}`);
      }
    }
  }

  // 3. Glossário: a definição cita a fonte no próprio texto ([[fonte:id, local]]), como nas aulas,
  // e só passagem fichada. Assim cada termo leva direto ao trecho que o sustenta.
  for (const caminho of arquivos(join(raiz, "glossario"), ".yaml")) {
    const citacoes = extrairCitacoes(String(lerYaml(caminho).definicao ?? ""));
    if (citacoes.length === 0) problemas.push(`${onde(caminho)}: definição sem fonte`);
    for (const { fonte, local } of citacoes) {
      if (!fontes.has(fonte)) {
        exigirFonte(fonte, caminho);
        continue;
      }
      const fichamento = fichamentoDa(raiz, fonte);
      if (!local) problemas.push(`${onde(caminho)}: citação de "${fonte}" sem local`);
      else if (!fichamento) problemas.push(`${onde(caminho)}: fonte "${fonte}" citada sem fichamento`);
      else if (!fichamento.has(local)) problemas.push(`${onde(caminho)}: local "${local}" não fichado em ${fonte}`);
    }
  }

  // 4. Imagens: só licenças que permitem exibir.
  for (const caminho of arquivos(join(raiz, "imagens"), ".yaml")) {
    const licenca = String(lerYaml(caminho).licenca ?? "");
    if (!LICENCAS_DE_IMAGEM.includes(licenca)) problemas.push(`${onde(caminho)}: licença "${licenca}" não permitida`);
  }

  // 5. Obras completas: só de fonte livre; tradução nossa sempre marcada como IA ou com revisor.
  for (const caminho of arquivos(join(raiz, "obras"), "obra.yaml")) {
    const obra = lerYaml(caminho);
    const id = String(obra.fonte ?? "");
    const fonte = fontes.get(id);
    if (!fonte) exigirFonte(id, caminho);
    else if (fonte.direito_autoral === "protegido")
      problemas.push(`${onde(caminho)}: obra protegida não pode entrar inteira`);
    if (obra.traducao_nossa === true && obra.traducao_ia !== true && !obra.revisada_por) {
      problemas.push(`${onde(caminho)}: tradução sem a marca "feita com IA" e sem revisor`);
    }
  }

  return problemas;
}
