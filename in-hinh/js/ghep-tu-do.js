// Trình ghép hình: khách tự đặt hình lên tờ giấy, chỗ nào không có hình thì để trắng.
// Một tờ: { id, dung, ban, o: [{ h, x, y, w, q }] }; x, y là tâm và w là bề ngang, tính bằng mm; q là số lần xoay 90 độ.
const GhepTuDo = (() => {
  const LE = 5, HO = 4, NHO = [66, 95]; // lề, khe giữa các hình, và cỡ nhỏ nhất (vừa ô A7 trừ viền)
  let so = 0;
  const kep = (n, a, b) => Math.max(a, Math.min(b, n));
  const coGiay = (to, kho) => to.dung ? KHO_MM[kho] : [KHO_MM[kho][1], KHO_MM[kho][0]];
  const tiLe = e => { const v = VeTo.vungIn(e.h, 'vua'), r = v.w / v.h; return e.q % 2 ? 1 / r : r; };
  const cao = e => e.w / tiLe(e);
  const vuaO = (r, w, h) => Math.min(w, h * r); // bề ngang lớn nhất của hình tỉ lệ r trong ô w x h
  const nhoNhat = r => r <= 1 ? vuaO(r, NHO[0], NHO[1]) : vuaO(r, NHO[1], NHO[0]);
  // Giữ hình nằm trọn trong giấy và không nhỏ hơn cỡ A7
  function gon(e, W, H) {
    const r = tiLe(e), max = vuaO(r, W, H);
    e.w = kep(e.w, Math.min(nhoNhat(r), max), max);
    const h = e.w / r;
    e.x = kep(e.x, e.w / 2, W - e.w / 2); e.y = kep(e.y, h / 2, H - h / 2);
    return e;
  }
  // Tự xếp đều: thử mọi số cột và cả hai chiều giấy, lấy cách mà hình nhỏ nhất được to nhất
  function xepDeu(hinh, kho, giuChieu) {
    let tot = null;
    for (const dung of giuChieu === undefined ? [true, false] : [giuChieu]) {
      const [W, H] = coGiay({ dung }, kho), n = hinh.length;
      for (let cot = 1; cot <= n; cot++) {
        const hang = Math.ceil(n / cot), w = (W - LE * 2 - HO * (cot - 1)) / cot, h = (H - LE * 2 - HO * (hang - 1)) / hang;
        if (w <= 0 || h <= 0) continue;
        const o = hinh.map((p, i) => {
          const d = i / cot | 0, trong = d === hang - 1 ? n - cot * d : cot, le = (W - trong * w - (trong - 1) * HO) / 2;
          const thu = [0, 1].map(q => { const e = { h: p, q }; e.w = vuaO(tiLe(e), w, h); return e; });
          const e = thu[1].w * cao(thu[1]) > thu[0].w * cao(thu[0]) * 1.15 ? thu[1] : thu[0];
          return { ...e, x: le + (i - d * cot) * (w + HO) + w / 2, y: LE + d * (h + HO) + h / 2 };
        });
        const diem = Math.min(...o.map(e => e.w * cao(e)));
        if (!tot || diem > tot.diem) tot = { diem, dung, o };
      }
    }
    if (!tot) return { dung: giuChieu ?? true, o: [] };
    const [W, H] = coGiay(tot, kho);
    return { dung: tot.dung, o: tot.o.map(e => gon(e, W, H)) };
  }
  const toMoi = (hinh, kho) => ({ id: ++so, ban: 1, ...xepDeu(hinh, kho) });
  // Chia các hình thành nhiều tờ, mỗi tờ không quá số hình cho phép
  function chia(hinh, kho) {
    const max = GIA_IN.kho[kho].toiDa, ra = [];
    for (let i = 0; i < hinh.length; i += max) ra.push(toMoi(hinh.slice(i, i + max), kho));
    return ra;
  }
  // Đổi khổ giấy: thu phóng theo giấy mới; tờ quá nhiều hình thì chia lại
  function doiKho(ds, cu, moi) {
    const s = KHO_MM[moi][0] / KHO_MM[cu][0];
    return ds.flatMap(t => {
      if (t.o.length > GIA_IN.kho[moi].toiDa) return chia(t.o.map(e => e.h), moi).map(x => ({ ...x, ban: t.ban }));
      const [W, H] = coGiay(t, moi), o = t.o.map(e => gon({ ...e, x: e.x * s, y: e.y * s, w: e.w * s }, W, H));
      // thu lại mà hình đè lên nhau (vì chạm cỡ nhỏ nhất) thì xếp đều lại
      return [deNhau(o) && !deNhau(t.o) ? { ...t, ...xepDeu(t.o.map(e => e.h), moi) } : { ...t, o }];
    });
  }
  const deNhau = o => o.some((a, i) => o.some((b, j) => j > i && Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 1 && Math.abs(a.y - b.y) < (cao(a) + cao(b)) / 2 - 1));
  function ve(c, to, kho, canh, net) {
    const [W, H] = coGiay(to, kho), s = canh / Math.max(W, H), x = c.getContext('2d');
    c.width = Math.round(W * s); c.height = Math.round(H * s);
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    for (const e of to.o) { const w = e.w * s, h = cao(e) * s; VeTo.veKhung(x, e.h, e.x * s, e.y * s, e.q % 2 ? h : w, e.q % 2 ? w : h, 'vua', e.q, net); }
    return s;
  }
// Phần giấy để trắng: dò 60 x 60 điểm để chỗ các hình đè lên nhau không bị tính hai lần
  const trong = (to, kho) => {
    const [W, H] = coGiay(to, kho), N = 60; let n = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + .5) * W / N, y = (j + .5) * H / N; if (!to.o.some(e => Math.abs(x - e.x) <= e.w / 2 && Math.abs(y - e.y) <= cao(e) / 2)) n++; }
    return n / N / N;
  };
  const doNet = e => { if (e.h.pdf) return 999; const v = VeTo.vungIn(e.h, 'vua', { width: e.h.w, height: e.h.h }); return 25.4 * (e.q % 2 ? v.h : v.w) / e.w; };

  /* Hộp thoại */
  const hop = document.createElement('dialog');
  hop.className = 'ghep'; hop.setAttribute('aria-labelledby', 'gh-ten');
  hop.innerHTML = `<div class="gh-dau"><h2 id="gh-ten">Trình ghép hình</h2><b id="gh-gia" aria-live="polite"></b></div>
<p class="nho">Kéo hình để dời, kéo góc cam hoặc chụm hai ngón để đổi cỡ. Chỗ không có hình sẽ để trắng.</p>
<div class="gh-ban"><canvas id="gh-to" tabindex="0" aria-label="Tờ giấy. Phím mũi tên để dời hình đang chọn, cộng trừ để đổi cỡ, Delete để bỏ"></canvas></div>
<p id="gh-tt" class="gh-tt" role="status"></p>
<div class="gh-nut" role="group" aria-label="Hình đang chọn"><button type="button" data-g="xoay">Xoay</button><button type="button" data-g="nho">Nhỏ lại</button><button type="button" data-g="to">To lên</button><button type="button" data-g="nhan">Nhân đôi</button><button type="button" data-g="len">Lên trên</button><button type="button" data-g="cat">Vùng chọn</button><button type="button" data-g="bo" class="xoa">Bỏ ra</button></div>
<div class="nhan" id="gh-khay-n">Bấm vào hình để thêm lên tờ</div><div class="gh-khay" id="gh-khay" role="group" aria-labelledby="gh-khay-n"></div>
<div class="gh-nut"><button type="button" data-g="deu">Tự xếp đều</button><button type="button" data-g="chieu"></button><button type="button" data-g="lui">Hoàn tác</button></div>
<div class="gh-chan"><button type="button" data-g="huy">Hủy</button><button type="button" class="chinh" data-g="xong">Xong, dùng tờ này</button></div>`;
  document.body.append(hop);
  const $ = t => document.getElementById('gh-' + t), cv = $('to');
  let d = null, lich = [], s = 1, vach = [], ngon = new Map(), keo = null;
  const giay = () => coGiay(d.to, d.kho);
  const chonE = () => d.to.o[d.chon];
  const chup = () => ({ dung: d.to.dung, o: d.to.o.map(e => ({ ...e })) });
  const luu = () => { lich.push(chup()); if (lich.length > 60) lich.shift(); };

  function veLai() {
    const { to, kho } = d, e = chonE(), [W, H] = giay();
    s = ve(cv, to, kho, 1000, true);
    const x = cv.getContext('2d');
    x.strokeStyle = '#1d4ed8'; x.lineWidth = 2; x.setLineDash([10, 8]);
    for (const [doc, v] of vach) { x.beginPath(); doc ? (x.moveTo(v * s, 0), x.lineTo(v * s, H * s)) : (x.moveTo(0, v * s), x.lineTo(W * s, v * s)); x.stroke(); }
    x.setLineDash([]);
    if (e) {
      const w = e.w * s, h = cao(e) * s, x0 = e.x * s - w / 2, y0 = e.y * s - h / 2;
      x.strokeStyle = '#f26200'; x.lineWidth = 6; x.strokeRect(x0, y0, w, h);
      for (const i of [0, 1]) for (const j of [0, 1]) { x.beginPath(); x.arc(kep(x0 + w * i, 18, cv.width - 18), kep(y0 + h * j, 18, cv.height - 18), 16, 0, 7); x.fillStyle = '#f26200'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); }
    }
    const n = to.o.length, max = GIA_IN.kho[kho].toiDa, bao = [];
    if (e) bao.push(`Đang chọn hình ${(e.w / 10).toFixed(1).replace('.', ',')} × ${(cao(e) / 10).toFixed(1).replace('.', ',')} cm${doNet(e) < 110 ? ', cỡ này có thể bị mờ' : ''}.`);
    else bao.push(n ? 'Bấm vào một hình trên tờ để chỉnh.' : 'Tờ đang trống, bấm hình bên dưới để thêm.');
    if (deNhau(to.o)) bao.push('Có hình đang đè lên nhau.');
    bao.push(`Để trắng khoảng ${Math.round(trong(to, kho) * 100)}% giấy.`);
    $('tt').textContent = bao.join(' ');
    $('gia').textContent = `${n}/${max} hình, ${d.gia(n)}`;
    for (const b of hop.querySelectorAll('[data-g]')) {
      const g = b.dataset.g;
      if (['xoay', 'nho', 'to', 'len', 'cat', 'bo', 'nhan'].includes(g)) b.disabled = !e || (g === 'nhan' && n >= max);
      if (g === 'lui') b.disabled = !lich.length;
      if (g === 'deu' || g === 'xong') b.disabled = !n;
      if (g === 'chieu') b.textContent = to.dung ? 'Để giấy nằm' : 'Để giấy đứng';
    }
    $('khay').querySelectorAll('button').forEach((b, i) => {
      const dem = to.o.filter(q => q.h === d.hinh[i]).length;
      b.disabled = n >= max; b.querySelector('small').textContent = dem ? `đã đặt ${dem}` : 'chưa đặt';
    });
  }
  function them(h, mau) {
    const [W, H] = giay(), o = d.to.o;
    if (o.length >= GIA_IN.kho[d.kho].toiDa) return;
    luu();
    // tìm chỗ trống còn chứa được hình, thử cỡ to trước; hết chỗ thì đặt giữa tờ
    let dat = null;
    const goc = mau ? mau.w : null, q0 = mau?.q ?? 0;
    for (const co of goc ? [goc] : [.5, .42, .34, .28, 0]) {
      const e = gon({ h, q: q0, x: W / 2, y: H / 2, w: goc ?? co * W }, W, H), hh = cao(e);
      for (let y = LE + hh / 2; y <= H - LE - hh / 2 + .01 && !dat; y += 6) for (let x = LE + e.w / 2; x <= W - LE - e.w / 2 + .01; x += 6) {
        if (!deNhau2({ ...e, x, y }, o)) { dat = { ...e, x, y }; break; }
      }
      if (dat) break;
    }
    const lech = o.length % 5 * 8;
    o.push(dat ?? gon({ h, q: q0, x: W / 2 + lech, y: H / 2 + lech, w: goc ?? 0 }, W, H));
    d.chon = o.length - 1; veLai();
  }
  const deNhau2 = (a, o) => o.some(b => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 2 && Math.abs(a.y - b.y) < (cao(a) + cao(b)) / 2 + 2);

  // Hít vào mép, giữa tờ và mép các hình khác
  function hit(e) {
    const [W, H] = giay(), khac = d.to.o.filter(o => o !== e), gan = Math.max(W, H) * .012; vach = [];
    const thu = (tam, nua, moc, doc) => {
      let tot = null;
      for (const m of moc) for (const k of [-nua, 0, nua]) { const l = m - (tam + k); if (Math.abs(l) < gan && (!tot || Math.abs(l) < Math.abs(tot[0]))) tot = [l, m]; }
      if (!tot) return tam;
      vach.push([doc, tot[1]]); return tam + tot[0];
    };
    e.x = thu(e.x, e.w / 2, [LE, W / 2, W - LE, ...khac.flatMap(o => [o.x - o.w / 2, o.x, o.x + o.w / 2])], true);
    e.y = thu(e.y, cao(e) / 2, [LE, H / 2, H - LE, ...khac.flatMap(o => [o.y - cao(o) / 2, o.y, o.y + cao(o) / 2])], false);
  }
  const diem = e => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * cv.width / b.width / s, y: (e.clientY - b.top) * cv.height / b.height / s, ti: cv.width / b.width / s }; };
  cv.onpointerdown = ev => {
    const p = diem(ev), [W, H] = giay();
    ngon.set(ev.pointerId, p);
    try { cv.setPointerCapture(ev.pointerId); } catch { /* con trỏ đã nhả */ }
    if (ngon.size === 2 && chonE()) {
      const [a, b] = [...ngon.values()];
      if (!keo?.daLuu) luu();
      keo = { chum: Math.hypot(a.x - b.x, a.y - b.y), w: chonE().w, daLuu: true }; return;
    }
    const e = chonE();
    keo = null;
    if (e) {
      let gan = 26 * p.ti;
      for (const i of [-1, 1]) for (const j of [-1, 1]) {
        const m = 18 / s, gx = kep(e.x + i * e.w / 2, m, W - m), gy = kep(e.y + j * cao(e) / 2, m, H - m), l = Math.hypot(p.x - gx, p.y - gy);
        if (l < gan) { gan = l; keo = { goc: [i, j], nx: e.x - i * e.w / 2, ny: e.y - j * cao(e) / 2 }; }
      }
    }
    if (!keo) {
      d.chon = d.to.o.findLastIndex(o => Math.abs(p.x - o.x) <= o.w / 2 && Math.abs(p.y - o.y) <= cao(o) / 2);
      const o = chonE(); if (o) keo = { dx: p.x - o.x, dy: p.y - o.y };
    }
    veLai();
  };
  cv.onpointermove = ev => {
    if (!ngon.has(ev.pointerId)) return;
    const p = diem(ev), e = chonE(), [W, H] = giay();
    ngon.set(ev.pointerId, p);
    if (!keo || !e) return;
    if (!keo.daLuu) { luu(); keo.daLuu = true; }
    vach = [];
    if (keo.chum) { if (ngon.size < 2) return; const [a, b] = [...ngon.values()]; e.w = keo.w * Math.hypot(a.x - b.x, a.y - b.y) / keo.chum; gon(e, W, H); }
    else if (keo.goc) {
      const [i, j] = keo.goc, r = tiLe(e), cho = Math.min(i > 0 ? W - keo.nx : keo.nx, (j > 0 ? H - keo.ny : keo.ny) * r);
      e.w = kep(Math.max((p.x - keo.nx) * i, (p.y - keo.ny) * j * r), Math.min(nhoNhat(r), cho), cho);
      e.x = keo.nx + i * e.w / 2; e.y = keo.ny + j * cao(e) / 2;
    } else { e.x = p.x - keo.dx; e.y = p.y - keo.dy; hit(e); gon(e, W, H); }
    veLai();
  };
  cv.onpointerup = cv.onpointercancel = ev => { ngon.delete(ev.pointerId); keo = null; vach = []; if (d) veLai(); };
  const phong = t => { luu(); const e = chonE(); e.w *= t; gon(e, ...giay()); veLai(); };
  const boRa = () => { luu(); d.to.o.splice(d.chon, 1); d.chon = -1; veLai(); };
  cv.onkeydown = ev => {
    const e = chonE(), m = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[ev.key];
    if (!e) return;
    if (m) { luu(); e.x += m[0]; e.y += m[1]; gon(e, ...giay()); veLai(); }
    else if (ev.key === '+' || ev.key === '=') phong(1.05);
    else if (ev.key === '-') phong(1 / 1.05);
    else if (ev.key === 'Delete' || ev.key === 'Backspace') boRa();
    else return;
    ev.preventDefault();
  };
  $('khay').onclick = ev => { const b = ev.target.closest('button'); if (b) them(d.hinh[+b.dataset.i]); };
  hop.addEventListener('click', ev => {
    const g = ev.target.closest('[data-g]')?.dataset.g, e = chonE();
    if (!g) return;
    if (g === 'huy') hop.close();
    else if (g === 'xong') { const { to, xong } = d, kq = { ...to, o: to.o }; hop.close(); xong(kq); }
    else if (g === 'xoay') { luu(); const c = cao(e); e.q = (e.q + 1) % 4; e.w = c; gon(e, ...giay()); veLai(); }
    else if (g === 'to') phong(1.12);
    else if (g === 'nho') phong(1 / 1.12);
    else if (g === 'nhan') them(e.h, e);
    else if (g === 'len') { luu(); d.to.o.push(...d.to.o.splice(d.chon, 1)); d.chon = d.to.o.length - 1; veLai(); }
    else if (g === 'bo') boRa();
    else if (g === 'cat') d.cat(e.h, () => { d.to.o.forEach(o => gon(o, ...giay())); lich = []; veLai(); });
    else if (g === 'deu') { luu(); Object.assign(d.to, xepDeu(d.to.o.map(o => o.h), d.kho, d.to.dung)); d.chon = -1; veLai(); }
    else if (g === 'chieu') { luu(); d.to.dung = !d.to.dung; const [W, H] = giay(); d.to.o.forEach(o => { o.x *= W / H; o.y *= H / W; gon(o, W, H); }); if (deNhau(d.to.o)) Object.assign(d.to, xepDeu(d.to.o.map(o => o.h), d.kho, d.to.dung)); d.chon = -1; veLai(); }
    else if (g === 'lui') { Object.assign(d.to, lich.pop()); d.chon = -1; veLai(); }
  });
  hop.onclose = () => { d = null; lich = []; ngon.clear(); keo = null; vach = []; };
  // to: tờ cần sửa; hinh: các hình của khách; gia(n): chữ báo giá; cat(h, xong): mở khung vùng chọn
  function mo({ to, kho, hinh, gia, cat, xong }) {
    d = { to: { ...to, o: to.o.map(e => ({ ...e })) }, kho, hinh, gia, cat, xong, chon: -1 };
    lich = [];
    $('ten').textContent = `Ghép hình khổ ${GIA_IN.kho[kho].ten}`;
    $('khay').innerHTML = hinh.map((h, i) => `<button type="button" data-i="${i}" aria-label="Thêm hình ${i + 1}"><canvas></canvas><small></small></button>`).join('');
    $('khay').querySelectorAll('canvas').forEach((c, i) => {
      const v = VeTo.vungIn(hinh[i], 'vua', hinh[i].nho), t = 150 / Math.max(v.w, v.h);
      c.width = v.w * t; c.height = v.h * t; VeTo.veKhung(c.getContext('2d'), hinh[i], c.width / 2, c.height / 2, c.width, c.height, 'vua', 0);
    });
    hop.showModal(); veLai(); hop.scrollTop = 0;
  }
  return { mo, ve, chia, toMoi, doiKho, trong, deNhau, xepDeu, coGiay, cao, nhoNhat };
})();
