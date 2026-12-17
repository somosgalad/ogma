// Interatividade da aula viva (protótipo aprovado: prototipos/identidade/aula.js).
// O HTML já chega completo do build: aqui só se "liga" cada bloco. Cada um ganha a classe .ligado ANTES de
// mudar de forma, e o CSS só empilha cartas, esconde abas etc. quando ela está lá. Se este script não rodar,
// a aula continua inteira e legível.
// Nada é buscado na internet: os trechos da gaveta estão em <template> na própria página.
import { contar, prepararContagem } from "./contar.ts";
import { decifrar } from "./decifrar.ts";

const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const todos = <T extends Element = HTMLElement>(seletor: string, raiz: ParentNode = document) => [
  ...raiz.querySelectorAll<T & Element>(seletor),
];

// ═══ baralho: uma carta por vez (setas, teclado, arrastar); progresso em riscos de ogam ═══
// A régua vai de 800 a.C. a 1200 d.C.; cada ano vira uma porcentagem da largura.
const MIN = -800;
const MAX = 1200;
const pct = (ano: number) => ((ano - MIN) / (MAX - MIN)) * 100;

for (const raiz of todos("[data-baralho]")) {
  const cartas = todos<HTMLLIElement>(".carta", raiz);
  const marcas = todos<HTMLButtonElement>(".baralho__fio button", raiz);
  const repare = raiz.querySelector<HTMLElement>(".baralho__repare");
  const controles = raiz.querySelector<HTMLElement>(".baralho__controles");
  const [voltar, avancar] = todos<HTMLButtonElement>(".baralho__seta", raiz);
  const legenda = raiz.querySelector<HTMLElement>(".baralho__legenda");
  if (!repare || !controles || !voltar || !avancar || !legenda) continue;
  // Régua: a faixa do período de cada carta vai para o lugar pelas variáveis --de e --largura.
  for (const r of todos("[data-de]", raiz)) {
    const de = Number(r.dataset.de);
    const ate = Number(r.dataset.ate ?? de);
    const faixa = r.querySelector<HTMLElement>(".regua__faixa");
    faixa?.style.setProperty("--de", `${pct(de)}%`);
    faixa?.style.setProperty("--largura", `${Math.max(pct(ate) - pct(de), 0)}%`);
  }
  raiz.classList.add("ligado");
  controles.hidden = false;
  let atual = 0;
  const ir = (n: number) => {
    const focado = document.activeElement;
    atual = Math.max(0, Math.min(cartas.length - 1, n));
    cartas.forEach((c, i) => {
      const d = i - atual;
      c.dataset.pos = d < 0 ? "saiu" : d > 2 ? "fora" : String(d);
      c.inert = d !== 0; // a carta de trás não recebe foco nem é lida
    });
    marcas.forEach((m, i) => {
      m.setAttribute("aria-current", String(i === atual));
      m.classList.toggle("vista", i < atual);
    });
    voltar.disabled = atual === 0;
    avancar.disabled = atual === cartas.length - 1;
    // Botão desligado perde o foco e ele cairia no <body>: passa para a outra seta. E se o foco estava num
    // link da carta que acabou de ir para trás (inerte), volta para o baralho.
    if (focado === avancar && avancar.disabled) voltar.focus();
    else if (focado === voltar && voltar.disabled) avancar.focus();
    else if (focado instanceof HTMLElement && focado.closest<HTMLElement>(".carta")?.inert) raiz.focus();
    legenda.textContent = `${String(atual + 1).padStart(2, "0")} de ${String(cartas.length).padStart(2, "0")}`;
    // O "Repare" da carta atual vai para a caixa embaixo do baralho (a cópia de dentro da carta fica escondida).
    const daCarta = cartas[atual].querySelector(".carta__repare");
    repare.replaceChildren(...[...(daCarta?.childNodes ?? [])].map((n) => n.cloneNode(true)));
    repare.hidden = !daCarta;
  };
  raiz.addEventListener("click", (e) => {
    const alvo = e.target as HTMLElement;
    const seta = alvo.closest<HTMLElement>(".baralho__seta");
    if (seta) ir(atual + Number(seta.dataset.dir));
    const marca = alvo.closest<HTMLButtonElement>(".baralho__fio button");
    if (marca) ir(marcas.indexOf(marca));
  });
  raiz.tabIndex = 0;
  // role="group": sem papel, o aria-label de uma div não é lido. A legenda "01 de 05" é aria-live (Baralho.astro).
  raiz.setAttribute("role", "group");
  raiz.setAttribute("aria-label", "Cartas: use as setas do teclado para passar");
  raiz.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") ir(atual + 1);
    if (e.key === "ArrowLeft") ir(atual - 1);
  });
  // Arrastar com o dedo ou o mouse: mais de 50 px para um lado troca de carta.
  let x0: number | null = null;
  raiz.addEventListener("pointerdown", (e) => {
    const alvo = e.target as HTMLElement;
    if (alvo.closest(".carta") && !alvo.closest("button, a")) x0 = e.clientX;
  });
  raiz.addEventListener("pointerup", (e) => {
    if (x0 !== null && Math.abs(e.clientX - x0) > 50) ir(atual + (e.clientX < x0 ? 1 : -1));
    x0 = null;
  });
  ir(0);
}

