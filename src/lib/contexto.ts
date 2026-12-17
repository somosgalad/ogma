// O "contexto" que todo bloco da aula viva recebe: como escrever texto com citação e como achar peça, termo
// e fonte pelo id. Monta uma vez por página, a partir das coleções do Astro (já validadas pelos esquemas).
// Fica separado de vivas.ts porque usa "astro:content", que só existe dentro do build (os testes do node
// importam vivas.ts direto).
import { getCollection } from "astro:content";
import { autorCurto } from "./cerebro.ts";
import { textoVivo } from "./vivas.ts";

export type Peca = Awaited<ReturnType<typeof getCollection<"imagens">>>[number]["data"];
export type Termo = Awaited<ReturnType<typeof getCollection<"glossario">>>[number]["data"];
export type Fonte = Awaited<ReturnType<typeof getCollection<"fontes">>>[number]["data"];

export interface Contexto {
  txt: (texto: string) => string; // texto do JSON → HTML seguro com os links de citação
  peca: (id: string) => Peca | undefined;
  termo: (id: string) => Termo | undefined;
  fonte: (id: string) => Fonte | undefined;
  autor: (id: string) => string;
}

// As três coleções viram Maps (id → ficha): achar uma peça vira uma consulta direta, sem varrer a lista.
export async function criarContexto(): Promise<Contexto> {
  const porId = <T extends { id: string }>(lista: { data: T }[]) => new Map(lista.map((e) => [e.data.id, e.data]));
  const [fontes, pecas, termos] = await Promise.all([
    getCollection("fontes").then(porId),
    getCollection("imagens").then(porId),
    getCollection("glossario").then(porId),
  ]);
  const fonte = (id: string) => fontes.get(id);
  const autor = (id: string) => {
    const f = fonte(id);
    return f ? autorCurto(f) : id;
  };
  return {
    txt: (texto) => textoVivo(texto, autor),
    peca: (id) => pecas.get(id),
    termo: (id) => termos.get(id),
    fonte,
    autor,
  };
}
