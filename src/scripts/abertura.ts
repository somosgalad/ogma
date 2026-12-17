// Movimento da abertura 2D (página inicial). O HTML já vem inteiro e legível do build: este script só
// acrescenta o movimento, e o CSS só esconde algo para animar quando a raiz ganha a classe .ligado.
// Regras do M1 fraco: só transform, opacity e clip-path; nada de canvas, WebGL ou desfoque animado.
// Com "reduzir movimento" ligado no aparelho, nada se mexe: a página fica no estado final, já completa.
import { ligarEfeitos } from "./abertura-efeitos.ts";
import { contar, prepararContagem } from "./contar.ts";
import { decifrar } from "./decifrar.ts";

const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const raiz = document.getElementById("inicio-raiz");
const todos = <T extends HTMLElement = HTMLElement>(seletor: string) => [...document.querySelectorAll<T>(seletor)];

// ═══ citação que abre o trecho fichado ═══
// Sem JavaScript o link leva à biblioteca e o trecho aparece aberto; aqui ele vira um botão que abre e fecha.
for (const link of todos<HTMLAnchorElement>(".abre-cita")) {
  const trecho = document.getElementById(link.dataset.alvo ?? "");
  if (!trecho) continue;
  trecho.hidden = true;
  link.setAttribute("role", "button");
  link.setAttribute("aria-expanded", "false");
  link.setAttribute("aria-controls", trecho.id);
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const abrir = trecho.hidden;
    trecho.hidden = !abrir;
    link.setAttribute("aria-expanded", String(abrir));
    // Um quadro depois de aparecer, a classe dispara a entrada (opacity + transform)
    if (abrir) requestAnimationFrame(() => trecho.classList.add("aberto"));
    else trecho.classList.remove("aberto");
  });
  // Com role=button, a barra de espaço também tem de abrir (o Enter o link já trata)
  link.addEventListener("keydown", (e) => {
    if (e.key === " ") {
      e.preventDefault();
      link.click();
    }
  });
}

if (raiz && !reduzir) {
  raiz.classList.add("ligado");
  ligarEfeitos(raiz); // parallax, faixas, lente, lupa e o "Ogma" que vira ogam
  for (const el of todos(".numero-vivo")) prepararContagem(el);

  // ═══ entrada: a haste atravessa, as letras se gravam e o nome decifra ═══
  // As fontes chegam primeiro: sem isso o ogam piscaria numa letra reserva antes da certa.
  document.fonts.ready.then(() => {
    raiz.classList.add("gravando");
    const nome = document.querySelector<HTMLElement>(".entrada__nome");
    // O nome decifra depois que as quatro letras foram gravadas (~1,4 s de haste + traços)
    if (nome) setTimeout(() => decifrar(nome), 1400);
  });

  // ═══ estações: entram ao aparecer ═══
  const olho = new IntersectionObserver(
    (itens) => {
      for (const it of itens) {
        if (!it.isIntersecting) continue;
        const el = it.target as HTMLElement;
        el.classList.add("dentro");
        const titulo = el.querySelector<HTMLElement>(".estacao__titulo");
        if (titulo) decifrar(titulo);
        for (const n of el.querySelectorAll<HTMLElement>(".numero-vivo")) contar(n);
        olho.unobserve(el); // cada estação anima uma vez só
      }
    },
    { threshold: 0.25 },
  );
  for (const el of todos(".estacao, .fim")) olho.observe(el);
}

// ═══ o fio lateral: o risco da estação atual acende ═══
// Vale também com "reduzir movimento": acender um risco não é animação, é saber onde se está.
const links = new Map(todos<HTMLAnchorElement>(".fio-lateral a").map((a) => [a.dataset.estacao, a]));
const ondeEstou = new IntersectionObserver(
  (itens) => {
    for (const it of itens) {
      if (!it.isIntersecting) continue;
      for (const a of links.values()) a.removeAttribute("aria-current");
      links.get(it.target.id)?.setAttribute("aria-current", "step");
    }
  },
  // Conta como "atual" a estação que cruza a faixa do meio da tela
  { rootMargin: "-45% 0px -45% 0px" },
);
for (const s of todos("#inicio-raiz > section")) ondeEstou.observe(s);

// A linha do fio enche conforme a rolagem. Onde o navegador já faz isso sozinho pelo CSS
// (animation-timeline: scroll()), o script não mexe; senão, um cálculo por quadro, no máximo.
const cheio = document.getElementById("fio-cheio");
if (cheio && !reduzir && !CSS.supports("animation-timeline: scroll()")) {
  let pedido = 0;
  const medir = () => {
    const alt = document.documentElement.scrollHeight - innerHeight;
    cheio.style.transform = `scaleY(${Math.min(scrollY / Math.max(alt, 1), 1)})`; // CSSOM: a CSP permite
  };
  addEventListener(
    "scroll",
    () => {
      cancelAnimationFrame(pedido);
      pedido = requestAnimationFrame(medir);
    },
    { passive: true },
  );
  medir();
}

document.documentElement.dataset.pronta = "1"; // sinal para os testes de tela
