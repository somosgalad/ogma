// Cena da abertura: pó de partículas que vira pedra, torque, escudo, livro e o nome em ogam conforme a rolagem.
// Vem do protótipo v7-frio (aprovado em 08/12/2026). Arquivo .js de propósito: é código de cena, sem tipos.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import Lenis from "lenis";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const celular = matchMedia("(max-width: 760px)").matches;
const raiz = document.documentElement;
const secoes = [...document.querySelectorAll("main > section")];

/* ================= Interface (HTML) ================= */

// Abertura: um grupo de traços de ogam por trecho da página, desenhados sobre o fio
const tracos = document.getElementById("tracos");
secoes.forEach((_, i) => {
  const x = 60 + i * 88, n = (i % 5) + 1, cima = i % 2 === 0;
  for (let k = 0; k < n; k++) {
    const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l.setAttribute("class", "traco");
    l.setAttribute("x1", x + k * 9); l.setAttribute("x2", x + k * 9);
    l.setAttribute("y1", 45); l.setAttribute("y2", cima ? 18 : 72);
    l.style.animationDelay = `${0.7 + i * 0.12 + k * 0.03}s`;
    tracos.appendChild(l);
  }
});

// Trilho lateral: o mesmo fio, em pé, com um grupo de traços por trecho (1 a 5 riscos, como as letras do ogam)
const trilho = document.getElementById("trilho"), cursorTrilho = document.getElementById("cursor");
const marcas = secoes.map((s, i) => {
  const a = document.createElement("a");
  a.href = "#" + s.id;
  a.style.top = `${(i / (secoes.length - 1)) * 100}%`;
  const n = (i % 5) + 1;
  for (let k = 0; k < n; k++) {
    const t = document.createElement("i");
    // riscos alternam de lado do fio, como nas pedras
    t.style.cssText = `left:${i % 2 ? "50%" : "auto"};right:${i % 2 ? "auto" : "50%"};width:12px;margin-top:${(k - (n - 1) / 2) * 5}px`;
    a.appendChild(t);
  }
  const rot = document.createElement("span"); rot.textContent = s.dataset.nome; a.appendChild(rot);
  a.setAttribute("aria-label", s.dataset.nome);
  trilho.appendChild(a);
  return a;
});

// Títulos que se formam a partir de letras do ogam
const OGAM = "ᚁᚂᚃᚄᚅᚆᚇᚈᚉᚊᚋᚌᚍᚎᚏᚐᚑᚒᚓᚔ";
function embaralhar(el) {
  // O título de verdade fica no lugar (invisível) segurando o tamanho; a mistura de letras do ogam
  // roda numa camada por cima. Assim nada empurra nem cobre o parágrafo de baixo.
  const final = el.textContent;
  if (reduzir) return;
  el.innerHTML = "";
  const real = document.createElement("span"); real.className = "real"; real.textContent = final; real.style.opacity = "0";
  const mist = document.createElement("span"); mist.className = "mistura"; mist.setAttribute("aria-hidden", "true");
  el.append(real, mist);
  mist.textContent = final; // já começa com o texto, para o título nunca sumir
  const ini = performance.now(), dur = 1000;
  const passo = (agora) => {
    const t = Math.min(1, (agora - ini) / dur);
    let r = "";
    for (let i = 0; i < final.length; i++) {
      const c = final[i];
      r += c === " " || t > (i / final.length) * 0.75 + 0.25 ? c : OGAM[(Math.random() * OGAM.length) | 0];
    }
    mist.textContent = r;
    if (t < 1) requestAnimationFrame(passo);
    else { real.style.opacity = "1"; mist.remove(); }
  };
  requestAnimationFrame(passo);
}
const vistos = new IntersectionObserver((itens) => {
  for (const it of itens) if (it.isIntersecting) {
    it.target.classList.add("visivel");
    const h = it.target.querySelector("[data-embaralha]");
    if (h && !h.dataset.feito) { h.dataset.feito = 1; embaralhar(h); }
  }
}, { threshold: 0.3 });
secoes.forEach((s) => vistos.observe(s));

document.querySelectorAll(".abre-cita").forEach((b) => b.addEventListener("click", () => {
  const alvo = document.getElementById(b.getAttribute("aria-controls"));
  const abriu = alvo.classList.toggle("aberto");
  b.setAttribute("aria-expanded", abriu);
  alvo.inert = !abriu; // fechado, o link de dentro não recebe Tab nem é lido
}));

