// Esquemas do cérebro: o que cada ficha PRECISA ter.
// Se uma ficha vier sem um campo obrigatório, o Astro recusa o build. É a primeira trava contra conteúdo
// sem origem (as outras ficam em scripts/travas/).
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { aulaViva, curso } from "./lib/esquema-vivas.ts";

// Ids só com letras minúsculas, números e hífen: viram endereço de página e são citados no texto,
// então não podem ter acento nem espaço.
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use só a-z, 0-9 e hífen");

// Endereço externo: só https. Barra "javascript:" e afins num link de ficha (achado do Ares, 08/12/2026).
const https = z.string().regex(/^https:\/\/\S+$/, "use um endereço https://");

// Uma fonte: livro, artigo, manuscrito, peça de museu, acervo...
const fontes = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./cerebro/fontes" }),
  schema: z.object({
    id,
    tipo: z.enum(["livro", "artigo", "estudo", "manuscrito", "peca", "acervo", "site"]),
    titulo: z.string().min(1),
    autores: z.array(z.string().min(1)).min(1),
    // Como citar no meio do texto quando o nome do autor não serve: obra medieval anônima cujo "autor" é o
    // tradutor (ex.: "Glossário de Cormac"). Sem o campo, vale o primeiro autor.
    citar_como: z.string().min(1).optional(),
    ano: z.union([z.number().int(), z.string()]), // string para datas como "séc. IX"
    idioma: z.string().min(2),
    editora: z.string().optional(),
    isbn: z.string().optional(),
    doi: z.string().optional(),
    link: https.optional(),
    onde_comprar: https.optional(),
    // Edição e tradutor usados: tradução também tem direito autoral, então ficam registrados.
    edicao: z.string().optional(),
    tradutor: z.string().optional(),
    // O que a fonte traz, em poucas linhas (vira a "ficha do livro" no site).
    resumo: z.string().optional(),
    // Decide se a obra pode entrar inteira (domínio público, licença aberta) ou só como ficha.
    direito_autoral: z.enum(["dominio-publico", "licenca-aberta", "protegido"]),
    // Uma divulgação nunca sustenta sozinha uma afirmação forte (ver docs/metodo-de-pesquisa.md).
    categoria: z.enum(["primaria-antiga", "estudo-academico", "divulgacao"]),
    // O YAML lê 2026-12-08 sem aspas como data; com aspas, como texto. Os dois valem.
    consultado_em: z.union([z.date(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "data no formato AAAA-MM-DD")]),
  }),
});

// Uma imagem real (peça, manuscrito, escavação), sempre com acervo e licença.
const imagens = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./cerebro/imagens" }),
  schema: z.object({
    id,
    titulo: z.string().min(1),
    // Nome como aparece no acervo, quando o título acima é tradução nossa.
    titulo_original: z.string().optional(),
    cultura: id,
    datacao: z.string().min(1),
    acervo: z.string().min(1),
    link: https,
    licenca: z.enum(["dominio-publico", "cc0", "cc-by", "cc-by-sa"]),
    // Reconstrução moderna ou imagem de IA nunca passa por peça antiga.
    reconstrucao_moderna: z.boolean(),
    arquivo: z.string().optional(),
    // Link direto do arquivo de imagem no acervo (quando o acervo permite exibir de lá).
    imagem_url: https.refine((u) => !u.includes("utm_"), "tire os parâmetros utm_ do endereço").optional(),
    // Onde a licença foi conferida (página do item que diz a licença).
    licenca_conferida_em: https.optional(),
    material: z.string().optional(),
    // Para quem desenha: técnica e traços de estilo, sempre com fonte.
    notas_de_estilo: z.string().optional(),
    fontes: z.array(z.string()).optional(),
  }),
});

// Aula antiga em texto corrido (Markdown). Não tem mais página própria: aparece como "texto corrido" no fim
// da aula viva que a aponta no campo aula_cerebro.
// Uma aula: o texto fica no Markdown, com citações [[fonte:id, local]] em cada parágrafo.
const aulas = defineCollection({
  loader: glob({
    pattern: "*/aulas/**/*.md",
    base: "./cerebro/culturas",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z.object({
    titulo: z.string().min(1),
    cultura: id,
    ordem: z.number().int().positive(),
    resumo: z.string().min(1),
  }),
});

// Termos do glossário. A definição cita as fontes no texto, como as aulas: [[fonte:id, local]].
const glossario = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./cerebro/glossario" }),
  schema: z.object({
    id,
    termo: z.string().min(1),
    // Outras grafias ou a palavra na língua original (ex.: druides, drasidae), para a busca achar.
    variantes: z.array(z.string()).optional(),
    definicao: z.string().min(1),
  }),
});

// Uma cultura: o resumo que abre a página dela.
const culturas = defineCollection({
  loader: glob({ pattern: "*/cultura.yaml", base: "./cerebro/culturas" }),
  schema: z.object({
    id,
    nome: z.string().min(1),
    periodo: z.string().min(1),
    regioes: z.array(z.string()).min(1),
    resumo: z.string().min(1),
  }),
});

// Aula viva: uma lista de blocos (cartas, abas, quiz...) em JSON. Id = "<cultura>/<NN-nome>".
// O esquema de cada tipo de bloco mora em src/lib/esquema-vivas.ts, junto com o que as travas usam.
const vivas = defineCollection({
  loader: glob({
    pattern: "*/vivas/*.json",
    base: "./cerebro/culturas",
    generateId: ({ entry }) => entry.replace("/vivas/", "/").replace(/\.json$/, ""),
  }),
  schema: aulaViva,
});

// O curso de uma cultura: módulos, ordem das aulas, peça de destaque e vitrine. Id = nome da pasta.
const cursos = defineCollection({
  loader: glob({
    pattern: "*/curso.json",
    base: "./cerebro/culturas",
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: curso,
});

export const collections = { fontes, imagens, aulas, glossario, culturas, vivas, cursos };