// ═══ abas ═══
for (const raiz of todos("[data-abas]")) {
  const botoes = todos<HTMLButtonElement>('[role="tab"]', raiz);
  const paineis = todos(".classe-painel", raiz);
  const lista = raiz.querySelector<HTMLElement>('[role="tablist"]');
  if (!lista) continue;
  raiz.classList.add("ligado");
  lista.hidden = false;
  for (const p of paineis) p.setAttribute("role", "tabpanel");
  const mostrar = (i: number, focar = false) => {
    botoes.forEach((b, k) => {
      b.setAttribute("aria-selected", String(k === i));
      b.tabIndex = k === i ? 0 : -1; // Tab entra só na aba escolhida; as setas trocam (padrão de abas)
    });
    paineis.forEach((p, k) => {
      p.hidden = k !== i;
    });
    if (focar) botoes[i].focus();
  };
  botoes.forEach((b, i) => {
    b.addEventListener("click", () => mostrar(i));
  });
  lista.addEventListener("keydown", (e) => {
    const i = botoes.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowRight") mostrar((i + 1) % botoes.length, true);
    if (e.key === "ArrowLeft") mostrar((i - 1 + botoes.length) % botoes.length, true);
  });
  mostrar(Number(raiz.dataset.inicial ?? 0));
}

// ═══ quiz: uma pergunta por vez, com placar no fim ═══
for (const raiz of todos("[data-quiz]")) {
  const perguntas = todos<HTMLLIElement>(".quiz__pergunta", raiz);
  const fim = raiz.querySelector<HTMLElement>(".quiz__fim");
  if (!fim) continue;
  raiz.classList.add("ligado");
  let q = 0;
  let acertos = 0;
  const mostrar = () => {
    fim.hidden = true;
    perguntas.forEach((p, i) => {
      p.hidden = i !== q;
      // Volta a pergunta ao começo (vale também para "Jogar de novo").
      for (const b of todos<HTMLButtonElement>(".quiz__opcoes button", p)) {
        b.disabled = false;
        b.classList.remove("certa", "errada");
      }
      const gabarito = p.querySelector<HTMLElement>(".quiz__gabarito");
      const resposta = p.querySelector<HTMLElement>(".quiz__resposta");
      const pe = p.querySelector<HTMLElement>(".quiz__pe");
      const seguir = p.querySelector<HTMLElement>(".quiz__seguir");
      if (gabarito) gabarito.hidden = true;
      if (resposta) {
        resposta.hidden = false;
        resposta.replaceChildren();
      }
      if (pe) pe.hidden = false;
      if (seguir) seguir.hidden = true;
    });
  };
  raiz.addEventListener("click", (e) => {
    const alvo = e.target as HTMLElement;
    if (alvo.closest(".quiz__denovo")) {
      q = 0;
      acertos = 0;
      mostrar();
      perguntas[0].querySelector("button")?.focus();
      return;
    }
    if (alvo.closest(".quiz__seguir")) {
      q++;
      if (q < perguntas.length) {
        mostrar();
        perguntas[q].querySelector("button")?.focus();
        return;
      }
      for (const p of perguntas) p.hidden = true;
      fim.hidden = false;
      const placar = fim.querySelector("[data-placar]");
      const comentario = fim.querySelector("[data-comentario]");
      if (placar) placar.textContent = `${acertos} de ${perguntas.length}`;
      if (comentario)
        comentario.textContent =
          acertos === perguntas.length ? "Leitura atenta." : "Vale rever os blocos acima e tentar de novo.";
      fim.querySelector("button")?.focus();
      return;
    }
    const escolha = alvo.closest<HTMLButtonElement>(".quiz__opcoes button");
    if (!escolha || escolha.disabled) return;
    const p = perguntas[q];
    const certa = p.dataset.certa ?? "";
    const acertou = escolha.textContent?.trim() === certa;
    if (acertou) acertos++;
    for (const b of todos<HTMLButtonElement>(".quiz__opcoes button", p)) {
      b.disabled = true;
      if (b.textContent?.trim() === certa) b.classList.add("certa");
      else if (b === escolha) b.classList.add("errada");
    }
    // "Isso." ou "É Diodoro." + o porquê (que já veio pronto do build, com as citações).
    const resposta = p.querySelector<HTMLElement>(".quiz__resposta");
    const porque = p.querySelector(".quiz__porque");
    if (resposta) {
      resposta.replaceChildren(
        acertou ? "Isso. " : `É ${certa}. `,
        ...[...(porque?.childNodes ?? [])].map((n) => n.cloneNode(true)),
      );
    }
    const seguir = p.querySelector<HTMLButtonElement>(".quiz__seguir");
    if (seguir) {
      seguir.hidden = false;
      seguir.focus();
    }
  });
  mostrar();
}

