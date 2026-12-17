// Efeitos da abertura que precisam de script (o resto é CSS, em abertura-efeitos.css).
// A dona pediu (17/12/2026) "bastante efeito, mas sem pesar e sem exageros". Aqui ficam três coisas:
// a lente que acende a grade embaixo do mouse, a lupa nas fotos e o "Ogma" que vira ogam perto do cursor;
// e as faixas de fontes, que param de correr quando saem da tela.
// Peso: no máximo um cálculo por quadro (requestAnimationFrame) e só transform/opacity.
import { ogam } from "../lib/ogam.ts";

export function ligarEfeitos(raiz: HTMLElement): void {
  // ——— faixas: só correm quando estão na tela ———
  const faixa = raiz.querySelector<HTMLElement>(".faixa");
  if (faixa) {
    new IntersectionObserver(([it]) => faixa.classList.toggle("parada", !it.isIntersecting)).observe(faixa);
  }

  // O resto é do mouse: em tela de toque não há cursor para seguir
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const lente = raiz.querySelector<HTMLElement>(".lente");
  const lenteGrade = raiz.querySelector<HTMLElement>(".lente__grade");
  const RAIO = 210;
  let x = -999;
  let y = -999;
  let pedido = 0;
  const pede = () => {
    if (!pedido) pedido = requestAnimationFrame(desenhar);
  };

  // ——— "Ogma": cada letra vira um span com o sinal de ogam guardado (o CSS mostra perto do cursor) ———
  // Espera o "decifrar" da entrada terminar (~1,9 s) para não brigar com ele.
  const nome = raiz.querySelector<HTMLElement>(".entrada__nome");
  let letras: HTMLElement[] = [];
  setTimeout(() => {
    if (!nome) return;
    const texto = nome.textContent ?? "";
    nome.setAttribute("aria-label", texto); // o leitor de tela continua lendo "Ogma"
    letras = [...texto].map((ch) => {
      const l = document.createElement("span");
      l.className = "letra";
      l.setAttribute("aria-hidden", "true");
      l.dataset.og = ogam(ch.toLowerCase()) || "";
      const dentro = document.createElement("span");
      dentro.textContent = ch;
      l.append(dentro);
      return l;
    });
    nome.replaceChildren(...letras);
  }, 2200);

  // ——— lupa: um círculo com a mesma imagem ampliada 2× ———
  const ZOOM = 2;
  const LUPA = 190;
  for (const lamina of raiz.querySelectorAll<HTMLElement>(".estacao__foto .lamina, .cartao .lamina")) {
    const original = lamina.querySelector("img");
    if (!original) continue;
    const lupa = document.createElement("span");
    lupa.className = "lupa";
    lupa.setAttribute("aria-hidden", "true");
    const copia = document.createElement("img");
    copia.alt = "";
    copia.referrerPolicy = "no-referrer";
    copia.decoding = "async";
    lupa.append(copia);
    lamina.append(lupa);

    let caixa = lamina.getBoundingClientRect();
    lamina.addEventListener("pointerenter", () => {
      // a cópia só é baixada na primeira vez que o mouse entra (a imagem já está no cache)
      if (!copia.src) copia.src = original.currentSrc || original.src;
      caixa = lamina.getBoundingClientRect();
      copia.style.width = `${caixa.width * ZOOM}px`;
      copia.style.height = `${caixa.height * ZOOM}px`;
      lamina.classList.add("com-lupa");
    });
    lamina.addEventListener("pointerleave", () => lamina.classList.remove("com-lupa"));
    lamina.addEventListener("pointermove", (e) => {
      caixa = lamina.getBoundingClientRect(); // a foto anda com a rolagem (parallax): mede de novo
      const px = e.clientX - caixa.left;
      const py = e.clientY - caixa.top;
      lupa.style.transform = `translate(${px - LUPA / 2}px, ${py - LUPA / 2}px)`;
      copia.style.transform = `translate(${LUPA / 2 - px * ZOOM}px, ${LUPA / 2 - py * ZOOM}px)`;
    });
  }

  function desenhar() {
    pedido = 0;
    // lente: o círculo anda e a grade de dentro anda ao contrário, ficando alinhada à grade de fundo
    if (lente && lenteGrade) {
      lente.style.transform = `translate(${x - RAIO}px, ${y - RAIO}px)`;
      lenteGrade.style.transform = `translate(${RAIO - x}px, ${RAIO - y}px)`;
    }
    // letras do "Ogma": só enquanto a entrada está na tela; fogem até 16 px e, bem perto, mostram o ogam
    if (scrollY > innerHeight) return;
    for (const l of letras) {
      const r = l.getBoundingClientRect();
      const dx = r.left + r.width / 2 - x;
      const dy = r.top + r.height / 2 - y;
      const d = Math.hypot(dx, dy) || 1;
      const forca = Math.max(0, 1 - d / 300);
      l.style.transform = forca ? `translate(${(dx / d) * forca * 16}px, ${(dy / d) * forca * 16}px)` : "";
      l.classList.toggle("virou", d < r.width * 0.85);
    }
  }

  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      raiz.classList.add("com-mouse");
      pede();
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => raiz.classList.remove("com-mouse"));
}
