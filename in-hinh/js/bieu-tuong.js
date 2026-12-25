// Các icon có màu và chuyển động nhẹ (chuyển động nằm trong css/in-hinh.css)
const BIEU = (() => {
  const D = '#0a1a5c', C = '#f26200', V = '#ffd23f', X = '#4f9df0', L = '#34a26b', H = '#ff7aa2', T = '#fff';
  const svg = (o, w = 56, h = 56, lop = '') => `<svg class="bt ${lop}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
  const canh = (x, y, w, h, troi = X) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${troi}"/><circle class="nang" cx="${x + w * .72}" cy="${y + h * .28}" r="${Math.min(w, h) * .13}" fill="${V}"/><path d="M${x} ${y + h}V${y + h * .7}L${x + w * .32} ${y + h * .42}L${x + w * .58} ${y + h * .72}L${x + w * .74} ${y + h * .58}L${x + w} ${y + h * .8}V${y + h}z" fill="${L}"/></g>`;
  const giay = (w, h, ruot = '') => { const x = (56 - w) / 2, y = 52 - h; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.500" fill="${T}" stroke="${D}" stroke-width="2.500"/>${canh(x + 3.5, y + 3.5, w - 7, h - 7)}${ruot}`; };
  const sao = (x, y, r, c = V) => `<path class="sao" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="${c}"/>`;
  const oHinh = n => {
    const [c, r] = { 1: [1, 1], 2: [1, 2], 4: [2, 2], 8: [2, 4], 16: [4, 4] }[n], mau = [X, C, L, H, V], w = 32 / c, h = 44 / r;
    return svg(`<rect x="10" y="4" width="36" height="48" rx="3" fill="${T}" stroke="${D}" stroke-width="2.500"/>` + Array.from({ length: n }, (_, i) =>
      `<rect class="o-nhay" style="animation-delay:${i * .09}s" x="${12 + i % c * w + .8}" y="${6 + (i / c | 0) * h + .8}" width="${w - 1.6}" height="${h - 1.6}" rx="1.500" fill="${mau[(i + (i / c | 0)) % 5]}"/>`).join(''));
  };
  const to = `<rect x="12" y="6" width="32" height="44" rx="3" fill="${T}" stroke="${D}" stroke-width="2.500"/>${canh(15.5, 9.5, 25, 37)}`;
  return {
    kho: { A6: svg(giay(20, 27)), A5: svg(giay(26, 35)), A4: svg(giay(32, 43)), A3: svg(giay(38, 50)), A6N: svg(giay(20, 27) + sao(44, 14, 8) + sao(10, 20, 6, C) + sao(47, 32, 5, H)) },
    oHinh,
    tuXep: svg(`<rect x="8" y="3" width="40" height="50" rx="3" fill="${T}" stroke="${D}" stroke-width="2.500"/><rect class="o-nhay" x="12" y="8" width="17" height="21" rx="2" fill="${X}"/><rect class="o-nhay" style="animation-delay:.4s" x="32" y="13" width="12" height="9" rx="2" fill="${H}"/><rect class="o-nhay" style="animation-delay:.8s" x="20" y="34" width="24" height="14" rx="2" fill="${L}"/><g class="viet"><path d="M27 25v18l5-5 3 7 4-2-3-7h7z" fill="${C}" stroke="${D}" stroke-width="2" stroke-linejoin="round"/></g>`),
    ep: {
      khong: svg(to),
      co: svg(`<rect x="6" y="1.500" width="44" height="53" rx="5" fill="#cfe6ff" stroke="${X}" stroke-width="2"/>${to}<svg x="6" y="1.500" width="44" height="53" viewBox="6 1.500 44 53"><path class="bong" d="M-16 60L4-6h11L-5 60z" fill="#fff" opacity=".75"/></svg>`)
    },
    mat: {
      1: svg(`<rect x="13" y="6" width="30" height="44" rx="3" fill="${T}" stroke="${D}" stroke-width="2.500"/><path d="M19 15h18" stroke="${C}" stroke-width="4" stroke-linecap="round"/><path d="M19 25h18M19 33h18M19 41h11" stroke="${D}" stroke-width="2.500" stroke-linecap="round"/>`),
      2: svg(`<rect x="22" y="4" width="28" height="42" rx="3" fill="${C}" stroke="${D}" stroke-width="2.500"/><g class="lat"><rect x="7" y="9" width="28" height="42" rx="3" fill="${T}" stroke="${D}" stroke-width="2.500"/><path d="M13 18h16" stroke="${C}" stroke-width="4" stroke-linecap="round"/><path d="M13 28h16M13 36h16M13 43h9" stroke="${D}" stroke-width="2.500" stroke-linecap="round"/></g>`)
    },
    chonHinh: svg(`<g class="lac"><rect x="4" y="13" width="34" height="27" rx="4" transform="rotate(-9 21 26)" fill="${T}" stroke="${D}" stroke-width="2.500"/></g><g class="nhun"><rect x="14" y="15" width="38" height="31" rx="4" fill="${T}" stroke="${D}" stroke-width="2.500"/>${canh(18, 19, 30, 23)}</g>${sao(48, 9, 7, C)}`, 56, 56, 'to-hon'),
    chonFile: svg(`<g class="nhun"><path d="M12 5h22l12 12v34H12z" fill="${T}" stroke="${D}" stroke-width="2.500" stroke-linejoin="round"/><path d="M34 5v12h12" fill="#cfe6ff" stroke="${D}" stroke-width="2.500" stroke-linejoin="round"/><path d="M19 25h20" stroke="${C}" stroke-width="4" stroke-linecap="round"/><path d="M19 34h20M19 42h13" stroke="${D}" stroke-width="2.500" stroke-linecap="round"/></g>`, 56, 56, 'to-hon'),
    tuGiay: svg(`<path d="M9 8h30v42H9z" fill="#fff8d6" stroke="${D}" stroke-width="2.500" stroke-linejoin="round"/><path d="M15 18c4-3 6 3 10 0s5 1 8 0M15 27c5-3 7 3 12 0M15 36c3-2 6 2 9 0" fill="none" stroke="${X}" stroke-width="2.500" stroke-linecap="round"/><g class="viet"><path d="M31 41l3-9 14-15 6 6-14 15z" fill="${C}" stroke="${D}" stroke-width="2.200" stroke-linejoin="round"/></g>${sao(47, 8, 7)}`, 56, 56, 'to-hon'),
    mayIn: svg(`<path d="M34 8h52v30H34z" fill="${T}"/><path d="M42 17h36M42 26h24" stroke="#c3c9da" stroke-width="4" stroke-linecap="round"/><g class="ra-giay"><rect x="32" y="62" width="56" height="42" rx="3" fill="${T}"/>${canh(36, 66, 48, 34)}</g><path d="M14 32h92a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V40a8 8 0 0 1 8-8z" fill="${C}"/><path d="M6 60h108v6a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z" fill="#c94f00"/><rect x="26" y="62" width="68" height="7" rx="3.500" fill="#5a2400"/><circle class="den" cx="98" cy="46" r="4.500" fill="${V}"/><circle cx="84" cy="46" r="4.500" fill="${T}" opacity=".8"/>`, 120, 112, 'may-in')
  };
})();
