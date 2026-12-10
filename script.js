/* =========================================================
   Ótica Gustavo Voutto — comportamento da página
   ========================================================= */

/* ---------- DADOS DA LOJA: edite aqui ----------
   Enquanto um campo estiver vazio, a página esconde o que depende dele
   (mapa, "aberta agora") e os botões de contato levam para a seção Contato. */
const LOJA = {
  // WhatsApp com DDI + DDD, só dígitos (ex.: '5551999998888')
  whatsapp: '5551989947753',
  // Telefone para ligar, com DDI (ex.: '+555133334444'). Usado se não houver WhatsApp.
  telefone: '+5551989947753',
  // Endereço completo, usado no mapa e no link "Como chegar"
  mapa: 'Ótica Gustavo Voutto, Av. Frederico Dihl, 902 - Bela Vista, Alvorada - RS, 94810-241',
  // Horário por dia da semana (0 = domingo). Cada dia é uma lista de períodos [abre, fecha]
  // em horas decimais (9.5 = 9h30); null = fechado.
  horario: [
    null,           // domingo
    [[10, 20]],     // segunda
    [[10, 20]],     // terça
    [[10, 20]],     // quarta
    [[10, 20]],     // quinta
    [[10, 20]],     // sexta
    [[10, 20]],     // sábado
  ],
};

/* ---------- PRODUTOS da coleção ----------
   tipo: 'grau' ou 'sol'. destaque: aparece na faixa escura do topo.
   Preços são exemplos: ajuste à vontade. */
const PRODUTOS = [
  { id: 'solis',    nome: 'Solis',    tipo: 'grau', material: 'Metal · preto e dourado', preco: 329, destaque: true,
    img: 'photo-1646084081219-1090f72a531c', alt: 'Óculos de grau de metal preto com detalhes dourados' },
  { id: 'cobalto',  nome: 'Cobalto',  tipo: 'sol',  material: 'Acetato · proteção UV', preco: 269, destaque: true,
    img: 'photo-1659506425360-f04a041e90df', alt: 'Óculos de sol preto de armação quadrada com lente escura' },
  { id: 'aureo',    nome: 'Áureo',    tipo: 'sol',  material: 'Clip-on · 2 em 1', preco: 389, destaque: true,
    img: 'photo-1749525694644-3d841c068361', alt: 'Óculos clip-on 2 em 1 com lente solar marrom e hastes douradas' },
  { id: 'verso',    nome: 'Verso',    tipo: 'grau', material: 'Acetato preto · redondo', preco: 249,
    img: 'photo-1686165863154-b8f9d69add82', alt: 'Óculos de grau redondo de acetato preto sobre fundo claro' },
  { id: 'prisma',   nome: 'Prisma',   tipo: 'sol',  material: 'Metal · lente verde', preco: 289,
    img: 'photo-1615854215399-02ca34f414cd', alt: 'Óculos de sol oval de metal dourado com lente verde' },
  { id: 'nobre',    nome: 'Nobre',    tipo: 'grau', material: 'Acetato tartaruga', preco: 299,
    img: 'photo-1760446031441-65f456460d59', alt: 'Óculos de grau retangular em acetato tartaruga' },
  { id: 'iris',     nome: 'Íris',     tipo: 'grau', material: 'Metal · aro fino', preco: 229,
    img: 'photo-1634046873488-4c088fd62ed3', alt: 'Óculos de grau redondo com aro fino de metal' },
  { id: 'vitta',    nome: 'Vitta',    tipo: 'grau', material: 'Acetato · gatinho', preco: 319,
    img: 'photo-1769414123505-d53607809609', alt: 'Óculos de grau gatinho de acetato preto' },
  { id: 'clarim',   nome: 'Clarim',   tipo: 'sol',  material: 'Metal · proteção UV', preco: 279,
    img: 'photo-1511499602539-b3f6b9b79014', alt: 'Óculos de sol redondo de metal dourado com lente escura' },
];

const fmtPreco = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const temWhats = Boolean(LOJA.whatsapp);
const linkContato = (msg) => temWhats
  ? `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`
  : LOJA.telefone ? `tel:${LOJA.telefone}` : '#contato';
