// Motor das aulas vivas do Ogma.
// Cada aula é um arquivo de dados (aulas/<id>.json) com uma lista de blocos; este arquivo desenha cada tipo de bloco.
// O texto das citações vem do cérebro (dados/fontes.json, gerado por gerar-dados.mjs): nada digitado à mão.
// Formato dos blocos: ver FORMATO.md.
import { ogam, escreverOgam, decifrar } from './ogam.js';

const $ = (s, r = document) => r.querySelector(s);
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const idAula = params.get('a') || '02-druidas';
// a cultura vem do endereço (?c=egipcios); só letras minúsculas, para não virar caminho de arquivo
const cultura = /^[a-z]+$/.test(params.get('c') || '') ? params.get('c') : 'celtas';
const comC = (u) => `${u}${u.includes('?') ? '&' : '?'}c=${cultura}`;
const busca = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); });
// tenta de novo uma vez: o servidor simples da prévia às vezes derruba um pedido quando chegam muitos juntos
const carrega = (u) => busca(u).catch(() => new Promise((ok) => setTimeout(ok, 300)).then(() => busca(u)));
const [CURSO, AULA, FONTES, IMAGENS, GLOSSARIO] = await Promise.all([
  carrega(`cursos/${cultura}.json`), carrega(`aulas/${idAula}.json`), carrega('dados/fontes.json'), carrega('dados/imagens.json'), carrega('dados/glossario.json'),
]);

// ═══ texto com citações: "[[fonte:id, lugar]]" vira botão; "**x**" vira negrito ═══
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const autorCurto = (fonte) => (FONTES[fonte]?.autor ?? fonte).replace(/^Caio Júlio /, '').replace(/^Públio Cornélio /, '').split(',')[0];
function cita(fonte, lugar, rotulo) {
  return `<button class="cita" data-fonte="${esc(fonte)}" data-lugar="${esc(lugar)}"><i></i>${esc(rotulo || `${autorCurto(fonte)} ${lugar.replace(/\s*\(.*\)$/, '')}`)}</button>`;
}
const txt = (t) => esc(t)
  .replace(/\[\[fonte:([a-z0-9-]+),\s*([^\]]+?)\]\]/g, (_, f, l) => cita(f, l.trim().replace(/&quot;/g, '"')))
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const peca = (id) => IMAGENS[id];

// ═══ onde a aula está no curso ═══
const todas = CURSO.modulos.flatMap((m) => m.aulas.map((a) => ({ ...a, modulo: m })));
const pos = todas.findIndex((a) => a.id === idAula);
const aqui = todas[pos];
const proxima = todas[pos + 1];
document.title = `${AULA.titulo} · Ogma`;
$('#barra-rotulo').textContent = `${CURSO.cultura} · Módulo ${aqui.modulo.n} · Aula ${String(pos + 1).padStart(2, '0')}`;
document.querySelectorAll('a[href="plataforma.html"]').forEach((l) => { l.href = comC('plataforma.html'); }); // a barra volta para a cultura certa

// ═══ cabeça de bloco (rótulo numerado, título que decifra, texto de entrada) ═══
let nBloco = 0;
function cabeca(b) {
  const r = b.rotulo ? `<span class="t-rotulo">${String(++nBloco).padStart(2, '0')} · ${esc(b.rotulo)}</span>` : '';
  const h = b.titulo ? `<h2 class="t-titulo decifra" data-texto="${esc(b.titulo)}">${esc(b.titulo)}</h2>` : '';
  const l = b.lead ? `<p class="lead">${txt(b.lead)}</p>` : '';
  return r + h + l;
}
const pe = (b) => (b.depois ? `<p class="depois">${txt(b.depois)}</p>` : '');
let seq = 0;
const novoId = () => `b${++seq}`;
const capaVideo = (v, rotulo) => `<button class="video__capa" aria-label="${esc(rotulo)}"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy">
  <span class="video__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="mira__canto" aria-hidden="true"></span></button>`;

