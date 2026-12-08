// Busca com o Pagefind. O índice (/pagefind/) só existe depois do build completo (npm run build).
interface Resultado {
  url: string;
  excerpt: string;
  meta: { title?: string; tipo?: string };
}
interface Pagefind {
  init: () => Promise<void>;
  search: (termo: string) => Promise<{ results: { data: () => Promise<Resultado> }[] } | null>;
  debouncedSearch: (termo: string) => Promise<{ results: { data: () => Promise<Resultado> }[] } | null>;
}

const campo = document.getElementById("q") as HTMLInputElement | null;
const lista = document.getElementById("resultados");
const situacao = document.getElementById("situacao");
let pagefind: Pagefind | null = null;

async function carregar(): Promise<Pagefind | null> {
  if (pagefind) return pagefind;
  try {
    // O caminho fica numa variável para o Vite não tentar empacotar o arquivo na hora do build.
    const caminho = "/pagefind/pagefind.js";
    pagefind = (await import(/* @vite-ignore */ caminho)) as Pagefind;
    await pagefind.init();
  } catch {
    if (situacao) situacao.textContent = "A busca não carregou. Recarregue a página para tentar de novo.";
  }
  return pagefind;
}

// O Pagefind devolve /celtas/druidas.html; o site usa endereços sem .html.
const limpo = (url: string) => url.replace(/\.html$/, "");

function item(r: Resultado): HTMLLIElement {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.href = limpo(r.url);
  const nome = document.createElement("span");
  nome.className = "nome";
  nome.textContent = r.meta.title ?? limpo(r.url);
  const sobre = document.createElement("span");
  sobre.className = "sobre";
  // O trecho vem do próprio Pagefind, com <mark> nas palavras achadas (texto do nosso site, já escapado por ele).
  sobre.innerHTML = r.excerpt;
  a.append(nome);
  if (r.meta.tipo) {
    // O tipo (aula, fonte, peça) vem logo depois do nome, menor, para saber o que vai abrir.
    const tipo = document.createElement("span");
    tipo.className = "resultado-tipo";
    tipo.textContent = r.meta.tipo;
    nome.append(" ", tipo);
  }
  a.append(sobre);
  li.append(a);
  return li;
}

async function buscar(termo: string) {
  if (!lista || !situacao) return;
  const limpoTermo = termo.trim();
  history.replaceState(null, "", limpoTermo ? `/busca?q=${encodeURIComponent(limpoTermo)}` : "/busca");
  if (!limpoTermo) {
    lista.replaceChildren();
    situacao.textContent = "";
    return;
  }
  const pf = await carregar();
  if (!pf) return;
  const resposta = await pf.debouncedSearch(limpoTermo);
  if (resposta === null) return; // outra tecla chegou antes; esta busca foi descartada
  const dados = await Promise.all(resposta.results.slice(0, 20).map((r) => r.data()));
  lista.replaceChildren(...dados.map(item));
  situacao.textContent =
    dados.length === 0
      ? `Nada encontrado para "${limpoTermo}". Tente outra palavra ou o nome de um autor.`
      : `${resposta.results.length} ${resposta.results.length === 1 ? "resultado" : "resultados"}`;
}

if (campo) {
  const inicial = new URLSearchParams(location.search).get("q") ?? "";
  campo.value = inicial;
  campo.focus();
  if (inicial) buscar(inicial);
  campo.addEventListener("input", () => buscar(campo.value));
  campo.form?.addEventListener("submit", (e) => {
    e.preventDefault();
    buscar(campo.value);
  });
}