/* ================= Som (só se a pessoa ligar) ================= */
// Tudo gerado na hora, sem arquivo: vento (ruído filtrado) + um tom grave; a rolagem abre o filtro
// e, quando uma forma assenta, toca uma nota curta.
let audio = null;
function ligarSom() {
  // Som de interface sintetizado na hora, sem arquivo:
  // · um acorde de fundo (sintetizador macio, com filtro que respira devagar);
  // · um sopro que sobe quando o pó se desfaz e se refaz;
  // · um sino metálico curto quando a forma assenta;
  // · um clique fino quando o cursor passa por um link.
  const ctx = new AudioContext();
  const mestre = ctx.createGain(); mestre.gain.value = 0; mestre.connect(ctx.destination);
  // reverberação: resposta de impulso feita de ruído que decai em 3,5 s (dá o "espaço" da sala)
  const rev = ctx.createConvolver(), tam = ctx.sampleRate * 3.5, imp = ctx.createBuffer(2, tam, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < tam; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / tam, 3.2); }
  rev.buffer = imp;
  const molhado = ctx.createGain(); molhado.gain.value = 0.55; rev.connect(molhado).connect(mestre);
  const envia = (no, seco = 0.6) => { const g = ctx.createGain(); g.gain.value = seco; no.connect(g).connect(mestre); no.connect(rev); };

  // acorde de fundo: lá menor com nona, cada nota com dois osciladores levemente desafinados
  const filtroFundo = ctx.createBiquadFilter(); filtroFundo.type = "lowpass"; filtroFundo.frequency.value = 520; filtroFundo.Q.value = 0.7;
  const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.06; lfoG.gain.value = 180;
  lfo.connect(lfoG).connect(filtroFundo.frequency); lfo.start();
  const fundo = ctx.createGain(); fundo.gain.value = 0.022; filtroFundo.connect(fundo); envia(fundo, 0.5);
  for (const f of [110, 164.81, 196, 246.94, 261.63]) for (const d of [-6, 6]) {
    const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = d; o.connect(filtroFundo); o.start();
  }

  // sopro: ruído branco num filtro passa-banda que sobe com a troca de forma
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ruido = ctx.createBufferSource(); ruido.buffer = nb; ruido.loop = true;
  const filtroSopro = ctx.createBiquadFilter(); filtroSopro.type = "bandpass"; filtroSopro.Q.value = 2.5; filtroSopro.frequency.value = 300;
  const sopro = ctx.createGain(); sopro.gain.value = 0;
  ruido.connect(filtroSopro).connect(sopro); envia(sopro, 0.4); ruido.start();

  // sino: síntese FM (um oscilador modula outro), com o brilho caindo rápido
  const notas = [440, 523.25, 587.33, 659.25, 783.99, 880];
  const tocar = (i) => {
    const t0 = ctx.currentTime, f = notas[i % notas.length];
    const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    c.frequency.value = f; m.frequency.value = f * 3.5;
    mg.gain.setValueAtTime(f * 2.2, t0); mg.gain.exponentialRampToValueAtTime(1, t0 + 1.4);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.045, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    m.connect(mg).connect(c.frequency); c.connect(g); envia(g, 0.5);
    c.start(t0); m.start(t0); c.stop(t0 + 2.5); m.stop(t0 + 2.5);
  };
  // clique de interface: senoide aguda de 25 ms
  const clique = () => {
    const t0 = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(2400, t0); o.frequency.exponentialRampToValueAtTime(1600, t0 + 0.025);
    g.gain.setValueAtTime(0.025, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.03);
    o.connect(g).connect(mestre); o.start(t0); o.stop(t0 + 0.04);
  };
  return { ctx, mestre, filtroFundo, filtroSopro, sopro, tocar, clique };
}
const botaoSom = document.getElementById("som");
const somLigado = () => audio && botaoSom.getAttribute("aria-pressed") === "true";
botaoSom.addEventListener("click", () => {
  const ligado = botaoSom.getAttribute("aria-pressed") !== "true";
  botaoSom.setAttribute("aria-pressed", ligado);
  botaoSom.setAttribute("aria-label", ligado ? "Desligar som ambiente" : "Ligar som ambiente");
  if (ligado && !audio) audio = ligarSom();
  if (audio) audio.mestre.gain.setTargetAtTime(ligado ? 0.8 : 0, audio.ctx.currentTime, 0.4);
});

/* ================= Cena 3D ================= */
const canvas = document.getElementById("cena");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }); }
catch { raiz.classList.add("sem3d"); document.getElementById("abre").classList.add("foi"); raiz.classList.add("pronto"); throw new Error("sem WebGL"); }
const dpr = Math.min(devicePixelRatio, 1.75);
renderer.setPixelRatio(dpr);

const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
const N = celular ? 9000 : 20000;

let semente = 7;
const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
function forma(fn) { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(fn(i), i * 3); return a; }

const pedra = forma(() => {
  const L = 0.9, A = 3.4, P = 0.55;
  if (rnd() < 0.1) {
    // traços gravados: grupos de riscos curtos cruzando a aresta da frente-direita
    const grupo = Math.floor(rnd() * 9), risco = Math.floor(rnd() * 4);
    const y = -1.3 + grupo * 0.32 + risco * 0.06;
    const lado = grupo % 3 === 0 ? -1 : 1;
    const s = rnd() * 0.22;
    return [L / 2 + (lado > 0 ? -s : 0.02), y, P / 2 + (lado > 0 ? 0.02 : -s)];
  }
  // superfície da pedra, com ondulação para não parecer caixa
  // escolhe a face pelo tamanho dela: faces pequenas (topo e base) recebem menos grãos e não estouram de brilho
  const areas = [A * P, A * P, A * L, A * L, L * P, L * P], tot = areas.reduce((x, y) => x + y);
  let sorteio = rnd() * tot, f = 0; while (sorteio > areas[f]) { sorteio -= areas[f]; f++; }
  let x = (rnd() - 0.5) * L, y = (rnd() - 0.5) * A, z = (rnd() - 0.5) * P;
  if (f === 0) x = L / 2; else if (f === 1) x = -L / 2; else if (f === 2) z = P / 2; else if (f === 3) z = -P / 2; else if (f === 4) y = A / 2; else y = -A / 2;
  const h = (y + A / 2) / A;                       // 0 na base, 1 no topo
  const afina = 1.12 - h * 0.38;                     // base larga, topo estreito
  if (f === 4) y = A / 2 - (x / L + 0.5) * 0.45;      // topo quebrado em diagonal
  const bojo = 1 + 0.18 * Math.cos((x / L) * Math.PI) * Math.cos((z / P) * Math.PI); // faces abauladas
  const onda = Math.sin(y * 2.3 + x * 4) * 0.05 + Math.sin(y * 7.7) * 0.015;
  return [x * afina * bojo + onda + h * 0.12, y, z * afina * bojo + onda];
});