// ═══ os tipos de bloco ═══
const BLOCOS = {
  abertura(b) {
    const p = peca(b.peca);
    return `<section class="abre"><div class="abre__grade" aria-hidden="true"></div>
      <div class="abre__texto">
        <span class="t-rotulo">Módulo ${aqui.modulo.n} · ${esc(aqui.modulo.titulo)} · ${AULA.minutos} min</span>
        <h1 class="t-gigante decifra" data-texto="${esc(AULA.titulo)}">${esc(AULA.titulo)}</h1>
        <p class="abre__frase">${txt(b.frase)}</p>
        ${b.fatos ? `<div class="abre__fatos">${b.fatos.map((f) => `<div><b class="t-titulo">${esc(f.n)}</b><span class="t-dado">${esc(f.rotulo)}</span></div>`).join('')}</div>` : ''}
      </div>
      ${p ? `<figure class="abre__peca"><div class="mira lamina viva"><img src="${p.url}" alt="${esc(p.titulo)}">
        <span class="mira__canto" aria-hidden="true"></span><span class="lamina__varre"></span>
        ${p.datacao ? `<span class="mira__dado t-dado" style="top:14px;right:16px">${esc(p.datacao.slice(0, 52))}</span>` : ''}
        ${p.material ? `<span class="mira__dado t-dado" style="bottom:14px;left:16px">${esc(p.material.slice(0, 52))}</span>` : ''}</div>
        <figcaption class="t-dado">${txt(b.legenda || p.titulo)}</figcaption></figure>` : ''}
      <a href="#inicio" class="abre__descer t-rotulo">Começar <span aria-hidden="true">↓</span></a></section><div class="corpo" id="inicio">`;
  },
  texto: (b) => `<section class="bloco">${cabeca(b)}${(b.paragrafos || []).map((p) => `<p class="paragrafo">${txt(p)}</p>`).join('')}${pe(b)}</section>`,
  baralho: (b) => `<section class="bloco">${cabeca(b)}<div class="baralho ${b.modo === 'cena' ? 'baralho--cena' : ''}" id="${novoId()}" data-baralho></div>${pe(b)}</section>`,
  abas(b) {
    const id = novoId();
    return `<section class="bloco">${cabeca(b)}
      <div class="classes" role="tablist" style="grid-template-columns:repeat(${b.abas.length},1fr)">${b.abas.map((a, i) => `<button role="tab" aria-selected="${i === (b.inicial ?? 0)}" data-abas="${id}" data-i="${i}"><span class="t-ogam">${ogam(a.nome)}</span><b>${esc(a.nome)}</b></button>`).join('')}</div>
      <div class="classe-painel" id="${id}" role="tabpanel"></div>${pe(b)}</section>`;
  },
  numero: (b) => `<section class="numero" data-numero="${novoId()}" data-valor="${Number(b.valor)}">
      <div class="numero__fio" aria-hidden="true"><span>${'<i></i>'.repeat(Math.min(Number(b.valor), 40))}</span></div>
      <b class="t-gigante">${esc(b.antes || '')}<span class="contador">0</span>${b.unidade ? ` ${esc(b.unidade)}` : ''}</b><p>${txt(b.texto)}</p></section>`,
  repare: (b) => `<aside class="repare"><span class="repare__marca t-ogam" aria-hidden="true">ᚏ</span><div><span class="t-rotulo">Repare</span><p>${txt(b.texto)}</p></div></aside>`,
  curiosidade(b) {
    const p = b.peca && peca(b.peca);
    return `<aside class="curiosidade ${p ? 'curiosidade--foto' : ''}">
      ${p ? `<div class="lamina"><img src="${p.url}" alt="${esc(p.titulo)}" loading="lazy"><span class="lamina__varre"></span></div>` : ''}
      <div><span class="t-rotulo curiosidade__rotulo">Você sabia?</span><p class="curiosidade__texto">${txt(b.texto)}</p>${p ? `<span class="t-dado">${esc(p.titulo)}</span>` : ''}</div></aside>`;
  },
  video: (b) => `<section class="bloco">${cabeca(b)}
      <div class="video" data-video="${esc(b.id)}">${capaVideo(b, `Tocar o vídeo ${b.titulo}, do canal ${b.canal}`)}
        <div class="video__info"><b>${esc(b.titulo)}</b>
          <span class="t-dado">${esc(b.canal)} · ${esc(b.inscritos)} de inscritos · ${esc(b.duracao)} · ${esc(b.idioma || 'em inglês, com legenda')}</span>
          ${b.nota ? `<p>${txt(b.nota)}</p>` : ''}</div>
      </div><p class="aviso t-dado">O vídeo só carrega do YouTube quando você toca nele. Os direitos são do canal; o Ogma só mostra.</p></section>`,
  quiz: (b) => `<section class="bloco">${cabeca(b)}<div class="quiz" id="${novoId()}" data-quiz></div></section>`,
  galeria(b) {
    const ps = b.pecas.filter(peca);
    return `<section class="bloco">${cabeca(b)}
      <div class="galeria">
        <div class="galeria__palco mira"><span class="mira__canto" aria-hidden="true"></span><img alt=""><div class="galeria__ficha"></div></div>
        <div class="galeria__tira">${ps.map((p) => `<button class="lamina" data-peca="${esc(p)}" aria-label="${esc(peca(p).titulo)}"><img src="${peca(p).url}" alt="" loading="lazy"></button>`).join('')}</div>
      </div>${pe(b)}</section>`;
  },
  tempo: (b) => `<section class="bloco">${cabeca(b)}
      <div class="tempo"><div class="tempo__fio">${b.marcos.map((m, i) => `<button class="tempo__marco" data-i="${i}" aria-pressed="${i === 0}"><i></i><span class="t-dado">${esc(m.quando)}</span></button>`).join('')}</div>
        <div class="tempo__painel" aria-live="polite"></div></div>${pe(b)}</section>`,
  termos: (b) => `<section class="bloco">${cabeca(b)}<div class="termos">${b.termos.filter((t) => GLOSSARIO[t]).map((t) => `
      <div class="termo" role="button" tabindex="0" aria-pressed="false"><span class="termo__frente"><span class="t-ogam">${ogam(GLOSSARIO[t].termo)}</span><b class="t-titulo">${esc(GLOSSARIO[t].termo)}</b><span class="t-dado">toque para ver</span></span>
      <span class="termo__verso">${txt(GLOSSARIO[t].definicao)}</span></div>`).join('')}</div>${pe(b)}</section>`,
  cena(b) {
    return `<section class="mona"><div class="mona__luz" aria-hidden="true"></div><div class="mona__texto">
      ${b.rotulo ? `<span class="t-rotulo">${String(++nBloco).padStart(2, '0')} · ${esc(b.rotulo)}</span>` : ''}
      <h2 class="t-gigante decifra" data-texto="${esc(b.titulo)}">${esc(b.titulo)}</h2>
      ${b.citacao ? `<blockquote>“${esc(b.citacao)}”</blockquote>` : ''}
      ${(b.paragrafos || []).map((p) => `<p>${txt(p)}</p>`).join('')}
      ${b.nota ? `<p class="mona__nota">${esc(b.nota)}</p>` : ''}</div></section>`;
  },
  vira: (b) => `<section class="bloco">${cabeca(b)}<div class="vira">
      <div class="vira__lado vira__lado--antes"><span class="t-rotulo">${esc(b.antes.rotulo)}</span><p>${txt(b.antes.texto)}</p></div>
      <div class="vira__lado vira__lado--hoje"><span class="t-rotulo">${esc(b.agora.rotulo)}</span><p>${txt(b.agora.texto)}</p></div>
      <button class="vira__botao botao botao--fio" aria-pressed="false" data-rotulos="${esc(b.botao || 'Ver o outro lado')}|${esc(b.voltar || 'Voltar')}">${esc(b.botao || 'Ver o outro lado')} <span class="seta">⇄</span></button>
    </div></section>`,
};

