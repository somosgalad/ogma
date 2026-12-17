// Número que conta do zero até o valor quando aparece na tela (aula viva e abertura).
// O valor certo já vem escrito no HTML: quem lê sem JavaScript, ou com leitor de tela, recebe o número final.
// Com "reduzir movimento" ligado no aparelho, o número fica parado no valor final.

const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Prepara o contador: mostra "0" só em quem vai mesmo contar (quem chega pelo link direto não vê "0" parado
// se o script falhar depois).
export function prepararContagem(el: HTMLElement): void {
  const contador = el.querySelector(".contador");
  if (contador && !reduzir) contador.textContent = "0";
}

// "aoPasso" recebe a fração já contada (0 a 1): a aula usa para acender os riscos do fio junto com o número.
export function contar(el: HTMLElement, aoPasso?: (fracao: number) => void): void {
  if (el.dataset.contou) return;
  el.dataset.contou = "1";
  const alvo = Number(el.dataset.valor);
  const contador = el.querySelector(".contador");
  let n = reduzir ? alvo : 0;
  const passo = () => {
    if (contador) contador.textContent = n.toLocaleString("pt-BR");
    aoPasso?.(n / (alvo || 1));
    if (n < alvo) {
      // ~24 passos, seja o número 7 ou 700: a contagem dura o mesmo tempo
      n = Math.min(alvo, n + Math.max(1, Math.round(alvo / 24)));
      setTimeout(passo, 55);
    }
  };
  passo();
}