// 2 · Torque: oito fios torcidos num arco aberto, com pontas em anel
const torque = forma(() => {
  const R = 1.35;
  if (rnd() < 0.18) {
    const ponta = rnd() < 0.5 ? -1 : 1, ang = Math.PI / 2 + ponta * 0.42;
    const cx = Math.cos(ang) * R, cz = Math.sin(ang) * R;
    const u = rnd() * Math.PI * 2, v = rnd() * Math.PI * 2, r = 0.2, t = 0.07;
    return [cx + (r + t * Math.cos(v)) * Math.cos(u) * 0.8, (r + t * Math.cos(v)) * Math.sin(u), cz + t * Math.sin(v)];
  }
  const ang = Math.PI / 2 + 0.42 + rnd() * (Math.PI * 2 - 0.84); // deixa a abertura na frente
  const fio = Math.floor(rnd() * 8), giro = ang * 9 + fio * (Math.PI / 4);
  const r = 0.11 + rnd() * 0.012;
  const cx = Math.cos(ang) * R, cz = Math.sin(ang) * R;
  return [cx + Math.cos(ang) * Math.cos(giro) * r, Math.sin(giro) * r, cz + Math.sin(ang) * Math.cos(giro) * r];
});

// 3 · Escudo: placa alongada com cintura e três medalhões
const escudo = forma(() => {
  const r0 = rnd();
  if (r0 < 0.5) {
    // três medalhões: anéis concêntricos e um miolo, como os relevos do escudo
    const qual = Math.floor(rnd() * 3), cy = [-1.05, 0, 1.05][qual], rr = qual === 1 ? 0.52 : 0.4;
    const a = rnd() * Math.PI * 2;
    const anel = [1, 0.72, 0.3][Math.floor(rnd() * 3)];
    const r = rr * anel + (rnd() - 0.5) * 0.025;
    const relevo = 0.14 + (1 - anel) * 0.16;
    return [Math.cos(a) * r, cy + Math.sin(a) * r, relevo];
  }
  for (;;) {
    const x = (rnd() - 0.5) * 1.4, y = (rnd() - 0.5) * 3.4;
    const largura = 0.6 + 0.08 * Math.cos((y / 1.7) * Math.PI * 2);
    const ponta = Math.abs(y) > 1.4 ? Math.sqrt(Math.max(0, 1 - ((Math.abs(y) - 1.4) / 0.3) ** 2)) : 1;
    const lim = largura * ponta;
    if (Math.abs(x) < lim) {
      // metade dos grãos marca a borda: o contorno do escudo fica legível
      if (rnd() < 0.35) return [Math.sign(x) * lim, y, 0.02];
      return [x, y, 0.1 * (1 - (x / lim) ** 2)];
    }
  }
});

// 4 · Livro aberto, com linhas de texto nas páginas
const livro = forma(() => {
  const lado = rnd() < 0.5 ? -1 : 1, u = rnd(), y = (rnd() - 0.5) * 2.2;
  const x = lado * (0.08 + u * 1.5);
  let z = Math.sqrt(u) * 0.45 - u * 0.25;
  if (rnd() < 0.45) { // linhas de texto: os grãos se juntam em faixas
    const linha = Math.round(y * 6) / 6;
    return [x * (u > 0.08 && u < 0.92 ? 1 : 0.97), linha + (rnd() - 0.5) * 0.02, z + 0.01];
  }
  if (rnd() < 0.15) z -= rnd() * 0.12; // espessura do bloco de folhas
  return [x, y, z];
});

// 5 · Espiral tripla (motivo de arte do metal de La Tène)
// Qual final usar: ?fim=b para as seis pedras; sem nada, o nome em ogam
const FIM = new URLSearchParams(location.search).get("fim") === "b" ? "b" : "a";
raiz.classList.add("fim-" + FIM);

// Final A: "OGMA" escrito em ogam num fio horizontal.
// O = 2 traços retos cruzando o fio; G = 2 diagonais cruzando; M = 1 diagonal; A = 1 traço reto.
// Começa e termina com as marcas de início e fim de texto do ogam (as "penas").
const LETRAS = [{ x: -1.2, n: 2, inclina: 0 }, { x: -0.4, n: 2, inclina: 0.28 }, { x: 0.4, n: 1, inclina: 0.28 }, { x: 1.2, n: 1, inclina: 0 }];
const nomeOgam = forma(() => {
  const r = rnd(), j = () => (rnd() - 0.5) * 0.03, z = (rnd() - 0.5) * 0.05;
  if (r < 0.3) return [-2 + rnd() * 4 + j(), j(), z];              // o fio
  if (r < 0.38) {                                                // penas nas pontas
    const lado = rnd() < 0.5 ? -1 : 1, t = rnd(), braco = rnd() < 0.5 ? 1 : -1;
    return [lado * (2 + t * 0.22), braco * t * 0.2 + j(), z];
  }
  const L = LETRAS[Math.floor(rnd() * 4)], k = Math.floor(rnd() * L.n);
  const y = (rnd() - 0.5) * 0.9;
  return [L.x + (k - (L.n - 1) / 2) * 0.16 + y * L.inclina + j(), y, z];
});