// ═══ monta a página ═══
const blocos = AULA.blocos.filter((b) => { if (!BLOCOS[b.tipo]) console.error('bloco desconhecido:', b.tipo); return BLOCOS[b.tipo]; });
let html = blocos.map((b) => BLOCOS[b.tipo](b)).join('');
const ap = AULA.aprofundar;
html += `<section class="fim"><span class="t-rotulo">Aula concluída</span>
  <div class="fim__fio" aria-hidden="true">${todas.map((_, i) => `<i class="${i === pos ? 'agora' : i < pos ? 'lida' : ''}"></i>`).join('')}</div>
  ${proxima ? `<a class="fim__proxima" href="${comC(`aula.html?a=${proxima.id}`)}"><span class="t-dado">Próxima · Módulo ${proxima.modulo.n} · ${esc(proxima.modulo.titulo)}</span><b class="t-titulo">${esc(proxima.titulo)}</b><span class="botao botao--destaque">Continuar <span class="seta">→</span></span></a>`
    : `<a class="fim__proxima" href="${comC('plataforma.html')}"><span class="t-dado">Você chegou ao fim de ${esc(CURSO.cultura)}</span><b class="t-titulo">Voltar ao início</b><span class="botao botao--destaque">Início <span class="seta">→</span></span></a>`}
  ${ap ? `<details class="fim__aprofundar"><summary>Para aprofundar: ${esc(ap.titulo)} (${esc(ap.duracao)})</summary>
    <div class="video video--pequeno" data-video="${esc(ap.id)}">${capaVideo(ap, `Tocar ${ap.titulo}`)}
    <div class="video__info"><b>${esc(ap.titulo)}</b><span class="t-dado">${esc(ap.canal)} · ${esc(ap.inscritos)} de inscritos · ${esc(ap.duracao)} · ${esc(ap.idioma || 'em inglês')}</span></div></div></details>` : ''}
  <details class="fim__aprofundar" id="corrido"><summary>Ler a aula em texto corrido, com todas as citações</summary><div class="texto-corrido"></div></details>
</section></div>`;
$('#aula').innerHTML = html;
escreverOgam();
const dosTipo = (t) => blocos.filter((b) => b.tipo === t);

