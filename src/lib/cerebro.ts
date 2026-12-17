// Ponte entre o cérebro (cerebro/) e as páginas: endereços, citações e fichamentos prontos para exibir.
// Tudo roda na hora do build; nada disso vai para o navegador.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";
import { parse } from "yaml";
import { type Citacao, extrairCitacoes } from "../../scripts/travas/citacoes.ts";
import { fichamentoDa, lerFichamento } from "../../scripts/travas/fichamentos.ts";

const RAIZ = "./cerebro";

// Escapa texto para dentro de HTML (conteúdo e atributos entre aspas).
const escapar = (texto: string) =>
  texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// O repositório é público e aceita PR de conteúdo: o Markdown do cérebro é tratado como texto de terceiros.
// HTML cru aparece como texto (não vira tag) e link só pode ser https, caminho do site (/) ou âncora (#).
// Achado do Ares em 08/12/2026 (e em 17/12: "//outro-site" parecia link interno e abria outro domínio); a CSP (astro.config.mjs) é a segunda barreira.
// Lista do que PODE (e não do que não pode): o marked deixa entidades como "&#47;" cruas no href e o navegador
// as traduz depois, então "/&#47;x.example" driblava a checagem antiga e abria outro site (Ares, 17/12/2026).
const linkSeguro = (h: string) => /^https:\/\//i.test(h) || /^#[\w-]*$/.test(h) || /^\/(?![/\\])[\w\-./?=%#]*$/.test(h);
marked.use({
  renderer: { html: ({ text }) => escapar(text) },
  walkTokens(token) {
    if ((token.type === "link" || token.type === "image") && !linkSeguro(token.href)) token.href = "#";
  },
});

// Só endereço https vira link nas páginas (barra "javascript:" e afins que viessem num YAML).
export const ehHttps = (url?: string): url is string => !!url && /^https:\/\//i.test(url);

// "celtas/aulas/02-druidas" → "druidas": o número só serve para ordenar, não precisa ficar no endereço.
export function slugAula(id: string): string {
  return id.split("/").pop()?.replace(/^\d+-/, "") ?? id;
}

