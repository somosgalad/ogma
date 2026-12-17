// Escreve um texto em ogam (alfabeto irlandês antigo: marcas ao longo de uma linha).
// Usado para a marca e para o "código" de cada aula: o título dela escrito em ogam.
const LETRAS = { b: 'ᚁ', l: 'ᚂ', f: 'ᚃ', v: 'ᚃ', w: 'ᚃ', s: 'ᚄ', n: 'ᚅ', h: 'ᚆ', d: 'ᚇ', t: 'ᚈ', c: 'ᚉ', k: 'ᚉ', q: 'ᚊ',
  m: 'ᚋ', g: 'ᚌ', z: 'ᚎ', r: 'ᚏ', a: 'ᚐ', o: 'ᚑ', u: 'ᚒ', e: 'ᚓ', i: 'ᚔ', j: 'ᚔ', y: 'ᚔ', p: 'ᚚ', x: 'ᚉᚄ' };

export function ogam(texto) {
  const limpo = texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // espaço vira um pedaço de linha vazia (U+1680), como nas pedras
  return [...limpo].map((ch) => (ch === ' ' ? ' ' : LETRAS[ch] || '')).join('');
}

// preenche todo elemento com data-ogam="texto"
export function escreverOgam(raiz = document) {
  for (const el of raiz.querySelectorAll('[data-ogam]')) el.textContent = ogam(el.dataset.ogam);
}

// ═══ decifrar: o título nasce em ogam e vira português, letra por letra ═══
export function decifrar(el) {
  const alvo = el.dataset.texto;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = alvo; return; }
  const sinais = 'ᚁᚂᚃᚄᚅᚆᚇᚈᚉᚊᚋᚌᚍᚎᚏᚐᚑᚒᚓᚔ';
  const letras = [...alvo];
  let passo = 0;
  const total = letras.length + 6;
  const tique = () => {
    el.innerHTML = letras.map((ch, i) => {
      if (ch === ' ') return ' ';
      if (i < passo - 6) return ch;
      if (i < passo) return `<span class="og">${sinais[(i * 7 + passo) % sinais.length]}</span>`;
      return `<span class="og" style="opacity:.25">${ogam(ch) || ch}</span>`;
    }).join('');
    if (++passo <= total) setTimeout(tique, 38); else el.textContent = alvo;
  };
  tique();
}

