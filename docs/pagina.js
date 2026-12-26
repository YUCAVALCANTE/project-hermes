// Idioma: ?lang= na URL, depois a escolha salva (a mesma da página inicial), depois o navegador.
const raiz = document.documentElement;
const META = JSON.parse(document.getElementById('meta-idiomas').textContent);
const L = (pt, en) => (raiz.lang === 'en' ? en : pt);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const nf = (v, d = 0) => v.toLocaleString(raiz.lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const redesenhar = [];
function aplicarIdioma(id) {
  raiz.lang = id === 'en' ? 'en' : 'pt-BR';
  document.title = META[id].titulo;
  $('meta[name="description"]').content = META[id].descricao;
  for (const b of $$('.idiomas button')) b.setAttribute('aria-pressed', String(b.dataset.lang === id));
  for (const el of $$('[data-en]')) {
    const attr = el.dataset.attr || 'alt';
    if (el.dataset.pt === undefined) el.dataset.pt = el.getAttribute(attr);
    el.setAttribute(attr, id === 'en' ? el.dataset.en : el.dataset.pt);
  }
  redesenhar.forEach((f) => f());
}
let salvo = null;
try { salvo = localStorage.getItem('idioma'); } catch (e) { /* armazenamento bloqueado */ }
const daUrl = new URLSearchParams(location.search).get('lang');
const inicial = [daUrl, salvo].find((x) => x === 'pt' || x === 'en') || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
for (const b of $$('.idiomas button')) b.addEventListener('click', () => {
  aplicarIdioma(b.dataset.lang);
  try { localStorage.setItem('idioma', b.dataset.lang); } catch (e) { /* ignora */ }
  const u = new URL(location.href);
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', b.dataset.lang); history.replaceState(null, '', u); }
});
const pouco = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 100 toneladas fictícias em 20 contêineres de 5 toneladas.
const CORES = [['#f4511e', '#a92b14', '#ff7a45'], ['#26b6cf', '#137f97', '#6fdcec'], ['#ffc629', '#d9971a', '#ffdc72']];
function caixa(x, y, c) {
  const w = 70, h = 36, d = 34; const [f, l, t] = CORES[c % 3];
  // face da frente, lateral e tampa em projeção isométrica
  const p = (a) => a.map(([u, v]) => `${(x + u).toFixed(1)},${(y + v).toFixed(1)}`).join(' ');
  const k = 0.5;
  return `<g class="cx"><polygon points="${p([[0, 0], [w, w * k], [w, w * k + h], [0, h]])}" fill="${f}"/><polygon points="${p([[w, w * k], [w + d, w * k - d * k], [w + d, w * k - d * k + h], [w, w * k + h]])}" fill="${l}"/><polygon points="${p([[0, 0], [d, -d * k], [w + d, w * k - d * k], [w, w * k]])}" fill="${t}"/>` +
    [0.25, 0.5, 0.75].map((q) => `<path d="M${(x + w * q).toFixed(1)} ${(y + w * q * k + 3).toFixed(1)}v${h - 6}" stroke="${l}" stroke-width="1.5"/>`).join('') + '</g>';
}
function patio(cx, cy, n, ini, larg) {
  // chão e pilhas: até `larg` pilhas por fileira, 3 de altura
  let s = '';
  const ordem = [];
  for (let i = 0; i < n; i++) { const nivel = Math.floor(i / larg), col = i % larg; ordem.push({ col, nivel, i }); }
  ordem.sort((a, b) => b.col === a.col ? a.nivel - b.nivel : b.col - a.col);
  for (const o of ordem) s += caixa(cx + o.col * 38, cy - o.col * 19 - o.nivel * 36, ini + o.i);
  return s;
}
const chao = (x, y, a, bb, cor) => `<polygon points="${x},${y} ${x + a},${y + a / 2} ${x + a + bb},${y + a / 2 - bb / 2} ${x + bb},${y - bb / 2}" fill="${cor}"/>`;
function desenhar() {
  const a = +$('#ca').value, c = +$('#cb').value, sai = Math.min(100, a + c), fica = 100 - sai;
  $('#ca-v').textContent = a + ' t'; $('#cb-v').textContent = c + ' t';
  let s = '';
  s += chao(6, 212, 110, 230, '#0d3390') + chao(396, 212, 110, 230, '#0d3390') + chao(120, 500, 130, 380, '#1748cf');
  s += patio(44, 176, a / 5, 0, 4) + patio(434, 176, c / 5, 1, 4) + patio(166, 466, fica / 5, 2, 7);
  s += `<text x="6" y="300">${L('Porto A embarca', 'Port A ships')} ${a} t</text><text x="396" y="300">${L('Porto B embarca', 'Port B ships')} ${c} t</text><text x="120" y="602">${L('No pátio ficam', 'Left in the yard:')} ${fica} t</text>`;
  $('#c-g').innerHTML = s;
  $('#barra').innerHTML = [['#ff7a45', a, 'A'], ['#26b6cf', c, 'B'], ['#ffc629', fica, L('Pátio', 'Yard')]].filter((x) => x[1]).map(([cor, v, n]) => `<span style="--c:${cor};flex:${v}">${v > 19 ? n + ' ' + v + ' t' : v > 9 ? v + ' t' : ''}</span>`).join('');
  const t = sai === 0 ? L('Com os dois portos parados, as 100 toneladas ficam no pátio.', 'With both ports stopped, all 100 tonnes stay in the yard.')
    : fica === 0 ? L('As 100 toneladas embarcam. Os dois portos dão conta, sem folga.', 'All 100 tonnes ship. The two ports manage, with nothing to spare.')
    : c === 40 ? L(`Mesmo com o porto B no máximo, ${fica} toneladas esperam o mês seguinte. O desvio não cabe.`, `Even with port B at its limit, ${fica} tonnes wait for the next month. The detour does not fit.`)
      : L(`Saem ${sai} toneladas e ${fica} esperam o mês seguinte.`, `${sai} tonnes leave and ${fica} wait for the next month.`);
  $('#ver').textContent = t; $('#c-t').textContent = t;
}
for (const i of ['#ca', '#cb']) $(i).addEventListener('input', desenhar);
redesenhar.push(desenhar);

aplicarIdioma(inicial);
