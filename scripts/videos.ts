// Confere os vídeos das aulas vivas no YouTube: o canal é o que a aula diz e o vídeo deixa ser incorporado.
// Usa a internet, por isso NÃO roda no build nem no CI (lá a rede pode falhar e travar o site à toa).
// Rodar à mão quando entrar vídeo novo:  npm run videos
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { AulaViva, Video } from "../src/lib/esquema-vivas.ts";

const CULTURAS = "cerebro/culturas";
let erros = 0;

async function conferir(v: Video, onde: string): Promise<void> {
  const url = `https://www.youtube.com/watch?v=${v.id}`;
  try {
    // oEmbed: o próprio YouTube diz título e canal do vídeo.
    const resposta = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);
    if (!resposta.ok) throw new Error(`oEmbed respondeu ${resposta.status}`);
    const dados = (await resposta.json()) as { author_name: string };
    if (dados.author_name !== v.canal) {
      erros++;
      console.log(`✗ ${onde} ${v.id}: canal real é "${dados.author_name}", não "${v.canal}"`);
    }
    // A página do vídeo traz "playableInEmbed":false quando o dono não deixa incorporar.
    const pagina = await (await fetch(url, { headers: { "Accept-Language": "pt-BR" } })).text();
    if (pagina.includes('"playableInEmbed":false')) {
      erros++;
      console.log(`✗ ${onde} ${v.id}: o canal não deixa incorporar`);
    }
  } catch (e) {
    erros++;
    console.log(`✗ ${onde} ${v.id}: não abriu (${(e as Error).message})`);
  }
}

for (const cultura of readdirSync(CULTURAS)) {
  const pasta = join(CULTURAS, cultura, "vivas");
  let nomes: string[] = [];
  try {
    nomes = readdirSync(pasta).filter((n) => n.endsWith(".json"));
  } catch {
    continue; // cultura sem aulas vivas
  }
  for (const nome of nomes) {
    const aula = JSON.parse(readFileSync(join(pasta, nome), "utf8")) as AulaViva;
    const videos: Video[] = aula.blocos.flatMap((b) => (b.tipo === "video" ? [b] : []));
    if (aula.aprofundar) videos.push(aula.aprofundar);
    // Um de cada vez: o YouTube recusa muitos pedidos juntos.
    for (const v of videos) await conferir(v, `${cultura}/${nome}`);
  }
}
console.log(erros ? `\n${erros} problema(s) nos vídeos.` : "Vídeos: tudo certo.");
process.exitCode = erros ? 1 : 0;
