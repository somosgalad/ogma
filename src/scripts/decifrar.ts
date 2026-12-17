// O efeito "decifrar" da identidade: o título nasce em ogam e vira português, letra por letra.
// Usado pela aula viva e pela página da cultura. Com "reduzir movimento" ligado no aparelho, não anima.
import { ogam, SINAIS } from "../lib/ogam.ts";

const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

// O leitor de tela lê o aria-label (o título certo) e não a mistura de letras do meio da animação.
export function decifrar(el: HTMLElement): void {
  const alvo = el.dataset.texto ?? el.textContent ?? "";
  if (reduzir) return;
  el.setAttribute("aria-label", alvo);
  const letras = [...alvo];
  let passo = 0;
  const total = letras.length + 6;
  const tique = () => {
    // Monta com nós do DOM (e não innerHTML): o título vem do cérebro e não deve virar HTML.
    const partes = letras.map((ch, i) => {
      if (ch === " " || i < passo - 6) return document.createTextNode(ch);
      const og = document.createElement("span");
      og.className = "og";
      og.setAttribute("aria-hidden", "true");
      if (i < passo) og.textContent = SINAIS[(i * 7 + passo) % SINAIS.length];
      else {
        og.textContent = ogam(ch) || ch;
        og.style.opacity = "0.25"; // CSSOM: permitido pela CSP (só o atributo style no HTML é barrado)
      }
      return og;
    });
    el.replaceChildren(...partes);
    if (++passo <= total) setTimeout(tique, 38);
    else {
      el.textContent = alvo;
      el.removeAttribute("aria-label");
    }
  };
  tique();
}
