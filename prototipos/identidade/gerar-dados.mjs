// Lê o cérebro do Ogma e gera os dados que as aulas vivas usam (dados/*.json).
// Assim a gaveta da fonte mostra o texto REAL do fichamento, nunca algo digitado à mão.
// Rodar de dentro da pasta do projeto:  node prototipos/identidade/gerar-dados.mjs
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const RAIZ = path.resolve(import.meta.dirname, '..', '..');
const CEREBRO = path.join(RAIZ, 'cerebro');
const SAIDA = path.join(import.meta.dirname, 'dados');
fs.mkdirSync(SAIDA, { recursive: true });
const lerYaml = (arq) => parse(fs.readFileSync(arq, 'utf8'));
const yamls = (pasta) => fs.readdirSync(pasta).filter((n) => n.endsWith('.yaml')).map((n) => lerYaml(path.join(pasta, n)));

// mesmo critério do site (src/lib/cerebro.ts → autorCurto)
function autorCurto(f) {
  if (f.citar_como) return f.citar_como;
  const primeiro = f.autores?.[0] ?? '';
  const apelido = primeiro.match(/\(([^)]*)\)/)?.[1];
  const nome = apelido && !/tradut|editor|ensaio/i.test(apelido) ? apelido : primeiro.replace(/\s*\([^)]*\)/g, '').trim();
  return f.autores?.length > 1 ? `${nome} e outros` : nome;
}

// trecho fichado: "## local" + citação (> ...) + Tradução + Sustenta + Certeza
function trechos(md) {
  const saida = {};
  for (const bloco of md.split(/^## /m).slice(1)) {
    const [cab, ...resto] = bloco.split('\n');
    const texto = resto.join('\n');
    const pega = (rotulo) => texto.match(new RegExp(`^- \\*\\*${rotulo}:\\*\\*\\s*(.+)$`, 'm'))?.[1].trim() ?? null;
    // a citação original: linhas que começam com ">", separadas por idioma quando há rótulo em negrito
    const citacoes = texto.split('\n').filter((l) => l.startsWith('>')).map((l) => l.replace(/^>\s?/, '')).join('\n')
      .split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean)
      .map((t) => { const m = t.match(/^\*\*([^*]+):\*\*\s*([\s\S]*)$/); return m ? { rotulo: m[1], texto: m[2].trim() } : { rotulo: null, texto: t }; });
    saida[cab.trim()] = { citacoes, traducao: pega('Tradução \\(IA\\)') ?? pega('Tradução'), sustenta: pega('Sustenta'), certeza: pega('Certeza') };
  }
  return saida;
}

// fontes + trechos
const fontes = {};
for (const f of yamls(path.join(CEREBRO, 'fontes'))) {
  if (!f?.id) continue;
  const arqFicha = path.join(CEREBRO, 'fichamentos', `${f.id}.md`);
  fontes[f.id] = {
    autor: autorCurto(f), titulo: f.titulo, ano: f.ano ?? null, categoria: f.categoria ?? null,
    direito: f.direito_autoral ?? null, link: f.link ?? null, resumo: f.resumo ?? null,
    trechos: fs.existsSync(arqFicha) ? trechos(fs.readFileSync(arqFicha, 'utf8')) : {},
  };
}
// peças (imagens)
const imagens = {};
for (const i of yamls(path.join(CEREBRO, 'imagens'))) {
  if (!i?.id) continue;
  imagens[i.id] = { titulo: i.titulo, datacao: i.datacao ?? null, acervo: i.acervo ?? null, material: i.material ?? null,
    url: i.imagem_url, link: i.link ?? null, licenca: i.licenca ?? null, reconstrucao: !!i.reconstrucao_moderna };
}
// glossário
const glossario = {};
for (const g of yamls(path.join(CEREBRO, 'glossario'))) if (g?.id) glossario[g.id] = { termo: g.termo, variantes: g.variantes ?? [], definicao: g.definicao };
// aulas originais (texto do cérebro, para o motor mostrar o "texto completo" e para conferir)
const aulas = {};
const pastaAulas = path.join(CEREBRO, 'culturas', 'celtas', 'aulas');
for (const n of fs.readdirSync(pastaAulas).filter((n) => /^\d\d-.+\.md$/.test(n))) {
  const md = fs.readFileSync(path.join(pastaAulas, n), 'utf8');
  const [, cab, corpo] = md.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  aulas[n.replace(/\.md$/, '')] = { ...parse(cab), corpo: corpo.trim() };
}

const grava = (nome, obj) => fs.writeFileSync(path.join(SAIDA, nome), JSON.stringify(obj));
grava('fontes.json', fontes); grava('imagens.json', imagens); grava('glossario.json', glossario); grava('aulas-cerebro.json', aulas);
const nTrechos = Object.values(fontes).reduce((s, f) => s + Object.keys(f.trechos).length, 0);
console.log(`fontes ${Object.keys(fontes).length} (trechos ${nTrechos}) · peças ${Object.keys(imagens).length} · glossário ${Object.keys(glossario).length} · aulas ${Object.keys(aulas).length}`);
