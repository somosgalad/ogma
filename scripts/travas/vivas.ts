// Travas das aulas vivas (cerebro/culturas/<cultura>/vivas/*.json) e dos cursos (curso.json).
// Mesma ideia das travas do Markdown (regras.ts): devolve a lista de problemas; lista vazia = pode gerar o site.
// O que se confere, e por quê:
//   - campos obrigatórios e tipos certos (o esquema de src/lib/esquema-vivas.ts, o mesmo que o Astro usa);
//   - toda citação [[fonte:id, lugar]] e todo "cita" apontam para um trecho que EXISTE no fichamento
//     (a gaveta da aula mostra esse trecho: se ele não existe, a frase fica sem prova);
//   - peça e termo existem no cérebro (senão a tela mostraria um buraco);
//   - quiz com a resposta certa entre as opções;
//   - o 1º bloco é a abertura, e nunca dois blocos seguidos do mesmo tipo (menos "repare"): é o ritmo da aula.
// A conferência dos vídeos no YouTube usa a internet e fica à parte: npm run videos (scripts/videos.ts).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { aulaViva, curso as esquemaCurso } from "../../src/lib/esquema-vivas.ts";
import { arquivos, lerYaml } from "./arquivos.ts";
import { extrairCitacoes } from "./citacoes.ts";
import { fichamentoDa } from "./fichamentos.ts";

// Ids das fichas de uma pasta (fontes, imagens, glossário): o campo id de cada YAML.
function ids(pasta: string): Set<string> {
  return new Set(arquivos(pasta, ".yaml").map((c) => String(lerYaml(c).id ?? "")));
}

// Lê um JSON; se estiver quebrado, anota o problema e devolve null (as outras aulas continuam sendo conferidas).
function lerJson(caminho: string, problemas: string[], onde: string): unknown {
  try {
    return JSON.parse(readFileSync(caminho, "utf8"));
  } catch (e) {
    problemas.push(`${onde}: JSON inválido (${(e as Error).message})`);
    return null;
  }
}

// Mensagens do esquema em português de gente: "blocos.3.cartas.0.diz: ..." diz exatamente onde olhar.
function errosDoEsquema(
  resultado: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } },
  onde: string,
): string[] {
  if (resultado.success || !resultado.error) return [];
  return resultado.error.issues.map((i) => `${onde}: campo "${i.path.join(".") || "(raiz)"}" ${i.message}`);
}

// Percorre todo texto da aula (em qualquer profundidade) e entrega cada string com o caminho dela.
function cadaTexto(valor: unknown, caminho: string, fazer: (texto: string, caminho: string) => void): void {
  if (typeof valor === "string") fazer(valor, caminho);
  else if (Array.isArray(valor))
    valor.forEach((v, i) => {
      cadaTexto(v, `${caminho}[${i}]`, fazer);
    });
  else if (valor && typeof valor === "object")
    for (const [k, v] of Object.entries(valor)) cadaTexto(v, caminho ? `${caminho}.${k}` : k, fazer);
}

const TIPOS_QUE_PODEM_REPETIR = new Set(["repare"]);

