// Gera o material do revisor independente para uma aula (docs/revisor-independente.md).
// Uso: npm run revisar -- cerebro/culturas/celtas/aulas/druidas.md
import { readFileSync } from "node:fs";
import { montarPares } from "../travas/fichamentos.ts";

const arquivo = process.argv[2];
if (!arquivo) {
  console.error("Diga qual aula revisar: npm run revisar -- <caminho da aula>");
  process.exit(1);
}
console.log(`# Revisão independente: ${arquivo}\n`);
console.log(montarPares(readFileSync(arquivo, "utf8"), "cerebro"));