// ═══ baralho: uma carta por vez (setas, teclado, arrastar); progresso em riscos de ogam ═══
const MIN = -800, MAX = 1200;
const pct = (a) => ((a - MIN) / (MAX - MIN)) * 100;
const regua = (c) => (c.de == null ? '' : `<div class="regua" aria-label="Quando: ${esc(c.ano)}">
  <span class="regua__zero" style="left:${pct(0)}%"></span><span class="regua__faixa" style="left:${pct(c.de)}%;width:${Math.max(pct(c.ate ?? c.de) - pct(c.de), 0)}%"></span>
  <span class="regua__marco" style="left:${pct(-500)}%">500 a.C.</span><span class="regua__marco" style="left:${pct(0)}%">0</span><span class="regua__marco" style="left:${pct(500)}%">500</span><span class="regua__marco" style="left:${pct(1000)}%">1000 d.C.</span></div>`);
function carta(c, i, modo) {
  const p = c.peca && peca(c.peca);
  const foto = p ? `<img class="carta__foto" src="${p.url}" alt="" loading="lazy">` : '';
  const lado = modo === 'cena'
    ? `<div class="carta__lado">${foto}<span class="carta__passo">${c.final ? '!' : i + 1}</span>${c.cita ? `<span class="t-dado">${esc(autorCurto(c.cita.fonte))} · ${esc(c.cita.lugar)}</span>` : ''}</div>`
    : `<div class="carta__lado">${foto}<span class="t-ogam">${ogam(c.nome)}</span><div>${c.ano ? `<span class="t-dado">${esc(c.ano)}</span>` : ''}<div class="carta__nome">${esc(c.nome)}</div></div></div>`;
  return `${lado}<div class="carta__corpo">${modo === 'cena' ? `<div class="carta__nome">${esc(c.nome)}</div>` : ''}
    <p class="carta__diz">${txt(c.diz)}</p>${c.quem ? `<p class="carta__quem">${txt(c.quem)}</p>` : ''}${regua(c)}
    <div class="carta__pe"><span class="t-dado">${c.cita ? esc(`${(FONTES[c.cita.fonte]?.titulo ?? '').replace(/\s*\(.*$/, '').replace(/,\s*livro.*$/i, '')} · ${c.cita.lugar}`) : ''}</span>${c.cita ? cita(c.cita.fonte, c.cita.lugar, 'Ler o trecho') : ''}</div></div>`;
}
document.querySelectorAll('[data-baralho]').forEach((raiz, k) => {
  const { cartas, modo } = dosTipo('baralho')[k];
  raiz.innerHTML = `<div class="baralho__mesa">${cartas.map((c, i) => `<article class="carta" ${c.final ? 'data-final' : ''}>${carta(c, i, modo)}</article>`).join('')}</div>
    <div class="baralho__repare" aria-live="polite"></div>
    <div class="baralho__controles"><button class="baralho__seta" data-dir="-1" aria-label="Carta anterior">←</button><button class="baralho__seta" data-dir="1" aria-label="Próxima carta">→</button>
      <div class="baralho__fio">${cartas.map((_, i) => `<button aria-label="Carta ${i + 1}"></button>`).join('')}</div><span class="baralho__legenda t-dado"></span></div>`;
  const els = [...raiz.querySelectorAll('.carta')];
  const marcas = [...raiz.querySelectorAll('.baralho__fio button')];
  let atual = 0;
  const ir = (n) => {
    atual = Math.max(0, Math.min(cartas.length - 1, n));
    els.forEach((c, i) => { const d = i - atual; c.dataset.pos = d < 0 ? 'saiu' : d > 2 ? 'fora' : d; c.inert = d !== 0; c.setAttribute('aria-hidden', d !== 0); });
    marcas.forEach((m, i) => { m.setAttribute('aria-current', i === atual); m.classList.toggle('vista', i < atual); });
    raiz.querySelector('[data-dir="-1"]').disabled = atual === 0;
    raiz.querySelector('[data-dir="1"]').disabled = atual === cartas.length - 1;
    raiz.querySelector('.baralho__legenda').textContent = `${String(atual + 1).padStart(2, '0')} de ${String(cartas.length).padStart(2, '0')}`;
    const c = cartas[atual];
    raiz.querySelector('.baralho__repare').innerHTML = c.repare ? `<b>${modo === 'cena' && !c.final ? 'Cena' : 'Repare'}</b><span>${txt(c.repare)}</span>` : '';
    raiz.querySelector('.baralho__repare').hidden = !c.repare;
  };
  raiz.addEventListener('click', (e) => {
    const s = e.target.closest('.baralho__seta'); if (s) ir(atual + Number(s.dataset.dir));
    const m = e.target.closest('.baralho__fio button'); if (m) ir(marcas.indexOf(m));
  });
  raiz.tabIndex = 0;
  raiz.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') ir(atual + 1); if (e.key === 'ArrowLeft') ir(atual - 1); });
  let x0 = null;
  raiz.addEventListener('pointerdown', (e) => { if (e.target.closest('.carta') && !e.target.closest('button')) x0 = e.clientX; });
  raiz.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) ir(atual + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  ir(0);
});

// ═══ abas ═══
document.querySelectorAll('.classe-painel').forEach((painel, k) => {
  const b = dosTipo('abas')[k];
  const botoes = document.querySelectorAll(`[data-abas="${painel.id}"]`);
  const mostrar = (i) => {
    botoes.forEach((x) => x.setAttribute('aria-selected', Number(x.dataset.i) === i));
    const a = b.abas[i];
    painel.innerHTML = `<p>${txt(a.texto)}</p>${a.extra ? `<p class="classe-painel__extra">${txt(a.extra)}</p>` : '<span></span>'}`;
  };
  botoes.forEach((x) => x.addEventListener('click', () => mostrar(Number(x.dataset.i))));
  mostrar(b.inicial ?? 0);
});

// ═══ quiz ═══
document.querySelectorAll('[data-quiz]').forEach((raiz, k) => {
  const QUIZ = dosTipo('quiz')[k].perguntas;
  let q = 0, acertos = 0;
  const pergunta = () => {
    const p = QUIZ[q];
    raiz.innerHTML = `<p class="quiz__frase ${p.aspas === false ? 'sem-aspas' : ''}">${esc(p.frase)}</p><div class="quiz__opcoes">${p.opcoes.map((o) => `<button>${esc(o)}</button>`).join('')}</div>
      <p class="quiz__resposta" aria-live="polite"></p><div class="quiz__pe"><span class="t-dado">${q + 1} de ${QUIZ.length}</span><button class="botao botao--fio quiz__seguir" hidden>${q < QUIZ.length - 1 ? 'Próxima' : 'Ver resultado'} <span class="seta">→</span></button></div>`;
  };
  raiz.addEventListener('click', (e) => {
    const p = QUIZ[q];
    if (e.target.closest('.quiz__seguir')) {
      if (++q < QUIZ.length) return pergunta();
      raiz.innerHTML = `<p class="quiz__frase sem-aspas">${acertos} de ${QUIZ.length}</p><p class="quiz__resposta">${acertos === QUIZ.length ? 'Leitura atenta.' : 'Vale rever os blocos acima e tentar de novo.'}</p><div><button class="botao botao--fio quiz__denovo">Jogar de novo</button></div>`;
      return;
    }
    if (e.target.closest('.quiz__denovo')) { q = 0; acertos = 0; return pergunta(); }
    const bt = e.target.closest('.quiz__opcoes button'); if (!bt) return;
    const certo = bt.textContent === p.certa; if (certo) acertos++;
    raiz.querySelectorAll('.quiz__opcoes button').forEach((x) => { x.disabled = true; if (x.textContent === p.certa) x.classList.add('certa'); else if (x === bt) x.classList.add('errada'); });
    raiz.querySelector('.quiz__resposta').innerHTML = (certo ? 'Isso. ' : `É ${esc(p.certa)}. `) + txt(p.porque);
    raiz.querySelector('.quiz__seguir').hidden = false;
  });
  pergunta();
});

// ═══ galeria: escolhe a peça na tira, ela abre grande com a ficha ═══
document.querySelectorAll('.galeria').forEach((g) => {
  const mostrar = (id) => {
    const p = peca(id);
    const img = g.querySelector('.galeria__palco img');
    img.src = p.url; img.alt = p.titulo;
    g.querySelector('.galeria__ficha').innerHTML = `<b>${esc(p.titulo)}</b>${[p.datacao, p.material, p.acervo].filter(Boolean).map((x) => `<span class="t-dado">${esc(x)}</span>`).join('')}${p.reconstrucao ? '<span class="t-dado" style="color:var(--bronze)">reconstrução moderna</span>' : ''}`;
    g.querySelectorAll('.galeria__tira .lamina').forEach((b) => { b.classList.toggle('ativa', b.dataset.peca === id); b.setAttribute('aria-pressed', b.dataset.peca === id); });
  };
  g.addEventListener('click', (e) => { const b = e.target.closest('[data-peca]'); if (b) mostrar(b.dataset.peca); });
  mostrar(g.querySelector('[data-peca]').dataset.peca);
});

// ═══ linha do tempo ═══
document.querySelectorAll('.tempo').forEach((t, k) => {
  const marcos = dosTipo('tempo')[k].marcos;
  const mostrar = (i) => {
    t.querySelectorAll('.tempo__marco').forEach((m) => m.setAttribute('aria-pressed', Number(m.dataset.i) === i));
    const m = marcos[i];
    t.querySelector('.tempo__painel').innerHTML = `<span class="t-dado">${esc(m.quando)}</span><b class="t-titulo">${esc(m.titulo)}</b><p>${txt(m.texto)}</p>`;
  };
  t.addEventListener('click', (e) => { const m = e.target.closest('.tempo__marco'); if (m) mostrar(Number(m.dataset.i)); });
  mostrar(0);
});

// ═══ termos que viram ═══
const virarTermo = (t) => t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true');
document.addEventListener('click', (e) => { const t = e.target.closest('.termo'); if (t && !e.target.closest('.cita')) virarTermo(t); });
document.addEventListener('keydown', (e) => { const t = e.target.closest?.('.termo'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); virarTermo(t); } });