// Final B: seis pedras pequenas, uma para cada aula (no celular, duas filas de três)
const seisPedras = forma((i) => {
  const k = i % 6, q = 0.3;
  const px = pedra[i * 3] * q, py = pedra[i * 3 + 1] * q, pz = pedra[i * 3 + 2] * q;
  if (celular) return [px + ((k % 3) - 1) * 0.8, py + (k < 3 ? 0.6 : -0.6), pz];
  return [px + (k - 2.5) * 1.0, py, pz + Math.cos((k - 2.5) * 0.5) * 0.3];
});
const fimForma = FIM === "b" ? seisPedras : nomeOgam;

// Nuvem inicial: o pó espalhado antes de virar a pedra
const nuvem = forma(() => { const r = 4 + rnd() * 5, a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1); return [r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)]; });



const formas = [pedra, pedra, torque, escudo, livro, fimForma];
const geo = new THREE.BufferGeometry();
geo.setAttribute("position", new THREE.BufferAttribute(nuvem, 3));
formas.forEach((f, i) => geo.setAttribute("p" + i, new THREE.BufferAttribute(f, 3)));
const acaso = new Float32Array(N); for (let i = 0; i < N; i++) acaso[i] = rnd();
geo.setAttribute("acaso", new THREE.BufferAttribute(acaso, 1));
const calor = [0.0, 0.0, 0.32, 0.26, 0.0, FIM === "b" ? 0.1 : 0.22];

const mat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uSeg: { value: 0 }, uIntro: { value: reduzir ? 1 : 0 }, uTempo: { value: 0 }, uVel: { value: 0 },
    uTam: { value: (celular ? 26 : 20) * dpr }, uCalorA: { value: 0 }, uCalorB: { value: 0 }, uMexe: { value: reduzir ? 0 : 1 },
    uMouse: { value: new THREE.Vector3(99, 99, 99) }, uForca: { value: 0 }, uVento: { value: new THREE.Vector3() } },
  vertexShader: `
    attribute vec3 p0; attribute vec3 p1; attribute vec3 p2; attribute vec3 p3; attribute vec3 p4; attribute vec3 p5;
    attribute float acaso;
    uniform float uSeg, uIntro, uTempo, uVel, uTam, uMexe, uForca; uniform vec3 uMouse, uVento;
    varying float vAcaso; varying float vMeio; varying float vFoge; varying float vBrilho;
    // ruído simplex 3D (Ashima Arts, domínio público): campo suave que faz o pó fluir
    vec4 permute(vec4 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }
    vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
    float snoise(vec3 v){
      const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g; vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + 2.0 * C.xxx; vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
      i = mod(i, 289.0);
      vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 1.0/7.0; vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z); vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0) * 2.0 + 1.0; vec4 s1 = floor(b1) * 2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x); vec3 p1 = vec3(a0.zw, h.y); vec3 p2 = vec3(a1.xy, h.z); vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0); m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }
    vec3 pega(float k){ return k<0.5?p0:k<1.5?p1:k<2.5?p2:k<3.5?p3:k<4.5?p4:p5; }
    void main(){
      float a = floor(uSeg); float t = fract(uSeg);
      float m = smoothstep(0.25, 0.75, t);
      float mg = clamp(m * 1.4 - acaso * 0.4, 0.0, 1.0);
      vec3 pos = mix(pega(a), pega(min(a + 1.0, 5.0)), mg);
      float meio = sin(3.14159 * mg) * uMexe;
      float ang = meio * (acaso - 0.5) * 3.0;
      pos.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * pos.xz;
      pos += normalize(vec3(acaso - 0.5, fract(acaso * 7.3) - 0.5, fract(acaso * 13.1) - 0.5)) * meio * 0.9;
      // fluxo contínuo: cada grão desliza num campo de ruído que muda devagar (nunca para, como fumaça fria)
      vec3 q = pos * 0.9 + vec3(0.0, 0.0, uTempo * 0.12);
      vec3 fluxo = vec3(snoise(q), snoise(q + vec3(31.4, 0.0, 0.0)), snoise(q + vec3(0.0, 57.2, 0.0)));
      pos += fluxo * (0.045 + meio * 0.25) * uMexe;
      // alguns grãos se desprendem da forma e sobem devagar, depois voltam (efeito de pó no ar)
      float solta = step(0.93, acaso);
      float ciclo = fract(uTempo * 0.05 + acaso * 13.0);
      pos += vec3(fluxo.x * 0.4, ciclo * 1.2, fluxo.z * 0.4) * solta * sin(ciclo * 3.14159) * uMexe;
      // o mouse desfaz a poeira: os grãos perto do cursor se espalham em 3D (para os lados e em
      // profundidade), puxados na direção do movimento, e voltam a assentar quando o mouse para.
      // A distância é medida só no plano da tela, então a forma inteira é atravessada, não só a frente.
      vec3 dm = pos - uMouse; float r = length(dm.xy);
      float foge = (1.0 - smoothstep(0.0, 1.1, r)) * uForca;
      foge *= 0.6 + acaso * 0.8;                                   // cada grão reage com força diferente
      vec3 solto = normalize(vec3(fract(acaso * 91.7) - 0.5, fract(acaso * 47.3) - 0.5, fract(acaso * 23.9) - 0.5));
      pos += (normalize(vec3(dm.xy, 0.0) + 1e-4) * 0.55 + solto * 1.15 + uVento * (0.5 + acaso)) * foge;
      float ie = clamp(uIntro * 1.5 - acaso * 0.5, 0.0, 1.0);
      ie = 1.0 - pow(1.0 - ie, 3.0);
      pos = mix(position, pos, ie);
      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = uTam * (0.35 + acaso * 0.65) / -mv.z;
      vAcaso = acaso; vMeio = meio + uVel * 0.6; vFoge = foge;
      vBrilho = 0.7 + 0.3 * sin(uTempo * (1.5 + acaso * 2.0) + acaso * 60.0); // cintilar
    }`,
  fragmentShader: `
    uniform float uCalorA, uCalorB, uSeg;
    varying float vAcaso; varying float vMeio; varying float vFoge; varying float vBrilho;
    void main(){
      vec2 c = gl_PointCoord - 0.5; float d = dot(c, c);
      if (d > 0.25) discard;
      float alfa = smoothstep(0.25, 0.0, d) * (0.26 + vAcaso * 0.38) * vBrilho;
      float t = smoothstep(0.25, 0.75, fract(uSeg));
      float calor = mix(uCalorA, uCalorB, t);
      vec3 cor = mix(vec3(0.74, 0.84, 0.93), vec3(0.86, 0.78, 0.62), calor * (0.55 + vAcaso * 0.45)); // gelo; metal = prata morna
      cor = mix(cor, vec3(0.55, 0.75, 0.95), clamp(vMeio, 0.0, 1.0) * 0.55);
      alfa *= 1.0 - vFoge * 0.35;                                   // grão solto fica mais fraco, como poeira no ar
      gl_FragColor = vec4(cor * alfa, alfa);
    }`,
});
const po = new THREE.Points(geo, mat);
const grupo = new THREE.Group(); grupo.add(po); cena.add(grupo);
if (celular) { grupo.scale.setScalar(0.62); grupo.position.y = 1.5; }

