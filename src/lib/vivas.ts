// Ponte entre as aulas vivas do cérebro e as páginas: texto com citações, trechos para a gaveta, ordem do curso.
// Tudo roda na hora do build; o navegador recebe só o HTML pronto (e o script pequeno de src/scripts/aula.ts).
import { type Citacao, extrairCitacoes } from "../../scripts/travas/citacoes.ts";
import { fichamentoDa } from "../../scripts/travas/fichamentos.ts";
import { ancora } from "./cerebro.ts";
import type { AulaViva, Curso } from "./esquema-vivas.ts";

// Escapa texto para dentro de HTML (conteúdo e atributos entre aspas). O JSON do cérebro é público e aceita
// PR: é tratado como texto de terceiros, nunca como HTML.
export const escapar = (texto: string) =>
  texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Rótulo curto da citação, como no protótipo: "César VI.14". O que vem entre parênteses no fim do lugar
// ("p. 97 (Resumo)") fica só na gaveta, para o botão não crescer demais.
export function rotuloCita(autor: string, lugar: string): string {
  return `${autor} ${lugar.replace(/\s*\(.*\)$/, "")}`;
}

// Nome do autor no botão da citação, igual ao protótipo aprovado: tira os prenomes romanos que deixam o
// botão comprido ("Caio Júlio César" → "César") e o que vem depois da vírgula ("Plínio, o Velho" → "Plínio").
export function autorDoRotulo(autor: string): string {
  return autor
    .replace(/^Caio Júlio /, "")
    .replace(/^Públio Cornélio /, "")
    .split(",")[0];
}

// Uma citação vira LINK de verdade: sem JavaScript, leva ao trecho na biblioteca (/biblioteca/fonte#vi-14);
// com JavaScript, o clique abre a gaveta ao lado com o mesmo trecho (src/scripts/aula.ts).
export function citaHtml(fonte: string, lugar: string, rotulo: string): string {
  const href = `/biblioteca/${fonte}#${ancora(lugar)}`;
  const chave = `${fonte}|${lugar}`;
  return `<a class="cita" href="${escapar(href)}" data-cita="${escapar(chave)}"><i aria-hidden="true"></i>${escapar(rotulo)}</a>`;
}

// Quem cita: nome curto do autor de cada fonte (vem do autorCurto da página, para ser o mesmo da biblioteca).
export type AutorDe = (fonte: string) => string;

// Texto de um bloco: escapa tudo, troca cada [[fonte:id, lugar]] por um link de citação e **x** por negrito.
// As citações viram uma marca neutra ANTES de escapar (assim o lugar com aspas não quebra nada) e só no fim
// voltam como link (a marca é um caractere de uso privado do Unicode, que nunca aparece num texto). O espaço antes da citação fica: no protótipo o rótulo ("César VI.14") anda separado da palavra.
export function textoVivo(texto: string, autorDe: AutorDe): string {
  const citacoes: Citacao[] = [];
  const marcado = texto.replace(/\[\[\s*fonte:[^\]]*\]\]/g, (bruto) => {
    const [c] = extrairCitacoes(bruto);
    if (!c?.local) throw new Error(`citação sem lugar ou malformada: ${bruto}`); // as travas já barram antes
    citacoes.push(c);
    return `\uE000${citacoes.length - 1}\uE000`;
  });
  return escapar(marcado)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\uE000(\d+)\uE000/g, (_, i) => {
      const { fonte, local } = citacoes[Number(i)];
      return citaHtml(fonte, local as string, rotuloCita(autorDoRotulo(autorDe(fonte)), local as string));
    });
}

// Todas as citações de uma aula, sem repetir: as do texto (em qualquer bloco), as das cartas e as de textos
// que vêm de fora do JSON mas aparecem na página (o texto corrido em Markdown e a definição de cada termo do
// glossário). Cada uma ganha um <template> com o trecho, que a gaveta mostra.
export function citacoesDaAula(aula: AulaViva, ...outrosTextos: string[]): { fonte: string; lugar: string }[] {
  const achadas = new Map<string, { fonte: string; lugar: string }>();
  const guardar = (fonte: string, lugar: string | null) => {
    if (lugar) achadas.set(`${fonte}|${lugar}`, { fonte, lugar });
  };
  const varrer = (v: unknown): void => {
    if (typeof v === "string") for (const c of extrairCitacoes(v)) guardar(c.fonte, c.local);
    else if (Array.isArray(v)) for (const x of v) varrer(x);
    else if (v && typeof v === "object") {
      const { cita } = v as { cita?: { fonte: string; lugar: string } };
      if (cita) guardar(cita.fonte, cita.lugar);
      for (const x of Object.values(v)) varrer(x);
    }
  };
  varrer(aula);
  for (const texto of outrosTextos) for (const c of extrairCitacoes(texto)) guardar(c.fonte, c.local);
  return [...achadas.values()];
}

