// Painel de citação da aula. Ao clicar num número, o trecho da fonte abre ao lado do texto (embaixo, no
// celular, cobrindo no máximo 60% da tela), sem sair da página. O conteúdo vem dos <template data-cita> que o build já deixou prontos.
const painel = document.getElementById("painel-fonte");
const corpo = painel?.querySelector<HTMLElement>(".painel-fonte__corpo");
const fechar = painel?.querySelector<HTMLButtonElement>(".painel-fonte__fechar");
let aberto: HTMLAnchorElement | null = null;

function abrir(numero: HTMLAnchorElement) {
  const modelo = document.querySelector<HTMLTemplateElement>(
    `template[data-cita="${CSS.escape(numero.dataset.cita ?? "")}"]`,
  );
  if (!painel || !corpo || !modelo) return false;
  aberto?.setAttribute("aria-expanded", "false");
  corpo.replaceChildren(modelo.content.cloneNode(true));
  corpo.scrollTop = 0;
  painel.hidden = false;
  // Um quadro depois, para a transição de entrada partir do estado fechado.
  requestAnimationFrame(() => painel.classList.add("aberto"));
  numero.setAttribute("aria-expanded", "true");
  aberto = numero;
  corpo.focus({ preventScroll: true });
  // No celular o painel cobre a metade de baixo: o número tocado sobe para ficar visível acima dele.
  if (matchMedia("(max-width: 760px)").matches && numero.getBoundingClientRect().top > innerHeight * 0.35) {
    scrollTo({ top: scrollY + numero.getBoundingClientRect().top - innerHeight * 0.2, behavior: "smooth" });
  }
  return true;
}

function fecharPainel() {
  if (!painel || painel.hidden) return;
  painel.classList.remove("aberto");
  aberto?.setAttribute("aria-expanded", "false");
  aberto?.focus(); // o foco volta ao número que abriu o painel (e a página rola até ele, se preciso)
  aberto = null;
  const esconder = () => {
    if (!painel.classList.contains("aberto")) painel.hidden = true;
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) esconder();
  else painel.addEventListener("transitionend", esconder, { once: true });
}

for (const numero of document.querySelectorAll<HTMLAnchorElement>("a.cita[data-cita]")) {
  numero.setAttribute("aria-expanded", "false");
  numero.setAttribute("aria-controls", "painel-fonte");
  numero.addEventListener("click", (e) => {
    // Clique no número que já está aberto fecha o painel; Ctrl/Cmd+clique segue o link normal.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (aberto === numero) fecharPainel();
    else abrir(numero);
  });
}
fechar?.addEventListener("click", fecharPainel);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharPainel();
});