/* ---------- Vitrine de cristal: um bloco facetado em volta de cada forma ---------- */
// Lembra o gelo do Igloo e a vitrine de museu. Cresce de baixo para cima quando a forma assenta
// e se desfaz durante a troca. Facetas vêm de uma esfera deformada com sombreamento chapado.
const cristalGeo = new THREE.IcosahedronGeometry(1, 2);
{
  const p = cristalGeo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + 0.22 * Math.sin(v.x * 3.1 + v.y * 1.7) * Math.cos(v.z * 2.3 - v.y);
    // achata para um bloco: aproxima de um cubo arredondado
    v.set(Math.sign(v.x) * Math.pow(Math.abs(v.x), 0.55), Math.sign(v.y) * Math.pow(Math.abs(v.y), 0.55), Math.sign(v.z) * Math.pow(Math.abs(v.z), 0.55)).multiplyScalar(k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  cristalGeo.computeVertexNormals();
}
const cristalMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uCresce: { value: 0 }, uTempo: { value: 0 }, uAlt: { value: 1 } },
  vertexShader: `
    varying vec3 vPos; varying vec3 vVista; varying float vY;
    void main(){
      vec4 mundo = modelMatrix * vec4(position, 1.0);
      vPos = mundo.xyz; vVista = cameraPosition - mundo.xyz; vY = position.y;
      gl_Position = projectionMatrix * viewMatrix * mundo;
    }`,
  fragmentShader: `
    uniform float uCresce, uTempo;
    varying vec3 vPos; varying vec3 vVista; varying float vY;
    float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
    void main(){
      // normal da faceta a partir da posição: cada face fica chapada, como cristal lapidado
      vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
      vec3 v = normalize(vVista);
      float fres = pow(1.0 - abs(dot(n, v)), 2.6);
      // crescimento: o gelo sobe de baixo para cima com borda irregular
      float borda = vY * 0.5 + 0.5;
      if (borda > uCresce * 1.1) discard;
      float frente = smoothstep(uCresce * 1.1 - 0.04, uCresce * 1.1, borda);
      // algumas facetas brilham de vez em quando
      float faisca = step(0.992, h(floor(n * 40.0) + floor(uTempo * 0.6)));
      vec3 cor = vec3(0.66, 0.78, 0.87);
      float a = fres * 0.16 + faisca * 0.12 + frente * 0.25;
      gl_FragColor = vec4(cor * a, a);
    }`,
});
const cristal = new THREE.Group();
cristal.add(new THREE.Mesh(cristalGeo, cristalMat));
// arestas das facetas: linhas finas de luz, o que de fato faz parecer gelo lapidado
const arestasMat = cristalMat.clone();
arestasMat.uniforms = cristalMat.uniforms; // mesmo crescimento e mesmo tempo
arestasMat.fragmentShader = `
  uniform float uCresce, uTempo; varying vec3 vPos; varying vec3 vVista; varying float vY;
  void main(){
    float borda = vY * 0.5 + 0.5;
    if (borda > uCresce * 1.1) discard;
    float brilho = 0.12 + 0.3 * pow(sin(borda * 9.0 - uTempo * 0.8) * 0.5 + 0.5, 8.0);
    vec3 cor = vec3(0.70, 0.82, 0.92) * brilho;
    gl_FragColor = vec4(cor, brilho);
  }`;
cristal.add(new THREE.LineSegments(new THREE.EdgesGeometry(cristalGeo, 18), arestasMat));
grupo.add(cristal);
// tamanho do bloco para cada forma (largura, altura, profundidade); a espiral fica sem vitrine
const blocos = [[0.95, 2.15, 0.62], [0.95, 2.15, 0.62], [1.75, 0.62, 1.75], [0.95, 2.05, 0.5], [1.95, 1.45, 0.7], [0.001, 0.001, 0.001]];