// "VI.14" → "vi-14": vira âncora (#vi-14) na página da fonte, para o link cair no trecho certo.
export function ancora(local: string): string {
  return local
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export type Certeza = "atestado" | "hipotese" | "tradicao";

// O que cada nível quer dizer, nas palavras de docs/metodo-de-pesquisa.md, e quantos riscos ele ganha
// na marca de certeza da identidade (3 = atestado, 2 = hipótese, 1 = tradição: forma + palavra, nunca só cor).
export const CERTEZA: Record<Certeza, { nome: string; explica: string; riscos: 1 | 2 | 3 }> = {
  atestado: { nome: "Atestado", explica: "Está nas fontes antigas ou na arqueologia.", riscos: 3 },
  hipotese: { nome: "Hipótese", explica: "Interpretação de estudioso, ainda discutida.", riscos: 2 },
  tradicao: { nome: "Tradição", explica: "Lenda ou tradição escrita séculos depois.", riscos: 1 },
};

export const CATEGORIA = {
  "primaria-antiga": "Fontes antigas e medievais",
  "estudo-academico": "Estudos acadêmicos",
  divulgacao: "Divulgação",
} as const;

// O mesmo, no singular, para falar de uma fonte só.
export const UMA_CATEGORIA = {
  "primaria-antiga": "Fonte antiga ou medieval",
  "estudo-academico": "Estudo acadêmico",
  divulgacao: "Divulgação",
} as const;

export interface Trecho {
  local: string;
  html: string;
  certeza: Certeza | null;
}

// Trechos fichados de uma fonte, já em HTML. A linha "Certeza" sai do texto e vira um campo,
// porque a página mostra o nível como selo, não como item de lista.
// Idioma do original, pelo rótulo do fichamento ("**Latim (...):**"). O leitor de tela precisa do lang
// para pronunciar o latim como latim, e não como português.
const IDIOMA_DO_ROTULO: Record<string, string> = { Latim: "la", Inglês: "en", Grego: "grc" };
function marcarIdioma(html: string): string {
  return html.replace(
    /(<strong>(Latim|Inglês|Grego)\b[^<]*<\/strong>)\s*([\s\S]*?)(<\/p>)/g,
    (_, rotulo, idioma, texto, fim) => `${rotulo} <span lang="${IDIOMA_DO_ROTULO[idioma]}">${texto}</span>${fim}`,
  );
}

export function trechosDa(fonte: string): Trecho[] {
  const blocos = fichamentoDa(RAIZ, fonte);
  if (!blocos) return [];
  return [...blocos].map(([local, texto]) => {
    const achou = texto.match(/^- \*\*Certeza:\*\*\s*(atestado|hipotese|tradicao)\s*$/m);
    const semCerteza = texto.replace(/^- \*\*Certeza:\*\*.*$/m, "").trim();
    // Quem lê em português vê primeiro a tradução e o que o trecho sustenta; o original vem logo abaixo.
    const linhas = semCerteza.split("\n");
    const original = linhas.filter((l) => l.startsWith(">")).join("\n");
    const resto = linhas
      .filter((l) => !l.startsWith(">"))
      .join("\n")
      .trim();
    const html = marcarIdioma(marked.parse(`${resto}\n\n${original}`, { async: false }));
    return { local, html, certeza: (achou?.[1] as Certeza) ?? null };
  });
}

// Texto corrido de uma aula antiga (Markdown) dentro da aula viva. Cada [[fonte:id, local]] vira o que a
// função "desenhar" devolver (na aula viva, o mesmo link de citação dos blocos, que abre a gaveta).
// Os títulos "##" descem para <h3>, porque ali eles ficam abaixo do <h2> do fim da aula.
// O texto do cérebro não pode trazer a marca interna (CITA7FIM) escrita à mão, nem citação malformada.
function semMarcaManual(texto: string): void {
  if (/CITA\d+FIM/.test(texto)) throw new Error(`texto com a marca interna CITA…FIM: ${texto.slice(0, 80)}`);
}
function marcarCitacao(bruto: string): Citacao {
  const [c] = extrairCitacoes(bruto);
  if (!c) throw new Error(`citação malformada: ${bruto}`);
  return c;
}

// Citação dentro de link, título ou imagem quebraria o HTML: o build para e diz onde (achado do Ares).
function semMarcaEmTag(html: string, texto: string): string {
  if (/<[^>]*CITA\d+FIM/.test(html)) throw new Error(`citação dentro de link, título ou imagem: ${texto.slice(0, 80)}`);
  return html;
}

export function textoCorridoEmHtml(markdown: string, desenhar: (c: Citacao) => string): string {
  semMarcaManual(markdown);
  const citacoes: Citacao[] = [];
  // 1º passo: cada citação vira uma marca neutra (CITA7FIM), que o Markdown não mexe.
  const marcado = markdown.replace(/\[\[\s*fonte:[^\]]*\]\]/g, (bruto) => {
    citacoes.push(marcarCitacao(bruto));
    return `CITA${citacoes.length - 1}FIM`;
  });
  // 2º passo: o Markdown vira HTML (com o HTML cru já desarmado) e só então as marcas viram os links.
  return semMarcaEmTag(marked.parse(marcado, { async: false }), markdown)
    .replace(/<(\/?)h2>/g, "<$1h3>")
    .replace(/CITA(\d+)FIM/g, (_, i) => desenhar(citacoes[Number(i)]));
}

// Definição do glossário: a citação aparece por extenso entre parênteses, "(Autor, local)", com link para o
// trecho na biblioteca. Num verbete curto, isso se lê melhor que um número de nota.
export function definicaoEmHtml(texto: string, autoresDe: (fonte: string) => string): string {
  semMarcaManual(texto);
  const citacoes: { fonte: string; local: string | null }[] = [];
  const marcado = texto.replace(/[ \t]*\[\[\s*fonte:[^\]]*\]\]/g, (bruto) => {
    citacoes.push(marcarCitacao(bruto));
    return `CITA${citacoes.length - 1}FIM`;
  });
  const link = (i: string) => {
    const { fonte, local } = citacoes[Number(i)];
    const href = `/biblioteca/${fonte}${local ? `#${ancora(local)}` : ""}`;
    const rotulo = [autoresDe(fonte), local].filter(Boolean).join(", ");
    return `<a class="cita-curta" href="${escapar(href)}">${escapar(rotulo)}</a>`;
  };
  // Citações vizinhas dividem um só parêntese: "(Estrabão, IV.4.5; Diodoro, V.29.4-5)".
  return semMarcaEmTag(marked.parseInline(marcado, { async: false }), texto).replace(/(?:CITA\d+FIM\s*)+/g, (grupo) => {
    const links = [...grupo.matchAll(/CITA(\d+)FIM/g)].map((m) => link(m[1]));
    return ` (${links.join("; ")})${/\s$/.test(grupo) ? " " : ""}`;
  });
}

