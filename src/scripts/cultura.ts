// Página da cultura: o título decifra do ogam e cada risco do fio mostra uma dica com a aula
// (ao passar o mouse ou chegar pelo teclado). A dica é só um atalho: o mesmo texto está na lista de módulos.
import { decifrar } from "./decifrar.ts";

const titulo = document.querySelector<HTMLElement>(".cultura h1.decifra");
if (titulo) decifrar(titulo);

const trilha = document.querySelector<HTMLElement>(".trilha");
const dica = document.getElementById("dica");
const estreita = matchMedia("(max-width: 960px)");

function mostrarDica(risco: HTMLElement) {
  if (!trilha || !dica) return;
  const { rotulo, titulo: nome, resumo, meta } = risco.dataset;
  const r = risco.getBoundingClientRect();
  const base = trilha.getBoundingClientRect();
  // A dica (300 px) fica centrada no risco, sem passar das bordas da trilha. CSSOM: permitido pela CSP.
  dica.style.left = `${Math.min(Math.max(r.left - base.left - 150, 0), Math.max(base.width - 300, 0))}px`;
  // Na tela estreita a trilha quebra em linhas (cultura.css): a dica vai logo abaixo do risco, porque o
  // "top" fixo do CSS cairia em outra linha. No computador vale o lugar de sempre.
  if (estreita.matches) dica.style.top = `${r.bottom - base.top + 12}px`;
  else dica.style.removeProperty("top");
  const partes = [
    Object.assign(document.createElement("span"), { className: "t-rotulo", textContent: rotulo ?? "" }),
    Object.assign(document.createElement("b"), { textContent: nome ?? "" }),
    Object.assign(document.createElement("p"), { textContent: resumo ?? "" }),
  ];
  if (meta) partes.push(Object.assign(document.createElement("span"), { className: "t-dado", textContent: meta }));
  dica.replaceChildren(...partes);
  dica.hidden = false;
  requestAnimationFrame(() => dica.classList.add("aberta"));
}
function esconderDica() {
  dica?.classList.remove("aberta");
  if (dica) dica.hidden = true;
}

for (const risco of document.querySelectorAll<HTMLElement>(".risco")) {
  risco.addEventListener("mouseenter", () => mostrarDica(risco));
  risco.addEventListener("focus", () => mostrarDica(risco));
  risco.addEventListener("mouseleave", esconderDica);
  risco.addEventListener("blur", esconderDica);
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") esconderDica(); // quem usa teclado consegue fechar a dica (WCAG 1.4.13)
});