/* ---------- Poeira de fundo: dá profundidade quando a câmera anda ---------- */
const M = celular ? 600 : 1600;
const poeiraPos = new Float32Array(M * 3);
for (let i = 0; i < M; i++) poeiraPos.set([(rnd() - 0.5) * 30, (rnd() - 0.5) * 18, -rnd() * 26 + 4], i * 3);
const poeiraGeo = new THREE.BufferGeometry(); poeiraGeo.setAttribute("position", new THREE.BufferAttribute(poeiraPos, 3));
const poeira = new THREE.Points(poeiraGeo, new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTempo: { value: 0 }, uTam: { value: 10 * dpr } },
  vertexShader: `uniform float uTempo, uTam; varying float vA;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position.x, position.y + sin(uTempo * 0.1 + position.x) * 0.3, position.z, 1.0);
      gl_Position = projectionMatrix * mv; gl_PointSize = uTam / -mv.z; vA = clamp(1.0 + mv.z / 30.0, 0.0, 1.0); }`,
  fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; if (dot(c,c) > 0.25) discard; gl_FragColor = vec4(vec3(0.6,0.7,0.8) * 0.35 * vA, 1.0); }`,
}));
cena.add(poeira);

/* ---------- Passo final na tela inteira ---------- */
// aberração cromática pela velocidade, geada que entra pelas bordas na troca de forma,
// falha de sinal em faixas quando a rolagem acelera, vinheta e grão.
// brilho: a cena passa primeiro pelo bloom (luz que vaza dos grãos e das arestas do cristal)
const compositor = new EffectComposer(renderer);
compositor.renderToScreen = false;
compositor.addPass(new RenderPass(cena, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), celular ? 0.35 : 0.42, 0.45, 0.22); // brilho contido: só um halo fino
compositor.addPass(bloom);
const alvo = { texture: null };
const quadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { tCena: { value: alvo.texture }, uVel: { value: 0 }, uTempo: { value: 0 }, uGeada: { value: 0 }, uProp: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tCena; uniform float uVel, uTempo, uGeada, uProp; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += ruido(p) * a; p *= 2.1; a *= 0.5; } return s; }
    void main(){
      vec2 uv = vUv;
      // falha de sinal: faixas horizontais deslocadas
      float faixa = floor(uv.y * 28.0);
      float hf = h(vec2(faixa, floor(uTempo * 24.0)));
      float liga = step(1.0 - max(0.0, uVel - 0.35) * 0.35, hf);
      uv.x += (hf - 0.5) * 0.08 * liga;
      // geada: cristais crescendo das bordas para o centro
      vec2 c = (uv - 0.5) * vec2(uProp, 1.0);
      float n = fbm(uv * vec2(uProp, 1.0) * 7.0);
      float alcance = length(c) * 1.5 + n * 0.45;
      float gelo = smoothstep(1.3 - uGeada * 0.32, 1.3 - uGeada * 0.32 + 0.3, alcance) * step(0.001, uGeada);
      uv += (vec2(fbm(uv * 23.0), fbm(uv * 23.0 + 7.0)) - 0.5) * 0.025 * gelo;
      vec2 dir = uv - 0.5; float desl = uVel * 0.012 + gelo * 0.006;
      vec3 cor = vec3(texture2D(tCena, uv + dir * desl).r, texture2D(tCena, uv).g, texture2D(tCena, uv - dir * desl).b);
      // veios: linhas finas onde o ruído cruza o meio, como rachaduras de gelo
      float veio = 1.0 - smoothstep(0.0, 0.035, abs(fbm(uv * vec2(uProp, 1.0) * 9.0) - 0.5));
      float fino = 1.0 - smoothstep(0.0, 0.02, abs(fbm(uv * vec2(uProp, 1.0) * 31.0 + 3.0) - 0.5));
      cor += vec3(0.58, 0.72, 0.86) * (0.03 + veio * 0.14 + fino * 0.07) * gelo;
      cor *= 1.0 - dot(dir, dir) * 0.9;
      cor += (h(vUv * 900.0 + uTempo) - 0.5) * 0.025;
      cor += vec3(0.02, 0.03, 0.045);
      cor += vec3(0.05, 0.08, 0.12) * smoothstep(0.55, 0.0, vUv.y) * 0.55; // névoa fria que sobe do chão
      cor = mix(cor, vec3(dot(cor, vec3(0.3, 0.59, 0.11))) * vec3(0.9, 0.97, 1.08), 0.25); // tira um pouco da cor e puxa para o azul
      gl_FragColor = vec4(cor, 1.0);
    }`,
}));
const cenaFinal = new THREE.Scene(); cenaFinal.add(quadro);
const camFinal = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

/* [x da forma, z da câmera, y da câmera, giro] para cada trecho; no último a câmera mergulha na espiral */
const poses = celular
  ? [[0, 9.5, 0.6, 0], [0, 8.2, 1.4, 0.6], [0, 8.6, 1.5, 0.3], [0, 9, 1.4, 0], [0, 8.4, 1.4, -0.4], [0, 7.4, 1.2, 0]]
  : [[2.1, 7.6, 0.2, 0], [1.5, 6.2, 0.3, 0.7], [-1.6, 6.4, 0.9, 0.35], [1.5, 7, 0.1, -0.3], [-1.5, 6.4, 1.1, -0.5], [0, 7.4, 0, 0]];