// ═══ galeria: escolhe a peça na tira, ela abre grande com a ficha ═══
for (const raiz of todos("[data-galeria]")) {
  const palco = raiz.querySelector<HTMLElement>(".galeria__palco");
  const tira = raiz.querySelector<HTMLElement>(".galeria__tira");
  const img = palco?.querySelector("img");
  const ficha = palco?.querySelector(".galeria__ficha");
  if (!palco || !tira || !img || !ficha) continue;
  const botoes = todos<HTMLButtonElement>("[data-peca]", tira);
  const mostrar = (id: string) => {
    const li = raiz.querySelector(`[data-ficha="${CSS.escape(id)}"]`);
    const foto = li?.querySelector("img");
    if (!li || !foto) return;
    img.src = foto.src;
    img.alt = foto.alt;
    img.classList.remove("entra");
    void img.offsetWidth; // reinicia a animação de entrada
    img.classList.add("entra");
    ficha.replaceChildren(...[...(li.querySelector("figcaption")?.childNodes ?? [])].map((n) => n.cloneNode(true)));
    for (const b of botoes) b.setAttribute("aria-pressed", String(b.dataset.peca === id));
  };
  raiz.classList.add("ligado");
  palco.hidden = false;
  tira.hidden = false;
  tira.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-peca]");
    if (b?.dataset.peca) mostrar(b.dataset.peca);
  });
  if (botoes[0]?.dataset.peca) mostrar(botoes[0].dataset.peca);
}

// ═══ linha do tempo ═══
for (const raiz of todos("[data-tempo]")) {
  const fio = raiz.querySelector<HTMLElement>(".tempo__fio");
  const painel = raiz.querySelector<HTMLElement>(".tempo__painel--vivo");
  const itens = todos(".tempo__lista > li", raiz);
  if (!fio || !painel) continue;
  const marcos = todos<HTMLButtonElement>(".tempo__marco", fio);
  const mostrar = (i: number) => {
    marcos.forEach((m, k) => {
      m.setAttribute("aria-pressed", String(k === i));
    });
    painel.replaceChildren(...[...itens[i].childNodes].map((n) => n.cloneNode(true)));
  };
  raiz.classList.add("ligado");
  fio.hidden = false;
  painel.hidden = false;
  fio.addEventListener("click", (e) => {
    const m = (e.target as HTMLElement).closest<HTMLElement>(".tempo__marco");
    if (m) mostrar(Number(m.dataset.i));
  });
  mostrar(0);
}

// ═══ termos que viram ═══
for (const lista of todos(".termos")) {
  lista.classList.add("ligado");
  for (const termo of todos(".termo", lista)) {
    const frente = termo.querySelector<HTMLButtonElement>(".termo__frente");
    const verso = termo.querySelector<HTMLElement>(".termo__verso");
    const voltar = termo.querySelector<HTMLButtonElement>(".termo__voltar");
    if (!frente || !verso || !voltar) continue;
    frente.disabled = false;
    voltar.hidden = false;
    // O lado que está de costas fica "inerte": o Tab não cai num link que não se vê.
    const virar = (virado: boolean) => {
      termo.classList.toggle("virado", virado);
      frente.setAttribute("aria-expanded", String(virado));
      frente.inert = virado;
      verso.inert = !virado;
      // O foco vai para o lado que ficou de frente e a página rola só o necessário para ele aparecer
      // (antes o preventScroll deixava o "Voltar" fora da janela, WCAG 2.4.11).
      const alvo = virado ? voltar : frente;
      alvo.focus({ preventScroll: true });
      alvo.scrollIntoView({ block: "nearest" });
    };
    verso.inert = true;
    frente.addEventListener("click", () => virar(true));
    voltar.addEventListener("click", () => virar(false));
  }
}

