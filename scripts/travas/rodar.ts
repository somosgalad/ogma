// Roda as travas no cérebro de verdade. Chamado por "npm run travas" e antes de todo "npm run build".
// Se houver problema, lista tudo e encerra com erro: o site não é gerado.
import { verificarCerebro } from "./regras.ts";

const problemas = verificarCerebro("cerebro");
if (problemas.length > 0) {
  console.error(`Travas do cérebro: ${problemas.length} problema(s)\n`);
  for (const p of problemas) console.error(`  ✗ ${p}`);
  process.exit(1);
}
console.log("Travas do cérebro: tudo certo.");
