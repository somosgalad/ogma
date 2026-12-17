// A política de privacidade tem de contar tudo o que o navegador pede a outros sites. A lista de sites de fora
// que a página pode carregar está na CSP (astro.config.mjs). Se alguém liberar um site novo lá e esquecer de
// explicar na política, este teste falha.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const config = readFileSync("astro.config.mjs", "utf8");
const politica = readFileSync("src/pages/privacidade.astro", "utf8").toLowerCase();

// Todo endereço https:// citado nas diretivas da CSP (img-src, frame-src...). Só dentro de "directives: [...]":
// o endereço do próprio site (site:) também está no arquivo e não é "de fora".
const diretivas = config.match(/directives:\s*\[([\s\S]*?)\]/)?.[1] ?? "";
const sitesDeFora = [...new Set([...diretivas.matchAll(/https:\/\/([a-z0-9.-]+)/g)].map((m) => m[1]))];

test("a CSP libera sites de fora (senão o teste abaixo não confere nada)", () => {
  assert.ok(sitesDeFora.length >= 4, `achei só ${sitesDeFora.join(", ")}`);
});

test("cada site de fora liberado na CSP aparece na política de privacidade", () => {
  for (const site of sitesDeFora) {
    // Basta o nome do meio do endereço: "wikimedia", "metmuseum", "ytimg", "youtube-nocookie"...
    const marca = site.split(".").at(-2) ?? site;
    assert.ok(politica.includes(marca), `a política não fala de ${site} (procurei "${marca}")`);
  }
});