// ═══ ontem × hoje ═══
for (const raiz of todos("[data-vira]")) {
  const botao = raiz.querySelector<HTMLButtonElement>(".vira__botao");
  const rotulo = botao?.querySelector("span");
  const hoje = raiz.querySelector<HTMLElement>(".vira__lado--hoje");
  if (!botao || !rotulo || !hoje) continue;
  raiz.classList.add("ligado");
  botao.hidden = false;
  // O lado de hoje começa apagado: inerte, o Tab não cai num link que não se lê (como nos termos que viram).
  hoje.inert = true;
  botao.addEventListener("click", () => {
    const virado = raiz.classList.toggle("virado");
    hoje.inert = !virado;
    botao.setAttribute("aria-pressed", String(virado));
    rotulo.textContent = (virado ? botao.dataset.voltar : botao.dataset.ir) ?? "";
  });
}

// ═══ vídeo: só chama o YouTube no toque (sem cookie antes disso, e mais leve) ═══
document.addEventListener("click", (e) => {
  const capa = (e.target as HTMLElement).closest<HTMLAnchorElement>("a.video__capa");
  if (!capa || e.metaKey || e.ctrlKey || e.shiftKey) return; // Ctrl/Cmd+clique abre no YouTube, como link
  const id = capa.dataset.video ?? "";
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
  e.preventDefault();
  const f = document.createElement("iframe");
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&cc_load_policy=1&cc_lang_pref=pt&hl=pt-BR`;
  f.title = (capa.getAttribute("aria-label") ?? "Vídeo").replace(/^Tocar (o vídeo )?/, "");
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.referrerPolicy = "strict-origin-when-cross-origin";
  // Camada extra (Ares, 17/12/2026): o player não consegue trocar a página do Ogma nem abrir nada sem clique
  f.setAttribute(
    "sandbox",
    "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox",
  );
  capa.replaceWith(f);
  f.focus();
});

// ═══ gaveta da fonte: o trecho fichado ao lado do texto, sem sair da página ═══
const gaveta = document.getElementById("gaveta");
const corpo = gaveta?.querySelector<HTMLElement>(".gaveta__corpo");
let origem: HTMLAnchorElement | null = null;
// Até 600 px a gaveta cobre a tela: ela vira janela (modal). O resto da página fica inerte, e o Tab não
// escapa para o texto escondido atrás (WCAG 2.4.11). No computador o texto continua à vista e usável.
const estreita = matchMedia("(max-width: 600px)");
let inertes: HTMLElement[] = [];

function prenderFoco(g: HTMLElement) {
  // Sobe da gaveta até o <body> e deixa inerte cada irmão do caminho (barra, artigo, rodapé...).
  // Só guarda quem NÓS deixamos inerte, para não soltar depois o que já estava (cartas de trás).
  for (let el: HTMLElement | null = g; el?.parentElement && el !== document.body; el = el.parentElement) {
    for (const irmao of el.parentElement.children) {
      if (irmao === el || !(irmao instanceof HTMLElement) || irmao.inert) continue;
      irmao.inert = true;
      inertes.push(irmao);
    }
  }
  g.setAttribute("role", "dialog");
  g.setAttribute("aria-modal", "true");
}

function soltarFoco() {
  for (const el of inertes) el.inert = false;
  inertes = [];
  gaveta?.removeAttribute("role");
  gaveta?.removeAttribute("aria-modal");
}

function abrirGaveta(cita: HTMLAnchorElement): boolean {
  const modelo = document.querySelector<HTMLTemplateElement>(
    `template[data-cita="${CSS.escape(cita.dataset.cita ?? "")}"]`,
  );
  if (!gaveta || !corpo || !modelo) return false;
  origem?.setAttribute("aria-expanded", "false");
  corpo.replaceChildren(modelo.content.cloneNode(true));
  corpo.scrollTop = 0;
  gaveta.hidden = false;
  // Um quadro depois, para a transição de entrada partir da gaveta fechada.
  requestAnimationFrame(() => gaveta.classList.add("aberta"));
  cita.setAttribute("aria-expanded", "true");
  origem = cita;
  soltarFoco(); // trocar de citação com a gaveta aberta não empilha inertes
  if (estreita.matches) prenderFoco(gaveta);
  corpo.focus({ preventScroll: true });
  return true;
}

// devolver: o foco volta à citação que abriu a gaveta (Esc e "Fechar"). Quando o foco já saiu sozinho
// (Tab para fora, clique em outro lugar), ele fica onde a pessoa pôs.
function fecharGaveta(devolver = true) {
  if (!gaveta || gaveta.hidden || !origem) return;
  // origem é zerada ANTES de mover o foco: o focus() abaixo dispara o "focusout" da gaveta, que chamaria
  // esta função de novo no meio do caminho (achado na prova: a citação não voltava à tela).
  const volta = origem;
  origem = null;
  gaveta.classList.remove("aberta");
  soltarFoco();
  volta.setAttribute("aria-expanded", "false");
  if (devolver) {
    volta.focus({ preventScroll: true });
    // A citação pode ter ficado fora da janela (rolou-se com a gaveta aberta): traz ela ao meio da tela.
    const r = volta.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) volta.scrollIntoView({ block: "center" });
  }
  const esconder = () => {
    if (!gaveta.classList.contains("aberta")) gaveta.hidden = true;
  };
  if (reduzir) esconder();
  else gaveta.addEventListener("transitionend", esconder, { once: true });
}

for (const cita of todos<HTMLAnchorElement>("a.cita[data-cita]")) {
  cita.setAttribute("aria-expanded", "false");
  cita.setAttribute("aria-controls", "gaveta");
}
// No computador, o Tab que sai da gaveta (depois do "Fechar") fecha ela: a gaveta aberta não fica cobrindo
// o que o foco foi visitar. Exceção: clicar na própria citação, que o clique abaixo trata como "fechar".
let apontou = 0;
document.addEventListener("pointerdown", () => {
  apontou = performance.now();
});
gaveta?.addEventListener("focusout", (e) => {
  const para = e.relatedTarget;
  if (!origem || estreita.matches || !(para instanceof Node) || gaveta.contains(para)) return;
  if (para === origem && performance.now() - apontou < 600) return;
  fecharGaveta(false);
});
document.addEventListener("click", (e) => {
  const alvo = e.target as HTMLElement;
  const cita = alvo.closest<HTMLAnchorElement>("a.cita[data-cita]");
  if (cita) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // Ctrl/Cmd+clique segue o link para a biblioteca
    e.preventDefault();
    if (origem === cita) fecharGaveta();
    else abrirGaveta(cita);
    return;
  }
  if (alvo.closest(".gaveta__fechar")) fecharGaveta();
  else if (gaveta && !gaveta.hidden && !alvo.closest(".gaveta")) fecharGaveta(false); // clique fora fecha
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharGaveta();
});

// ═══ aparece ao entrar na tela; o número conta ═══
// A contagem mora em contar.ts (a abertura usa a mesma); aqui os riscos do fio acendem junto com o número.
function contarNumero(el: HTMLElement) {
  const tracos = todos("i", el);
  contar(el, (fracao) => {
    for (const t of tracos.slice(0, Math.round(fracao * tracos.length))) t.classList.add("on");
  });
}
const numeros = todos("[data-numero]");
for (const el of numeros) {
  el.classList.add("ligado");
  prepararContagem(el);
}
const olho = new IntersectionObserver(
  (itens) => {
    for (const it of itens) {
      if (!it.isIntersecting) continue;
      const el = it.target as HTMLElement;
      if (el.classList.contains("decifra")) decifrar(el);
      if (el.dataset.numero !== undefined) contarNumero(el);
      el.classList.add("visto");
      olho.unobserve(el);
    }
  },
  { threshold: 0.3 },
);
for (const el of todos(".decifra")) olho.observe(el);
for (const el of numeros) olho.observe(el);
if (!reduzir) {
  for (const el of todos(
    ".lead, .paragrafo, .baralho, .classes, .repare, .curiosidade, .video, .quiz, .galeria, .tempo, .termos, .vira, .fim__proxima",
  )) {
    el.classList.add("surge");
    olho.observe(el);
  }
}

// ═══ progresso da leitura na barra ═══
const barra = document.getElementById("progresso");
if (barra) {
  let pedido = 0;
  addEventListener(
    "scroll",
    () => {
      // Um cálculo por quadro, no máximo (rolar dispara muitos eventos seguidos).
      cancelAnimationFrame(pedido);
      pedido = requestAnimationFrame(() => {
        const alt = document.documentElement.scrollHeight - innerHeight;
        barra.style.transform = `scaleX(${Math.min(scrollY / Math.max(alt, 1), 1)})`;
      });
    },
    { passive: true },
  );
}

document.documentElement.dataset.pronta = "1"; // sinal para os testes de tela