// Nome curto para citar no meio do texto. Ordem: o citar_como da ficha (obra medieval, "Glossário de Cormac");
// o apelido entre parênteses quando não é papel ("Caio Plínio Segundo (Plínio, o Velho)" vira "Plínio, o Velho");
// senão o primeiro autor, com "e outros" quando há mais de um.
export function autorCurto(fonte: { autores: string[]; citar_como?: string }): string {
  if (fonte.citar_como) return fonte.citar_como;
  const primeiro = fonte.autores[0] ?? "";
  const apelido = primeiro.match(/\(([^)]*)\)/)?.[1];
  const nome =
    apelido && !/tradut|editor|ensaio/i.test(apelido) ? apelido : primeiro.replace(/\s*\([^)]*\)/g, "").trim();
  return fonte.autores.length > 1 ? `${nome} e outros` : nome;
}

// Obras inteiras em domínio público (cerebro/obras/<id>/obra.yaml): fonte → onde está o texto completo.
// Por enquanto o texto ainda não foi copiado para o cérebro; a página aponta para o original no acervo.
export function obras(): Map<string, { texto_base: string; traducao_nossa: boolean }> {
  const pasta = join(RAIZ, "obras");
  const lista = new Map<string, { texto_base: string; traducao_nossa: boolean }>();
  if (!existsSync(pasta)) return lista;
  for (const nome of readdirSync(pasta)) {
    const arquivo = join(pasta, nome, "obra.yaml");
    if (!existsSync(arquivo)) continue;
    const dados = parse(readFileSync(arquivo, "utf8"));
    if (!ehHttps(dados.texto_base)) throw new Error(`${arquivo}: texto_base precisa ser um endereço https`);
    lista.set(dados.fonte, { texto_base: dados.texto_base, traducao_nossa: Boolean(dados.traducao_nossa) });
  }
  return lista;
}

// Nome e endereço de cada licença de imagem, para o crédito que aparece junto da foto.
export const LICENCA = {
  "dominio-publico": { nome: "Domínio público", link: null },
  cc0: { nome: "Domínio público (CC0)", link: "https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br" },
  "cc-by": { nome: "CC BY", link: "https://creativecommons.org/licenses/by/4.0/deed.pt-br" },
  "cc-by-sa": { nome: "CC BY-SA", link: "https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br" },
} as const;

export interface TrechoObra {
  local: string;
  original: string;
  traducao: string;
}

// Texto de uma obra lado a lado (cerebro/obras/<fonte>/trechos.md): cada bloco "## §N" traz a tradução-base
// em citação (linhas com ">") e, abaixo, a nossa tradução. Devolve os dois já em HTML, par a par.
export function obraLadoALado(fonte: string): TrechoObra[] {
  const arquivo = join(RAIZ, "obras", fonte, "trechos.md");
  if (!existsSync(arquivo)) return [];
  const blocos = lerFichamento(readFileSync(arquivo, "utf8"));
  // Os versos vêm separados por " / " (uma quadra por linha no arquivo): no site cada verso ganha sua linha.
  const versos = (texto: string) => escapar(texto).replace(/ \/ /g, "<br />");
  return [...blocos].map(([local, texto]) => {
    const linhas = texto.split("\n");
    const original = linhas
      .filter((l) => l.startsWith(">"))
      .map((l) => l.replace(/^>\s?/, ""))
      .join(" ")
      .trim();
    const traducao = linhas
      .filter((l) => !l.startsWith(">"))
      .join(" ")
      .trim();
    return { local, original: versos(original), traducao: versos(traducao) };
  });
}