// Quantas citações a aula tem, contadas como no protótipo (cada [[fonte:...]] e cada "cita" das cartas).
export const contarCitacoes = (aula: AulaViva) => JSON.stringify(aula).match(/\[\[fonte:|"cita":/g)?.length ?? 0;

export interface TrechoGaveta {
  citacoes: { rotulo: string | null; texto: string }[]; // o original (latim, inglês...), separado por idioma
  traducao: string | null;
  traducaoIa: boolean; // a tradução foi feita com IA ("Tradução (IA)" no fichamento): a gaveta avisa
  sustenta: string | null;
  certeza: "atestado" | "hipotese" | "tradicao" | null;
}

// Um trecho do fichamento separado em partes, para a gaveta mostrar como no protótipo: a tradução grande,
// "o que o trecho sustenta", a certeza em riscos e o original escondido em "Ver o latim".
export function trechoGaveta(fonte: string, lugar: string): TrechoGaveta | null {
  const texto = fichamentoDa("./cerebro", fonte)?.get(lugar);
  if (texto === undefined) return null;
  const campo = (rotulo: string) =>
    texto.match(new RegExp(`^- \\*\\*${rotulo}:\\*\\*\\s*(.+)$`, "m"))?.[1].trim() ?? null;
  // O original: linhas que começam com ">", um parágrafo por idioma ("**Latim (...):** texto").
  const citacoes = texto
    .split("\n")
    .filter((l) => l.startsWith(">"))
    .map((l) => l.replace(/^>\s?/, ""))
    .join("\n")
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const m = t.match(/^\*\*([^*]+):\*\*\s*([\s\S]*)$/);
      return m ? { rotulo: m[1], texto: m[2].trim() } : { rotulo: null, texto: t };
    });
  const certeza = campo("Certeza");
  const traducaoIa = campo("Tradução \\(IA\\)");
  return {
    citacoes,
    traducao: traducaoIa ?? campo("Tradução"),
    traducaoIa: traducaoIa !== null,
    sustenta: campo("Sustenta"),
    certeza: certeza === "atestado" || certeza === "hipotese" || certeza === "tradicao" ? certeza : null,
  };
}

// Idioma do original pelo rótulo do fichamento ("Latim (...)"): o leitor de tela precisa do lang para
// pronunciar o latim como latim (o mesmo critério de cerebro.ts → marcarIdioma).
export function idiomaDoRotulo(rotulo: string | null): string | undefined {
  const nome = rotulo?.split(" (")[0];
  return nome
    ? ({ Latim: "la", Inglês: "en", Grego: "grc", Francês: "fr", Alemão: "de" } as Record<string, string>)[nome]
    : undefined;
}

// Título gigante com palavra comprida ("Mumificação", "Hieróglifos") não cabe na coluna no tamanho máximo.
// Em vez de quebrar a palavra no meio, a página escolhe um de três tamanhos pela maior palavra do título.
export function tamanhoDoTitulo(titulo: string): "curto" | "medio" | "longo" {
  const maior = Math.max(...titulo.split(/\s+/).map((p) => [...p].length));
  return maior <= 7 ? "curto" : maior <= 9 ? "medio" : "longo";
}

export interface AulaNoCurso {
  id: string; // "02-druidas"
  titulo: string;
  n: number; // posição no curso inteiro, a partir de 1
  modulo: Curso["modulos"][number];
}

// O curso em fila: cada aula com o número dela no curso e o módulo a que pertence.
export function filaDoCurso(curso: Curso): AulaNoCurso[] {
  return curso.modulos
    .flatMap((modulo) => modulo.aulas.map((a) => ({ ...a, modulo })))
    .map((a, i) => ({ ...a, n: i + 1 }));
}