// ═══ ontem × hoje ═══
document.querySelectorAll('.vira__botao').forEach((bt) => bt.addEventListener('click', () => {
  const v = bt.closest('.vira').classList.toggle('virado');
  const [ir, voltar] = bt.dataset.rotulos.split('|');
  bt.setAttribute('aria-pressed', v); bt.firstChild.textContent = `${v ? voltar : ir} `;
}));

// ═══ vídeo: só chama o YouTube no toque (sem cookie antes disso, e mais leve) ═══
document.addEventListener('click', (e) => {
  const capa = e.target.closest('.video__capa'); if (!capa) return;
  const id = capa.closest('[data-video]').dataset.video;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&cc_load_policy=1&cc_lang_pref=pt&hl=pt-BR`;
  f.title = capa.getAttribute('aria-label').replace(/^Tocar (o vídeo )?/, '');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  capa.replaceWith(f);
});

// ═══ texto corrido da aula (o do cérebro), para quem prefere ler direto ═══
const corrido = $('#corrido');
const md = AULA.aula_cerebro ? (await carrega('dados/aulas-cerebro.json'))[AULA.aula_cerebro]?.corpo : null;
if (md) corrido.querySelector('.texto-corrido').innerHTML = md.split(/\n\s*\n/).map((p) => (p.startsWith('## ') ? `<h3>${esc(p.slice(3))}</h3>` : `<p>${txt(p)}</p>`)).join('');
else corrido.remove();

// ═══ gaveta da fonte: texto real do fichamento ═══
const CERTEZA = { atestado: [3, 'atestado: está nas fontes antigas ou na arqueologia'], hipotese: [2, 'hipótese: interpretação de estudioso, ainda discutida'], tradicao: [1, 'tradição: lenda ou tradição escrita séculos depois'] };
const gaveta = $('#gaveta');
let origem = null;
document.addEventListener('click', (e) => {
  const c = e.target.closest('.cita');
  if (c) {
    const f = FONTES[c.dataset.fonte];
    const t = f?.trechos[c.dataset.lugar];
    origem = c;
    const [n, nome] = CERTEZA[t?.certeza] ?? [0, 'sem nível de certeza'];
    const principal = t?.traducao ?? t?.citacoes?.[0]?.texto;
    $('#gaveta-conteudo').innerHTML = `<span class="t-rotulo">Fonte</span><h3 id="gaveta-titulo">${esc(f?.autor ?? c.dataset.fonte)}</h3>
      <span class="t-dado">${esc(f?.titulo ?? '')} · ${esc(c.dataset.lugar)}${f?.ano ? ` · ${esc(f.ano)}` : ''}</span>
      <p class="traducao">${principal ? `“${esc(principal)}”` : 'Trecho não encontrado no fichamento.'}</p>
      ${t?.sustenta ? `<p class="gaveta__sustenta"><b>O que o trecho sustenta:</b> ${esc(t.sustenta)}</p>` : ''}
      <span class="certeza t-dado" data-n="${n}"><span class="certeza__riscos"><i></i><i></i><i></i></span>${nome}</span>
      ${t?.traducao ? (t.citacoes || []).map((q) => `<details><summary>Ver ${esc(q.rotulo ? q.rotulo.split(' (')[0].toLowerCase() : 'o original')}</summary><p>${esc(q.texto)}</p>${q.rotulo ? `<p class="t-dado">${esc(q.rotulo)}</p>` : ''}</details>`).join('') + '<p class="t-dado" style="margin-top:18px">Tradução feita com IA a partir do original.</p>' : ''}`;
    gaveta.classList.add('aberta'); gaveta.setAttribute('aria-hidden', 'false');
    $('.gaveta__fechar').focus();
    return;
  }
  if (e.target.closest('.gaveta__fechar') || (gaveta.classList.contains('aberta') && !e.target.closest('.gaveta'))) fecharGaveta();
});
function fecharGaveta() { gaveta.classList.remove('aberta'); gaveta.setAttribute('aria-hidden', 'true'); origem?.focus(); }
addEventListener('keydown', (e) => { if (e.key === 'Escape' && gaveta.classList.contains('aberta')) fecharGaveta(); });

// ═══ aparece ao entrar na tela; contadores ═══
function contar(el) {
  if (el.dataset.contou) return; el.dataset.contou = '1';
  const alvo = Number(el.dataset.valor);
  const tracos = [...el.querySelectorAll('.numero__fio i')];
  let n = 0;
  const passo = () => {
    el.querySelector('.contador').textContent = n.toLocaleString('pt-BR');
    tracos.slice(0, Math.round((n / alvo) * tracos.length)).forEach((t) => t.classList.add('on'));
    if (n < alvo) { n = Math.min(alvo, n + Math.max(1, Math.round(alvo / 24))); setTimeout(passo, reduzir ? 0 : 55); }
  };
  passo();
}
const olho = new IntersectionObserver((itens) => {
  for (const it of itens) {
    if (!it.isIntersecting) continue;
    const el = it.target;
    if (el.classList.contains('decifra')) decifrar(el);
    if (el.dataset.numero) contar(el);
    el.classList.add('visto');
    olho.unobserve(el);
  }
}, { threshold: .3 });
document.querySelectorAll('.decifra').forEach((el) => olho.observe(el));
document.querySelectorAll('.lead, .paragrafo, .baralho, .classes, .repare, .curiosidade, .video, .quiz, .galeria, .tempo, .termos, .vira, .numero, .fim__proxima').forEach((el) => { el.classList.add('surge'); olho.observe(el); });

// progresso da leitura na barra
const barra = $('#progresso');
addEventListener('scroll', () => {
  const alt = document.documentElement.scrollHeight - innerHeight;
  barra.style.transform = `scaleX(${Math.min(scrollY / Math.max(alt, 1), 1)})`;
}, { passive: true });

// ?tudo=1: mostra todos os blocos de uma vez (conferência por print; o Edge sem janela não rola)
if (params.get('tudo')) {
  document.documentElement.classList.add('conferencia');
  document.querySelectorAll('.surge').forEach((el) => { el.classList.add('visto'); if (el.dataset.numero) contar(el); });
  document.querySelectorAll('.decifra').forEach((el) => { el.textContent = el.dataset.texto; });
}
document.documentElement.dataset.pronta = '1'; // sinal para os testes