const iconeCoracao = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.4 1.1 4.1 2.4h3C14.2 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>';

/* ---------- Favoritos (guardados no navegador) ---------- */
const CHAVE_FAVS = 'gustavo-voutto-favoritos';
let favoritos = new Set(JSON.parse(localStorage.getItem(CHAVE_FAVS) || '[]'));

function salvarFavoritos() {
  localStorage.setItem(CHAVE_FAVS, JSON.stringify([...favoritos]));
  const n = favoritos.size;
  document.querySelectorAll('[data-favs-count]').forEach((el) => {
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  });
}

function sincronizarCoracoes() {
  document.querySelectorAll('.card-prod[data-id]').forEach((card) => {
    const btn = card.querySelector('.fav');
    if (btn) btn.setAttribute('aria-pressed', favoritos.has(card.dataset.id));
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.fav');
  if (!btn) return;
  const id = btn.closest('.card-prod').dataset.id;
  favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
  salvarFavoritos();
  sincronizarCoracoes();
  if (filtroAtual === 'favs') renderGrade();
});

/* ---------- Cards ---------- */
const urlFoto = (p, w) => `https://images.unsplash.com/${p.img}?w=${w}&q=80&auto=format&fit=crop`;
const tipoNome = (p) => (p.tipo === 'sol' ? 'Solar' : 'Grau');

function cardDestaque(p) {
  return `
    <article class="card-prod" data-id="${p.id}">
      <header><span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="${urlFoto(p, 600)}" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipoNome(p)}</span><strong>${fmtPreco(p.preco)}</strong></footer>
    </article>`;
}

function cardGrade(p) {
  const acao = temWhats ? 'Consultar no WhatsApp' : LOJA.telefone ? 'Ligar e consultar disponibilidade' : 'Consultar disponibilidade na loja';
  const msg = `Olá! Tenho interesse no modelo ${p.nome} (${tipoNome(p)} · ${p.material}). Ele está disponível na loja?`;
  return `
    <article class="card-prod" data-id="${p.id}">
      <header>
        <span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="${urlFoto(p, 800)}" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipoNome(p)} · ${p.material}</span><strong>${fmtPreco(p.preco)}</strong></footer>
      <a class="zap" href="${linkContato(msg)}"${temWhats ? ' target="_blank" rel="noopener"' : ''}>
        ${acao} <span aria-hidden="true">↗</span>
      </a>
    </article>`;
}

document.getElementById('destaques')
  .insertAdjacentHTML('afterbegin', PRODUTOS.filter((p) => p.destaque).slice(0, 3).map(cardDestaque).join(''));

/* ---------- Grade da coleção ---------- */
const grade = document.getElementById('grade');
const vazio = document.getElementById('vazio');
let filtroAtual = 'todos';

function renderGrade() {
  const lista = PRODUTOS.filter((p) =>
    filtroAtual === 'todos' ? true :
    filtroAtual === 'favs' ? favoritos.has(p.id) :
    p.tipo === filtroAtual);
  grade.innerHTML = lista.map(cardGrade).join('');
  vazio.hidden = !(filtroAtual === 'favs' && lista.length === 0);
  sincronizarCoracoes();
}

function aplicarFiltro(f) {
  filtroAtual = f;
  document.querySelectorAll('[data-filtro]').forEach((b) =>
    b.setAttribute('aria-selected', b.dataset.filtro === f));
  renderGrade();
}

document.querySelectorAll('[data-filtro]').forEach((b) =>
  b.addEventListener('click', () => aplicarFiltro(b.dataset.filtro)));
document.querySelectorAll('[data-filtro-link]').forEach((a) =>
  a.addEventListener('click', () => aplicarFiltro(a.dataset.filtroLink)));
document.querySelector('.favs').addEventListener('click', () => { if (favoritos.size) aplicarFiltro('favs'); });

/* ---------- Links de contato e mapa ---------- */
document.querySelectorAll('[data-contato]').forEach((a) => {
  a.href = linkContato(a.dataset.contato);
  if (temWhats) { a.target = '_blank'; a.rel = 'noopener'; }
});
if (temWhats) {
  document.querySelectorAll('[data-contato-rotulo]').forEach((el) => { el.textContent = 'Fale no WhatsApp'; });
  document.querySelectorAll('[data-contato-rotulo-cta]').forEach((el) => { el.textContent = 'Falar no WhatsApp'; });
}
const comoChegar = document.getElementById('como-chegar');
if (LOJA.mapa) {
  comoChegar.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(LOJA.mapa)}`;
  const mapa = document.querySelector('.mapa');
  mapa.querySelector('iframe').src = `https://www.google.com/maps?q=${encodeURIComponent(LOJA.mapa)}&output=embed`;
  mapa.hidden = false;
} else {
  comoChegar.hidden = true;
}