function medir() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); compositor.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  quadro.material.uniforms.uProp.value = w / h;
  // quantos pixels mede 1 unidade da cena no plano da forma final: alinha as legendas do fim com o pó
  raiz.style.setProperty("--u", `${h / (2 * 7.4 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))}px`);
}
addEventListener("resize", medir); medir();

let segAtual = function () {
  const meio = scrollY + innerHeight * 0.5;
  for (let i = 0; i < secoes.length - 1; i++) {
    const a = secoes[i].offsetTop + secoes[i].offsetHeight * 0.5, b = secoes[i + 1].offsetTop + secoes[i + 1].offsetHeight * 0.5;
    if (meio < b) return i + Math.max(0, Math.min(1, (meio - a) / (b - a)));
  }
  return secoes.length - 1;
};

let iniIntro = null;
const testeAgito = +(new URLSearchParams(location.search).get("agito") || 0);
// Atalho só para conferir prints: ?ir=N fixa o trecho N (o navegador sem janela não fotografa página rolada)
const irBruto = new URLSearchParams(location.search).get("ir");
const ir = irBruto !== null && Number.isInteger(+irBruto) && secoes[+irBruto] ? irBruto : null; // valor inválido = ignorado
if (ir !== null) {
  const k = +ir, y = secoes[k].offsetTop + secoes[k].offsetHeight * 0.5 - innerHeight * 0.5;
  document.querySelector("main").style.transform = `translateY(${-y}px)`;
  secoes[k].classList.add("visivel"); segAtual = () => k;
  const g = new URLSearchParams(location.search).get("troca"); if (g && Number.isFinite(+g)) segAtual = () => k + +g;
  document.getElementById("abre").style.display = "none"; raiz.classList.add("pronto"); iniIntro = -1e9;
  document.querySelectorAll(".trilho, .nome span").forEach((e) => { e.style.transition = "none"; });
}

// Mouse: vira um ponto no espaço da forma para o pó fugir dele
const ray = new THREE.Raycaster(), ponteiro = new THREE.Vector2(9, 9), plano = new THREE.Plane(), tmp = new THREE.Vector3();
let mx = 0, my = 0, sx = 0, sy = 0, forca = 0, agito = 0, podeMexer = !reduzir;
const vento = new THREE.Vector3(), mouseAntes = new THREE.Vector3(), mouseLocal = new THREE.Vector3();
addEventListener("pointermove", (e) => {
  const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
  if (e.pointerType !== "touch") agito = Math.min(1, agito + Math.hypot(nx - mx, ny - my) * 18); // quanto mais rápido, mais espalha
  mx = nx; my = ny; ponteiro.set(mx * 2, -my * 2);
});

let seg = segAtual(), segAntes = seg, vel = 0, ultimoAssentado = -1;
const lerp = (a, b, t) => a + (b - a) * t;
const suave = (x) => x * x * (3 - 2 * x);
const relogio = new THREE.Clock();
let tempoCena = 0, pausado = false;
const botaoPausa = document.getElementById("pausa");
botaoPausa.addEventListener("click", () => {
  pausado = !pausado;
  botaoPausa.setAttribute("aria-pressed", pausado);
  botaoPausa.textContent = pausado ? "Retomar animação" : "Pausar animação";
});