export function verificarVivas(raiz: string): string[] {
  const problemas: string[] = [];
  const pastaCulturas = join(raiz, "culturas");
  if (!existsSync(pastaCulturas)) return problemas;
  const onde = (caminho: string) => relative(raiz, caminho);

  const fontes = ids(join(raiz, "fontes"));
  const pecas = ids(join(raiz, "imagens"));
  const termos = ids(join(raiz, "glossario"));

  // Citação só vale se a fonte existe, foi fichada e o lugar é EXATAMENTE um título "## ..." do fichamento.
  const conferirCitacao = (fonte: string, lugar: string | null, local: string) => {
    if (!fontes.has(fonte)) return problemas.push(`${local}: fonte "${fonte}" não existe em fontes/`);
    if (!lugar) return problemas.push(`${local}: citação de "${fonte}" sem lugar (a gaveta precisa do trecho)`);
    const fichamento = fichamentoDa(raiz, fonte);
    if (!fichamento) return problemas.push(`${local}: fonte "${fonte}" citada sem fichamento`);
    if (!fichamento.has(lugar)) problemas.push(`${local}: lugar "${lugar}" não fichado em ${fonte}`);
  };
  const conferirPeca = (peca: string | undefined, local: string) => {
    if (peca && !pecas.has(peca)) problemas.push(`${local}: peça "${peca}" não existe em imagens/`);
  };

  for (const cultura of readdirSync(pastaCulturas)) {
    const pasta = join(pastaCulturas, cultura);
    const pastaVivas = join(pasta, "vivas");
    const caminhoCurso = join(pasta, "curso.json");
    const temVivas = existsSync(pastaVivas);
    if (!temVivas && !existsSync(caminhoCurso)) continue; // cultura só com aulas antigas

    // ——— o curso ———
    const listadas = new Set<string>();
    if (!existsSync(caminhoCurso)) {
      problemas.push(`${onde(pasta)}: tem aulas vivas mas falta o curso.json (é ele que dá a ordem das aulas)`);
    } else {
      const c = lerJson(caminhoCurso, problemas, onde(caminhoCurso));
      if (c) {
        problemas.push(...errosDoEsquema(esquemaCurso.safeParse(c), onde(caminhoCurso)));
        const dados = c as {
          slug?: string;
          destaque?: string;
          pecas?: string[];
          aula_pecas?: string;
          modulos?: { aulas?: { id: string }[] }[];
        };
        if (dados.slug !== cultura)
          problemas.push(`${onde(caminhoCurso)}: slug "${dados.slug}" diferente da pasta "${cultura}"`);
        conferirPeca(dados.destaque, `${onde(caminhoCurso)} destaque`);
        for (const p of dados.pecas ?? []) conferirPeca(p, `${onde(caminhoCurso)} pecas`);
        for (const a of (dados.modulos ?? []).flatMap((m) => m.aulas ?? [])) {
          if (listadas.has(a.id)) problemas.push(`${onde(caminhoCurso)}: aula "${a.id}" aparece duas vezes`);
          listadas.add(a.id);
        }
        if (dados.aula_pecas && !existsSync(join(pastaVivas, `${dados.aula_pecas}.json`)))
          problemas.push(`${onde(caminhoCurso)}: aula_pecas "${dados.aula_pecas}" não existe em vivas/`);
      }
    }
    if (!temVivas) continue;

    // ——— cada aula viva ———
    for (const nome of readdirSync(pastaVivas).filter((n) => n.endsWith(".json"))) {
      const caminho = join(pastaVivas, nome);
      const aqui = onde(caminho);
      const dados = lerJson(caminho, problemas, aqui);
      if (!dados) continue;
      problemas.push(...errosDoEsquema(aulaViva.safeParse(dados), aqui));
      // Daqui em diante o JSON pode estar incompleto (o esquema já reclamou): tudo com "?." para não quebrar.
      const A = dados as {
        id?: string;
        peca_capa?: string;
        aula_cerebro?: string | null;
        blocos?: Record<string, unknown>[];
      };
      const id = basename(nome, ".json");
      if (A.id !== id) problemas.push(`${aqui}: id "${A.id}" diferente do nome do arquivo`);
      if (listadas.size > 0 && !listadas.has(id)) problemas.push(`${aqui}: a aula não está no curso.json da cultura`);
      if (A.aula_cerebro && !existsSync(join(pasta, "aulas", `${A.aula_cerebro}.md`)))
        problemas.push(`${aqui}: aula_cerebro "${A.aula_cerebro}" não existe em aulas/`);
      conferirPeca(A.peca_capa, `${aqui} peca_capa`);

      const blocos = Array.isArray(A.blocos) ? A.blocos : [];
      if (blocos[0]?.tipo !== "abertura") problemas.push(`${aqui}: o 1º bloco deve ser "abertura"`);
      blocos.forEach((b, i) => {
        const local = `${aqui} bloco ${i + 1} (${String(b.tipo)})`;
        if (i > 0 && b.tipo === blocos[i - 1].tipo && !TIPOS_QUE_PODEM_REPETIR.has(String(b.tipo)))
          problemas.push(`${local}: mesmo tipo do bloco anterior`);
        conferirPeca(b.peca as string | undefined, local);
        for (const p of (b.pecas as string[] | undefined) ?? []) conferirPeca(p, local);
        for (const t of (b.termos as string[] | undefined) ?? [])
          if (!termos.has(t)) problemas.push(`${local}: termo "${t}" não existe no glossário`);
        ((b.perguntas as { opcoes?: string[]; certa?: string }[] | undefined) ?? []).forEach((q, k) => {
          if (!q.opcoes?.includes(q.certa ?? ""))
            problemas.push(`${local} pergunta ${k + 1}: "certa" não está nas opções`);
        });
        (
          (b.cartas as { peca?: string; diz?: string; cita?: { fonte: string; lugar: string } }[] | undefined) ?? []
        ).forEach((c, k) => {
          conferirPeca(c.peca, `${local} carta ${k + 1}`);
          if (c.cita) conferirCitacao(c.cita.fonte, c.cita.lugar, `${local} carta ${k + 1}`);
          else if (extrairCitacoes(c.diz ?? "").length === 0) problemas.push(`${local} carta ${k + 1}: sem citação`);
        });
        if (b.tipo === "texto" && ((b.paragrafos as string[] | undefined)?.length ?? 0) > 2)
          problemas.push(`${local}: mais de 2 parágrafos (texto corrido longo vai para a aula em Markdown)`);
      });

      // Toda citação escrita no meio de qualquer texto da aula.
      cadaTexto(dados, "", (texto, caminho) => {
        const citacoes = extrairCitacoes(texto);
        for (const { fonte, local } of citacoes) conferirCitacao(fonte, local, `${aqui} ${caminho}`);
        // Cada "[[" do texto tem de ser uma citação que o leitor entende. Se sobra algum, ela está mal escrita
        // e apareceria crua na tela.
        if ((texto.match(/\[\[/g)?.length ?? 0) !== citacoes.length)
          problemas.push(`${aqui} ${caminho}: citação malformada (use [[fonte:id, lugar]])`);
      });
    }
  }
  return problemas;
}
