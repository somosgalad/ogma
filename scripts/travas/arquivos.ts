// Leitura de arquivos que as travas dividem (regras.ts e vivas.ts).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

// Lista todos os arquivos de uma pasta (e subpastas) com a extensão pedida. Pasta inexistente = lista vazia.
export function arquivos(pasta: string, extensao: string): string[] {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return arquivos(caminho, extensao);
    return nome.endsWith(extensao) ? [caminho] : [];
  });
}

export function lerYaml(caminho: string): Record<string, unknown> {
  return (parse(readFileSync(caminho, "utf8")) ?? {}) as Record<string, unknown>;
}