function quadroDaCena(agoraMs) {
  if (lenis) lenis.raf(agoraMs);
  const dt = Math.max(1e-3, Math.min(relogio.getDelta(), 0.05));
  // O tempo da cena só anda sem pausa: pausado, o giro, o fluxo e a poeira param onde estão.
  if (!pausado) tempoCena += dt;
  const tempo = tempoCena;
  seg = lerp(seg, segAtual(), 1 - Math.pow(lenis ? 0.0005 : 0.002, dt));
  vel = lerp(vel, reduzir ? 0 : Math.min(1, Math.abs(seg - segAntes) / dt * 0.6), 0.12); segAntes = seg;

  const a = Math.floor(seg), b = Math.min(a + 1, poses.length - 1), fr = seg - a;
  const t = suave(Math.max(0, Math.min(1, (fr - 0.25) / 0.5)));
  const meio = Math.sin(Math.PI * Math.max(0, Math.min(1, (fr - 0.2) / 0.6)));
  const pa = poses[a], pb = poses[b];

  grupo.position.x = lerp(pa[0], pb[0], t);
  const fimPeso = Math.max(0, Math.min(1, seg - 4)); // perto do fim, a forma fica de frente e parada
  if (!celular) grupo.position.y = (FIM === "b" ? 0.12 : -0.62) * suave(fimPeso);
  // o olhar segue o mouse com atraso (mola), nunca no tranco
  sx = lerp(sx, mx, 1 - Math.pow(0.04, dt)); sy = lerp(sy, my, 1 - Math.pow(0.04, dt));
  grupo.rotation.y = (lerp(pa[3], pb[3], t) + (reduzir ? 0 : tempo * 0.06) + sx * 0.35) * (1 - fimPeso);
  grupo.rotation.x = sy * 0.16;
  // a câmera flutua devagar, como se estivesse na mão de alguém: o quadro nunca fica parado
  const flut = reduzir ? 0 : 1;
  camera.position.set(
    Math.sin(tempo * 0.21) * 0.12 * flut - sx * 0.4,
    lerp(pa[2], pb[2], t) + Math.sin(tempo * 0.17 + 1.3) * 0.08 * flut + sy * 0.25,
    lerp(pa[1], pb[1], t) + Math.sin(tempo * 0.13) * 0.1 * flut - vel * 0.6);
  camera.lookAt(0, celular ? 0.6 : 0, 0);

  // vitrine: muda de tamanho junto com a forma; some na troca e volta a crescer
  const ba = blocos[a], bb = blocos[b];
  cristal.scale.set(lerp(ba[0], bb[0], t), lerp(ba[1], bb[1], t), lerp(ba[2], bb[2], t)).multiplyScalar(1 + meio * 0.15);
  const assentado = 1 - meio;
  cristalMat.uniforms.uCresce.value = lerp(cristalMat.uniforms.uCresce.value, (seg < 0.15 ? 0 : assentado) * (mat.uniforms.uIntro.value >= 1 ? 1 : 0), 0.06);
  cristalMat.uniforms.uTempo.value = tempo;
  cristal.visible = !reduzir || assentado > 0.5;

  // nota curta quando a forma assenta (só com som ligado)
  const perto = Math.round(seg);
  if (Math.abs(seg - perto) < 0.04 && perto !== ultimoAssentado) { ultimoAssentado = perto; if (audio && botaoSom.getAttribute("aria-pressed") === "true") audio.tocar(perto); }
  if (audio) {
    const agora = audio.ctx.currentTime;
    audio.sopro.gain.setTargetAtTime(meio * 0.09 + vel * 0.03, agora, 0.08);
    audio.filtroSopro.frequency.setTargetAtTime(250 + meio * 2600 + vel * 1200, agora, 0.08);
    audio.filtroFundo.frequency.setTargetAtTime(520 + vel * 900, agora, 0.3);
  }

  // mouse no espaço da forma
  // agitação sobe rápido quando o mouse anda e cai devagar: a poeira demora a assentar
  agito *= Math.pow(0.25, dt);
  if (testeAgito) { agito = testeAgito; ponteiro.set(0.42, 0.1); } // só no teste de print
  forca = lerp(forca, podeMexer ? agito : 0, 1 - Math.pow(0.02, dt));
  ray.setFromCamera(ponteiro, camera);
  plano.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp).negate(), grupo.getWorldPosition(new THREE.Vector3()));
  if (ray.ray.intersectPlane(plano, tmp)) {
    grupo.worldToLocal(tmp);
    // vento: direção do movimento do mouse, suavizada; empurra os grãos soltos para onde o mouse vai
    vento.lerp(mouseLocal.copy(tmp).sub(mouseAntes).multiplyScalar(1 / dt * 0.08).clampLength(0, 1.2), 0.15);
    mouseAntes.copy(tmp);
    mat.uniforms.uMouse.value.lerp(tmp, 0.35);
  }
  mat.uniforms.uVento.value.copy(vento);

  const u = mat.uniforms;
  u.uSeg.value = seg; u.uTempo.value = tempo; u.uVel.value = vel; u.uForca.value = forca;
  u.uCalorA.value = calor[a]; u.uCalorB.value = calor[b];
  if (!reduzir && iniIntro !== null) u.uIntro.value = Math.min(1, (performance.now() - iniIntro) / 2600);
  poeira.material.uniforms.uTempo.value = tempo;
  const q = quadro.material.uniforms;
  q.uVel.value = vel; q.uTempo.value = tempo % 100; q.uGeada.value = reduzir ? 0 : meio * (a < 5 ? 1 : 0);

  // trilho lateral: preenche até o trecho atual
  const prog = seg / (secoes.length - 1);
  cursorTrilho.style.height = `${prog * 100}%`;
  marcas.forEach((m, i) => m.classList.toggle("agora", Math.round(seg) === i));

  renderer.setClearColor(0x000000, 1);
  compositor.render();
  quadro.material.uniforms.tCena.value = compositor.readBuffer.texture; // resultado com bloom
  renderer.setRenderTarget(null); renderer.render(cenaFinal, camFinal);
  requestAnimationFrame(quadroDaCena);
}

// Rolagem com inércia (biblioteca Lenis). Sem ela, a roda do mouse anda em degraus e a cena trava.
const lenis = !reduzir && ir === null ? new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true }) : null;
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const alvoId = a.getAttribute("href"); const alvoEl = document.querySelector(alvoId);
  if (!alvoEl) return; e.preventDefault();
  if (lenis) lenis.scrollTo(alvoEl, { duration: 2.2, easing: (x) => 1 - Math.pow(1 - x, 4) }); else alvoEl.scrollIntoView();
  // O foco vai junto com a rolagem: assim "Pular para o conteúdo" leva o Tab para dentro da página.
  if (!alvoEl.hasAttribute("tabindex") && !alvoEl.matches("a, button, input")) alvoEl.setAttribute("tabindex", "-1");
  alvoEl.focus({ preventScroll: true });
}));

// Clique de som quando o mouse passa por um link (só com som ligado)
document.querySelectorAll("a, button").forEach((el) => el.addEventListener("pointerenter", () => { if (somLigado()) audio.clique(); }));

// A abertura espera as fontes e os shaders ficarem prontos (no mínimo 1,6 s para o fio se desenhar)
const minimo = new Promise((r) => setTimeout(r, reduzir ? 0 : 1600));
if (ir === null) Promise.all([document.fonts.ready, minimo, renderer.compileAsync ? renderer.compileAsync(cena, camera) : Promise.resolve()]).then(() => {
  document.getElementById("abre").classList.add("foi");
  raiz.classList.add("pronto");
  iniIntro = performance.now();
});
requestAnimationFrame(quadroDaCena);
