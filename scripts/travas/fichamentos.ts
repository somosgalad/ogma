// Fichamentos: o trecho exato de cada fonte, guardado antes de qualquer aula ser escrita.
// Formato em docs/metodo-de-pesquisa.md ("Formato do fichamento").
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { extrairCitacoes } from "./citacoes.ts";

// Separa o fichamento em blocos pelo título "## <local>". Devolve local → texto do bloco.
export function lerFichamento(texto: string): Map<string, string> {
  const blocos = new Map<string, string>();
  const semCabecalho = texto.replace(/^---\n[\s\S]*?\n---\n/, "");
  for (const parte of semCabecalho.split(/^## /m).slice(1)) {
    const [titulo, ...resto] = parte.split("\n");
    blocos.set(titulo.trim(), resto.join("\n").trim());
  }
  return blocos;
}

// Lê o fichamento de uma fonte; null se ainda não foi fichada.
export function fichamentoDa(raiz: string, fonte: string): Map<string, string> | null {
  const caminho = join(raiz, "fichamentos", `${fonte}.md`);
  return existsSync(caminho) ? lerFichamento(readFileSync(caminho, "utf8")) : null;
}

// Para o revisor independente: cada parágrafo da aula seguido dos trechos que ele cita.
// Assim quem revisa lê a frase e a fonte lado a lado, sem caçar o livro.
export function montarPares(aula: string, raiz: string): string {
  const corpo = aula.replace(/^---\n[\s\S]*?\n---\n/, "");
  const saida: string[] = [];
  for (const paragrafo of corpo.split(/\n\s*\n/).map((p) => p.trim())) {
    if (paragrafo === "" || /^#{1,6}\s/.test(paragrafo)) continue;
    saida.push(`### Frase\n${paragrafo}\n`);
    for (const { fonte, local } of extrairCitacoes(paragrafo)) {
      const trecho = local ? fichamentoDa(raiz, fonte)?.get(local) : undefined;
      saida.push(
        `**Fonte ${fonte}, ${local ?? "sem local"}:**\n${trecho ?? "⚠ trecho não encontrado no fichamento"}\n`,
      );
    }
    saida.push("**Confere?** ( ) sim ( ) não ( ) em parte — por quê:\n\n---\n");
  }
  return saida.join("\n");
}
