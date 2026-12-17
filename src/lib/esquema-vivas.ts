// Esquema das aulas vivas e dos cursos (cerebro/culturas/<cultura>/vivas/*.json e curso.json).
// Fica num arquivo só porque dois lugares usam o MESMO esquema:
//   1. src/content.config.ts, que faz o Astro recusar o build se um campo faltar ou vier com o tipo errado;
//   2. scripts/travas/vivas.ts, que roda antes do build e diz em português qual aula e qual bloco está errado.
// Se cada lugar tivesse a sua cópia, um dia elas iam discordar. As regras em palavras: docs/aulas-vivas.md.
import { z } from "astro/zod";

// Ids de fonte, peça e termo: as mesmas regras de endereço das fichas (só a-z, 0-9 e hífen).
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use só a-z, 0-9 e hífen");
// Texto que aparece na tela. Pode trazer citações [[fonte:id, lugar]] e **negrito**.
const texto = z.string().min(1);

// Citação fora do texto (carta do baralho): fonte e o lugar EXATO do trecho no fichamento.
const cita = z.strictObject({ fonte: id, lugar: z.string().min(1) });

// Campos que quase todo bloco de seção pode ter: rótulo numerado, título, texto de entrada e texto de pé.
const cabeca = {
  rotulo: z.string().min(1).optional(),
  titulo: z.string().min(1).optional(),
  lead: texto.optional(),
  depois: texto.optional(),
};

// Vídeo do YouTube. O id tem sempre 11 caracteres desse alfabeto: conferir aqui impede que um JSON
// mal escrito monte outro endereço dentro do iframe.
const dadosVideo = {
  id: z.string().regex(/^[A-Za-z0-9_-]{11}$/, "id de vídeo do YouTube tem 11 caracteres"),
  titulo: z.string().min(1),
  canal: z.string().min(1),
  inscritos: z.string().min(1),
  duracao: z.string().min(1),
  idioma: z.string().min(1).optional(),
  nota: texto.optional(),
};
const video = z.strictObject(dadosVideo);

// strictObject: campo com nome errado ("peça" no lugar de "peca") vira erro, em vez de sumir calado da tela.
const carta = z.strictObject({
  nome: z.string().min(1),
  ano: z.string().min(1).optional(),
  de: z.number().int().optional(), // ano de início (negativo = a.C.); desenha a régua do tempo
  ate: z.number().int().optional(),
  diz: texto,
  quem: texto.optional(),
  repare: texto.optional(),
  cita: cita.optional(),
  peca: id.optional(),
  final: z.boolean().optional(), // última carta do modo "cena": fica bronze e mostra o limite da fonte
});

const pergunta = z.strictObject({
  frase: z.string().min(1),
  opcoes: z.array(z.string().min(1)).min(2),
  certa: z.string().min(1),
  porque: texto,
  aspas: z.boolean().optional(), // false = pergunta comum, não é citação (sem aspas em volta)
});

// Os 14 tipos de bloco. O campo "tipo" escolhe qual esquema vale (discriminatedUnion).
export const bloco = z.discriminatedUnion("tipo", [
  z.strictObject({
    tipo: z.literal("abertura"),
    peca: id,
    frase: texto,
    fatos: z.array(z.strictObject({ n: z.string().min(1), rotulo: z.string().min(1) })).optional(),
    legenda: texto.optional(),
  }),
  z.strictObject({ tipo: z.literal("texto"), ...cabeca, paragrafos: z.array(texto).min(1) }),
  z.strictObject({
    tipo: z.literal("baralho"),
    ...cabeca,
    modo: z.literal("cena").optional(),
    cartas: z.array(carta).min(1),
  }),
  z.strictObject({
    tipo: z.literal("abas"),
    ...cabeca,
    inicial: z.number().int().min(0).optional(),
    abas: z.array(z.strictObject({ nome: z.string().min(1), texto, extra: texto.optional() })).min(2),
  }),
  z.strictObject({
    tipo: z.literal("numero"),
    valor: z.number().int(),
    unidade: z.string().optional(),
    antes: z.string().optional(),
    texto,
  }),
  z.strictObject({ tipo: z.literal("repare"), rotulo: z.string().optional(), texto }),
  z.strictObject({ tipo: z.literal("curiosidade"), texto, peca: id.optional() }),
  z.strictObject({ tipo: z.literal("video"), ...cabeca, ...dadosVideo }),
  z.strictObject({ tipo: z.literal("quiz"), ...cabeca, perguntas: z.array(pergunta).min(1) }),
  z.strictObject({ tipo: z.literal("galeria"), ...cabeca, pecas: z.array(id).min(1) }),
  z.strictObject({
    tipo: z.literal("tempo"),
    ...cabeca,
    marcos: z.array(z.strictObject({ quando: z.string().min(1), titulo: z.string().min(1), texto })).min(2),
  }),
  z.strictObject({ tipo: z.literal("termos"), ...cabeca, termos: z.array(id).min(1) }),
  z.strictObject({
    tipo: z.literal("cena"),
    rotulo: z.string().optional(),
    titulo: z.string().min(1),
    citacao: z.string().optional(), // trecho traduzido real, mostrado entre aspas
    paragrafos: z.array(texto).optional(),
    nota: z.string().optional(),
  }),
  z.strictObject({
    tipo: z.literal("vira"),
    ...cabeca,
    antes: z.strictObject({ rotulo: z.string().min(1), texto }),
    agora: z.strictObject({ rotulo: z.string().min(1), texto }),
    botao: z.string().optional(),
    voltar: z.string().optional(),
  }),
]);

export const aulaViva = z.strictObject({
  id: z.string().regex(/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/, 'use "NN-nome-da-aula" (ex.: 02-druidas)'),
  titulo: z.string().min(1),
  resumo: z.string().min(1),
  minutos: z.number().int().positive(),
  // Aula antiga em Markdown (cerebro/culturas/<cultura>/aulas/<id>.md) que vira o "texto corrido" no fim.
  aula_cerebro: z.string().nullable(),
  peca_capa: id,
  aprofundar: video.optional(),
  blocos: z.array(bloco).min(1),
});

export const curso = z.strictObject({
  slug: id, // igual ao nome da pasta da cultura (a trava confere)
  cultura: z.string().min(1), // como aparece no título: "Os celtas"
  numero: z.string().min(1),
  regiao: z.string().min(1),
  chamada: z.string().min(1),
  destaque: id, // peça grande da capa
  aula_pecas: z.string().optional(), // aula que abre a vitrine de peças
  pecas: z.array(id),
  modulos: z
    .array(
      z.strictObject({
        n: z.string().min(1),
        titulo: z.string().min(1),
        descricao: z.string().min(1),
        aulas: z.array(z.strictObject({ id: z.string().min(1), titulo: z.string().min(1) })).min(1),
      }),
    )
    .min(1),
});

export type Bloco = z.infer<typeof bloco>;
export type AulaViva = z.infer<typeof aulaViva>;
export type Curso = z.infer<typeof curso>;
export type Carta = z.infer<typeof carta>;
export type Video = z.infer<typeof video>;