/* ---------- Aberto agora? (no horário de Porto Alegre) ---------- */
const fmtHora = (h) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return mm ? `${hh}h${String(mm).padStart(2, '0')}` : `${hh}h`;
};

function calcularStatus(dia, agora) {
  const hoje = LOJA.horario[dia] || [];
  const periodo = hoje.find(([abre, fecha]) => agora >= abre && agora < fecha);
  if (periodo) return { aberta: true, texto: `Aberta agora · até as ${fmtHora(periodo[1])}` };

  const proximoHoje = hoje.find(([abre]) => abre > agora);
  if (proximoHoje) {
    const jaAbriu = hoje.some(([abre]) => abre <= agora);
    return {
      aberta: false,
      texto: jaAbriu
        ? `Pausa para almoço · reabre às ${fmtHora(proximoHoje[0])}`
        : `Fechada · abre hoje às ${fmtHora(proximoHoje[0])}`,
    };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    const periodos = LOJA.horario[d];
    if (!periodos || !periodos.length) continue;
    const quando = i === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d];
    return { aberta: false, texto: `Fechada · abre ${quando} às ${fmtHora(periodos[0][0])}` };
  }
  return { aberta: false, texto: 'Fechada' };
}

function statusLoja() {
  const el = document.querySelector('[data-aberto]');
  if (!el) return;
  if (!LOJA.horario.length) { el.closest('[data-status]').hidden = true; return; }
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date());
  const pega = (t) => partes.find((p) => p.type === t).value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pega('weekday'));
  const agora = Number(pega('hour')) + Number(pega('minute')) / 60;
  const { aberta, texto } = calcularStatus(dia, agora);
  el.classList.toggle('aberta', aberta);
  el.textContent = texto;
}
statusLoja();
setInterval(statusLoja, 60000);

/* ---------- Cabeçalho: fundo ao rolar + item ativo ---------- */
const topo = document.getElementById('topo');
const onScroll = () => topo.classList.toggle('rolado', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const linksMenu = [...document.querySelectorAll('.menu a')];
const secoes = linksMenu.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const obsMenu = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (!en.isIntersecting) return;
    linksMenu.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === `#${en.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach((s) => obsMenu.observe(s));

/* ---------- Menu no celular ---------- */
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
toggle.addEventListener('click', () => {
  const aberto = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', !aberto);
  toggle.setAttribute('aria-label', aberto ? 'Abrir menu' : 'Fechar menu');
  menu.classList.toggle('aberto', !aberto);
});
menu.addEventListener('click', (e) => {
  if (e.target.matches('a')) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    menu.classList.remove('aberto');
  }
});

/* ---------- Parallax leve na foto do topo ---------- */
const fotoHero = document.querySelector('.hero-foto');
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
let agendado = false;
function parallax() {
  agendado = false;
  if (semMovimento.matches) return;
  const y = Math.min(window.scrollY, 900);
  fotoHero.style.setProperty('--parallax', `${(y * 0.12).toFixed(1)}px`);
}
window.addEventListener('scroll', () => {
  if (!agendado) { agendado = true; requestAnimationFrame(parallax); }
}, { passive: true });

/* ---------- Revelar ao rolar ---------- */
const obsReveal = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visto'); obsReveal.unobserve(en.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => obsReveal.observe(el));

/* ---------- Início ---------- */
document.getElementById('ano').textContent = new Date().getFullYear();
renderGrade();
salvarFavoritos();
