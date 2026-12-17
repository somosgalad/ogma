// Escreve um texto em ogam (alfabeto irlandês antigo: marcas ao longo de uma linha).
// Serve à marca (OGMA), ao "código" de cada aula (o título dela em ogam) e ao efeito "decifrar".
// Roda nos dois lados: no build (as páginas já saem com o ogam escrito) e no navegador (src/scripts/aula.ts).
// Veio do protótipo aprovado (prototipos/identidade/ogam.js).

// Uma letra latina → a letra ogam mais próxima. Letras sem par (v, w, j, y, x...) usam a vizinha de som.
const LETRAS: Record<string, string> = {
  b: "ᚁ",
  l: "ᚂ",
  f: "ᚃ",
  v: "ᚃ",
  w: "ᚃ",
  s: "ᚄ",
  n: "ᚅ",
  h: "ᚆ",
  d: "ᚇ",
  t: "ᚈ",
  c: "ᚉ",
  k: "ᚉ",
  q: "ᚊ",
  m: "ᚋ",
  g: "ᚌ",
  z: "ᚎ",
  r: "ᚏ",
  a: "ᚐ",
  o: "ᚑ",
  u: "ᚒ",
  e: "ᚓ",
  i: "ᚔ",
  j: "ᚔ",
  y: "ᚔ",
  p: "ᚚ",
  x: "ᚉᚄ",
};

// Sinais usados no meio do "decifrar" (o título passa por eles antes de virar português).
export const SINAIS = "ᚁᚂᚃᚄᚅᚆᚇᚈᚉᚊᚋᚌᚍᚎᚏᚐᚑᚒᚓᚔ";

export function ogam(texto: string): string {
  // Tira os acentos (á → a) e passa para minúscula antes de trocar letra por letra.
  const limpo = texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  // Espaço vira um pedaço de linha vazia (U+1680), como nas pedras; o resto (pontuação, números) some.
  return [...limpo].map((ch) => (ch === " " ? " " : (LETRAS[ch] ?? ""))).join("");
}
