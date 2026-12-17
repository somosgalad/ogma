// Confere as aulas vivas contra o cérebro: citação que não existe, peça/termo inexistente, campo faltando, vídeo.
// Uso (da pasta do projeto): node prototipos/identidade/conferir.mjs [id-da-aula]   · --videos confere os vídeos no YouTube
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const PASTA = import.meta.dirname;
execFileSync('node', [path.join(PASTA, 'gerar-dados.mjs')], { stdio: 'ignore' }); // dados sempre frescos do cérebro
const ler = (a) => JSON.parse(fs.readFileSync(path.join(PASTA, a), 'utf8'));
const FONTES = ler('dados/fontes.json'), IMAGENS = ler('dados/imagens.json'), GLOSS = ler('dados/glossario.json');
// uma cultura por arquivo em cursos/ (celtas.json, egipcios.json...): confere as aulas de todas
const CURSOS = fs.readdirSync(path.join(PASTA, 'cursos')).filter((n) => n.endsWith('.json')).map((n) => ler(`cursos/${n}`));
const so = process.argv.slice(2).find((a) => !a.startsWith('--'));
const comVideos = process.argv.includes('--videos');

const OBRIGA = {
  abertura: ['peca', 'frase'], baralho: ['cartas'], abas: ['abas'], numero: ['valor', 'texto'], repare: ['texto'],
  curiosidade: ['texto'], video: ['id', 'titulo', 'canal', 'inscritos', 'duracao'], quiz: ['perguntas'], galeria: ['pecas'],
  tempo: ['marcos'], termos: ['termos'], cena: ['titulo'], vira: ['antes', 'agora'], texto: ['paragrafos'],
};
let total = 0;
const ids = CURSOS.flatMap((C) => C.modulos).flatMap((m) => m.aulas.map((a) => a.id)).filter((id) => !so || id === so);
for (const id of ids) {
  const erros = [];
  const arq = path.join(PASTA, 'aulas', `${id}.json`);
  if (!fs.existsSync(arq)) { console.log(`· ${id}: ainda não existe`); continue; }
  let A;
  try { A = JSON.parse(fs.readFileSync(arq, 'utf8')); } catch (e) { console.log(`✗ ${id}: JSON inválido: ${e.message}`); total++; continue; }
  const citou = (fonte, lugar, onde) => {
    if (!FONTES[fonte]) erros.push(`${onde}: fonte "${fonte}" não existe`);
    else if (!FONTES[fonte].trechos[lugar]) erros.push(`${onde}: "${fonte}" não tem o trecho "${lugar}" (tem: ${Object.keys(FONTES[fonte].trechos).join(' | ')})`);
  };
  const varre = (v, onde) => {
    if (typeof v === 'string') for (const m of v.matchAll(/\[\[fonte:([a-z0-9-]+),\s*([^\]]+?)\]\]/g)) citou(m[1], m[2].trim(), onde);
    else if (Array.isArray(v)) v.forEach((x, i) => varre(x, `${onde}[${i}]`));
    else if (v && typeof v === 'object') {
      if (v.cita) citou(v.cita.fonte, v.cita.lugar, `${onde}.cita`);
      for (const [k, x] of Object.entries(v)) if (k !== 'cita') varre(x, `${onde}.${k}`);
    }
  };
  const peca = (p, onde) => { if (p && !IMAGENS[p]) erros.push(`${onde}: peça "${p}" não existe em cerebro/imagens`); };
  if (A.id !== id) erros.push(`id "${A.id}" diferente do arquivo`);
  for (const c of ['titulo', 'resumo', 'minutos', 'blocos']) if (A[c] == null) erros.push(`falta "${c}"`);
  peca(A.peca_capa, 'peca_capa');
  if (A.blocos?.[0]?.tipo !== 'abertura') erros.push('o 1º bloco deve ser "abertura"');
  let ultimo = null, nCitas = 0, videos = [];
  (A.blocos || []).forEach((b, i) => {
    const onde = `bloco ${i + 1} (${b.tipo})`;
    if (!OBRIGA[b.tipo]) return erros.push(`${onde}: tipo desconhecido`);
    for (const c of OBRIGA[b.tipo]) if (b[c] == null) erros.push(`${onde}: falta "${c}"`);
    if (b.tipo === ultimo && b.tipo !== 'repare') erros.push(`${onde}: mesmo tipo do bloco anterior`);
    ultimo = b.tipo;
    peca(b.peca, onde);
    (b.cartas || []).forEach((c, k) => { peca(c.peca, `${onde} carta ${k + 1}`); if (!c.cita && !/\[\[fonte:/.test(c.diz)) erros.push(`${onde} carta ${k + 1}: sem citação`); });
    (b.pecas || []).forEach((p) => peca(p, onde));
    (b.termos || []).forEach((t) => { if (!GLOSS[t]) erros.push(`${onde}: termo "${t}" não existe no glossário`); });
    (b.perguntas || []).forEach((q, k) => { if (!q.opcoes?.includes(q.certa)) erros.push(`${onde} pergunta ${k + 1}: "certa" não está nas opções`); });
    if (b.tipo === 'video') videos.push(b);
    if (b.tipo === 'texto' && b.paragrafos.length > 2) erros.push(`${onde}: mais de 2 parágrafos (texto corrido)`);
  });
  if (A.aprofundar) videos.push(A.aprofundar);
  varre(A, 'aula');
  nCitas = JSON.stringify(A).match(/\[\[fonte:|"cita":/g)?.length ?? 0;
  if (comVideos) for (const v of videos) {
    try {
      const o = JSON.parse(execFileSync('curl', ['-s', `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${v.id}&format=json`]).toString());
      if (o.author_name !== v.canal) erros.push(`vídeo ${v.id}: canal real é "${o.author_name}", não "${v.canal}"`);
      const pag = execFileSync('curl', ['-sL', '-A', 'Mozilla/5.0', '-H', 'Accept-Language: pt-BR', `https://www.youtube.com/watch?v=${v.id}`], { maxBuffer: 50e6 }).toString();
      if (pag.includes('"playableInEmbed":false')) erros.push(`vídeo ${v.id}: não deixa incorporar`);
    } catch { erros.push(`vídeo ${v.id}: não existe ou não abriu`); }
  }
  total += erros.length;
  console.log(`${erros.length ? '✗' : '✓'} ${id}: ${A.blocos?.length ?? 0} blocos, ${nCitas} citações${erros.length ? `, ${erros.length} erro(s)` : ''}`);
  erros.forEach((e) => console.log(`    - ${e}`));
}
console.log(total ? `\n${total} erro(s).` : '\nTudo certo.');
process.exitCode = total ? 1 : 0;
