/* TEM NHÃN ĐIỀU. Khách chọn kiểu, cỡ, mẫu, điền chữ, xem trước chọn số tờ A3 rồi đặt. Giá và số tem mỗi tờ ở gia-tem.js.
 * mau.js (tạo bằng dung-mau.py): hình nền đã bỏ chữ, vị trí và màu chữ của từng mẫu. */
{
  const $ = i => document.getElementById(i), KHO = { tron: [1300, 1300], ngang: [1560, 1110], dung: [1110, 1560] };
  const VI = { 'Rang muối': ['Rang Muối', 'Hạt điều, muối'], 'Tỏi ớt': ['Tỏi Ớt', 'Hạt điều, tỏi, ớt, muối'], 'Kẹo điều': ['Kẹo Điều', 'Hạt điều, đường, mạch nha, mè'] };
  const CO = [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12], NAP = 14, so = n => String(n).replace('.', ',');
  const T = { kieu: 'tron', co: 10, mau: 2, vi: 'Rang muối', xem: 'hop', to: 10, nsx: 'bao' };
  const hinh = {}, tai = s => hinh[s] ||= new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => { delete hinh[s]; x(new Error(s)); }; i.src = s; });
  const F = { ten: s => `800 ${s}px Ten,Tenv,serif`, tenpf: s => `800 ${s}px Pf,Pfv,serif`, vi: s => `italic 700 ${s}px Lr,Lrv,serif`, vipf: s => `italic 900 ${s}px Pf,Pfv,serif`, lb: s => `400 ${s}px Lb,Lbv,cursive`, dam: s => `800 ${s}px BVN,BVNv,sans-serif`, thuong: s => `600 ${s}px BVN,BVNv,sans-serif` };
  const phong = Promise.all(Object.values(F).map(f => document.fonts.load(f(40), 'AaĐđƠơƯưẾếỏ'))).catch(() => { });
  const vua = (c, f, chu, co, rong) => { c.font = f(co); const w = c.measureText(chu).width; return w > rong ? co * rong / w : co; };

  // Ô NSX, HSD. bao: NSX in trên bao bì + số tháng; thang: ngày NSX + số tháng; ngay: ngày NSX + ngày HSD
  const ngay = i => { const m = $(i).value.match(/^(\d\d)\/(\d\d)\/(20\d\d)$/), d = m && new Date(+m[3], m[2] - 1, +m[1]); return d && d.getDate() === +m[1] && d.getMonth() === m[2] - 1 ? d : null; };
  const dongNgay = () => ['NSX: ' + (T.nsx === 'bao' ? 'in trên bao bì' : $('ngay-nsx').value || 'dd/mm/yyyy'), 'HSD: ' + (T.nsx === 'ngay' ? $('ngay-hsd').value || 'dd/mm/yyyy' : $('hsd').value + ' tháng')];
  function dong(c, chu, rong) { // xuống dòng theo từ
    const ra = []; let d = '';
    for (const t of chu.split(' ')) { const x = d ? d + ' ' + t : t; if (d && c.measureText(x).width > rong) { ra.push(d); d = t; } else d = x; }
    return [...ra, d];
  }
  function dongDeu(c, chu, rong) { // chia đều hai dòng, khỏi rớt một chữ
    const a = dong(c, chu, rong); if (a.length !== 2) return a;
    let r = rong, b = a; while (r > 60) { r -= 8; const x = dong(c, chu, r); if (x.length > 2) break; b = x; } return b;
  }
  function chuKhoi(c, o, m, giua) { // Thành phần, Địa chỉ, Số điện thoại
    const [x0, y0, x1, y1] = m.tt, r = x1 - x0, cao = y1 - y0;
    const tp = $('t-tp').value.replace(/\s+/g, ' ').trim(), dc = $('t-dc').value.trim() || 'địa chỉ của anh/chị', dt = $('t-dt').value.trim() || '0900 000 000';
    let co = Math.min(34, cao / 3.3), ds;
    for (; co > 13; co -= .5) {
      ds = [];
      for (const [f, k, s] of [[F.dam, .94, 'Thành phần: ' + (tp || '...')], [F.thuong, .84, 'Địa chỉ: ' + dc], [F.dam, 1, 'ĐT: ' + dt]]) { c.font = f(co * k); for (const d of dongDeu(c, s, r)) ds.push([f(co * k), d, co * k * 1.27, c.measureText(d).width]); }
      if (ds.reduce((s, d) => s + d[2], 0) <= cao + 6 && ds.every(d => d[3] <= r + 1)) break;
    }
    const tong = ds.reduce((s, d) => s + d[2], 0); let y = y0 + (cao - tong) / 2;
    c.fillStyle = m.muc; c.textAlign = giua ? 'center' : 'left'; c.textBaseline = 'alphabetic';
    for (const [f, d, h] of ds) { c.font = f; y += h; c.fillText(d, giua ? (x0 + x1) / 2 : x0, y - h * .24); }
  }
  function nghieng(c, chu, f, x, y, co, goc, ve) { c.save(); c.translate(x, y); c.rotate(goc); c.font = f(co); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; ve(chu); c.restore(); }
  const doVang = (c, co, m) => { const g = c.createLinearGradient(0, -co * .68, 0, 0); m.forEach((k, i) => g.addColorStop(i / (m.length - 1), k)); return g; };

  async function veTem(kieu, mau) {
    const [W, H] = KHO[kieu], m = MAU_TEM[kieu + mau], nen = await tai(`mau/${kieu}-${mau}.webp`); await phong;
    const v = document.createElement('canvas'); v.width = W; v.height = H; const c = v.getContext('2d'); c.drawImage(nen, 0, 0, W, H); c.lineJoin = 'round';
    const ten = ($('t-ten').value.trim() || 'Gia Hưng').toLocaleUpperCase('vi'), pf = mau <= 5 && kieu === 'dung' || mau === 1;
    { const [x0, y0, x1, y1] = m.ten, r = x1 - x0 + 24, h = y1 - y0, f = pf ? F.tenpf : F.ten, dau = /[\u0300-\u0303\u0306\u0309]/.test(ten.normalize('NFD')) ? .84 : 1;
      const co0 = h * (pf ? 1.16 : 1.3) * dau, co = vua(c, f, ten, co0, r), y = y1 - 3 - (co0 - co) * .3;
      nghieng(c, ten, f, (x0 + x1) / 2, y, co, 0, t => { c.fillStyle = 'rgba(30,4,2,.62)'; c.fillText(t, 2, 5); c.strokeStyle = 'rgba(48,10,4,.55)'; c.lineWidth = 3; c.strokeText(t, 0, 1); c.fillStyle = doVang(c, co, m.mauTen); c.fillText(t, 0, 0); }); }
    const vi = VI[T.vi][0];
    if (m.td) { // riêng mẫu 1: chữ Hạt Điều vẽ lại
      const [x, y, r] = m.td; const co = vua(c, F.lb, 'Hạt Điều', m.td[3], r);
      nghieng(c, 'Hạt Điều', F.lb, x, y, co, 0, t => { c.strokeStyle = '#5e0508'; c.lineWidth = 15; c.strokeText(t, 0, 4); const g = c.createLinearGradient(0, -co * .7, 0, 10); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#fffaf0'); g.addColorStop(1, '#ffe3b0'); c.fillStyle = g; c.fillText(t, 0, 0); });
    }
    if (m.viLon) nghieng(c, vi, F.lb, m.viLon[0], m.viLon[1], vua(c, F.lb, vi, 128, m.viLon[2]), 0, t => { c.strokeStyle = '#5e0508'; c.lineWidth = 18; c.strokeText(t, 0, 4); c.fillStyle = doVang(c, 128, ['#ffe58e', '#ffc83a', '#e79a14']); c.fillText(t, 0, 0); });
    else { const [x0, y0, x1, y1] = m.loai, f = F.vipf, h = y1 - y0, co = vua(c, f, vi, Math.min(h * .84, 68), x1 - x0 + 10);
      nghieng(c, vi, f, (x0 + x1) / 2 + (m.lechVi || 0), y0 + h * (mau === 1 ? .78 : .84), co, mau === 1 || pf ? 0 : -.035, t => { if (mau !== 1) { c.fillStyle = 'rgba(40,0,0,.6)'; c.fillText(t, 3, 4); } c.fillStyle = m.mauVi; c.fillText(t, 0, 0); }); }
    chuKhoi(c, 0, m, kieu === 'tron');
    { // ô trắng: NSX, HSD
      const [x0, y0, x1, y1] = m.o, ds = dongNgay(), [a, b, d] = [1, 3, 5].map(i => parseInt(m.muc.slice(i, i + 2), 16));
      const co = Math.min(...ds.map(t => vua(c, F.dam, t, (y1 - y0) * .33, x1 - x0 - 26))); c.font = F.dam(co); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = a * .3 + b * .59 + d * .11 < 110 ? m.muc : '#3a1512';
      ds.forEach((t, i) => c.fillText(t, (x0 + x1) / 2, (y0 + y1) / 2 + (i ? co * 1.02 : -co * .3)));
    }
    return v;
  }

  function vach(c, x0, x1, y, chu) { // đường ghi kích thước
    c.strokeStyle = c.fillStyle = '#7a1212'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); for (const x of [x0, x1]) { c.moveTo(x, y - 11); c.lineTo(x, y + 11); } c.stroke();
    c.font = F.dam(27); c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(chu).width + 22; c.save(); c.fillStyle = '#fdf0d3'; c.fillRect((x0 + x1) / 2 - w / 2, y - 18, w, 36); c.restore(); c.fillText(chu, (x0 + x1) / 2, y + 1);
  }
  async function veHop(tem) {
    const [tren, canh] = await Promise.all([tai('dieu-tren.jpg'), tai('dieu-canh.jpg')]), v = $('ve'), c = v.getContext('2d'); v.width = 1000; v.height = 1440;
    const cx = 500, cy = 470, R = 440, tl = 2 * R / NAP, r = T.co * tl / 2, tron = (x, y, q) => { c.beginPath(); c.arc(x, y, q, 0, 7); };
    c.save(); c.shadowColor = 'rgba(80,20,0,.45)'; c.shadowBlur = 34; c.shadowOffsetY = 16; c.fillStyle = '#e9dccb'; tron(cx, cy, R); c.fill(); c.restore();
    c.save(); tron(cx, cy, R * .955); c.clip(); c.drawImage(tren, cx - R, cy - R, 2 * R, 2 * R);
    let g = c.createRadialGradient(cx, cy, R * .7, cx, cy, R * .96); g.addColorStop(0, 'rgba(40,10,0,0)'); g.addColorStop(1, 'rgba(40,10,0,.45)'); c.fillStyle = g; c.fillRect(0, 0, 1000, 1000);
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(0, 0, 1000, 1000); c.restore();
    for (const [q, w, m] of [[R - 2, 4, 'rgba(255,255,255,.95)'], [R - 11, 13, 'rgba(232,240,244,.72)'], [R - 20, 3, 'rgba(90,60,40,.4)'], [R - 25, 5, 'rgba(255,255,255,.6)']]) { tron(cx, cy, q); c.strokeStyle = m; c.lineWidth = w; c.stroke(); }
    c.save(); c.shadowColor = 'rgba(30,5,0,.55)'; c.shadowBlur = 12; c.shadowOffsetY = 4; tron(cx, cy, r); c.fillStyle = '#fff'; c.fill(); c.restore();
    c.save(); tron(cx, cy, r); c.clip(); const q = r * 1300 / 1276; c.imageSmoothingQuality = 'high'; c.drawImage(tem, cx - q, cy - q, 2 * q, 2 * q); c.restore();
    c.lineCap = 'round'; for (const [a, b, w, m] of [[3.45, 4.35, 11, .5], [4.45, 4.62, 11, .4], [.4, .95, 8, .3]]) { c.beginPath(); c.arc(cx, cy, R - 34, a, b); c.strokeStyle = `rgba(255,255,255,${m})`; c.lineWidth = w; c.stroke(); } c.lineCap = 'butt';
    vach(c, cx - R, cx + R, 950, `${NAP} cm`);
    // nhìn ngang hộp
    const y0 = 1025, hn = 58, ht = 285, L = cx - R, Rg = 2 * R, bo = (x, y, w, h, k) => { c.beginPath(); c.roundRect(x, y, w, h, k); };
    c.save(); c.fillStyle = 'rgba(80,20,0,.28)'; c.filter = 'blur(12px)'; c.beginPath(); c.ellipse(cx, y0 + ht + 4, R * .98, 17, 0, 0, 7); c.fill(); c.restore();
    c.save(); bo(L + 10, y0 + 18, Rg - 20, ht - 18, [4, 4, 26, 26]); c.clip(); c.drawImage(canh, L, y0 + 22, Rg, Rg * .33);
    g = c.createLinearGradient(L, 0, L + Rg, 0); for (const [s, m] of [[0, 'rgba(40,10,0,.6)'], [.1, 'rgba(255,255,255,.22)'], [.17, 'rgba(255,255,255,.03)'], [.5, 'rgba(255,255,255,.08)'], [.86, 'rgba(255,255,255,0)'], [.91, 'rgba(255,255,255,.3)'], [1, 'rgba(40,10,0,.6)']]) g.addColorStop(s, m); c.fillStyle = g; c.fillRect(L, y0, Rg, ht); c.restore();
    bo(L + 10, y0 + 18, Rg - 20, ht - 18, [4, 4, 26, 26]); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(120,80,50,.45)'; c.lineWidth = 1.5; c.stroke();
    bo(L, y0, Rg, hn, [10, 10, 5, 5]); g = c.createLinearGradient(0, y0, 0, y0 + hn); g.addColorStop(0, 'rgba(255,255,255,.88)'); g.addColorStop(.3, 'rgba(236,243,246,.42)'); g.addColorStop(1, 'rgba(255,255,255,.62)'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(125,95,70,.6)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#fff'; c.fillRect(cx - r, y0 - 5, 2 * r, 5); c.fillStyle = MAU_TEM['tron' + T.mau].vien; c.fillRect(cx - r, y0 - 6, 2 * r, 4);
    vach(c, cx - r, cx + r, 1385, `${so(T.co)} cm`); c.save(); c.setLineDash([7, 8]); c.strokeStyle = 'rgba(122,18,18,.5)'; c.lineWidth = 2; for (const x of [cx - r, cx + r]) { c.beginPath(); c.moveTo(x, y0 + 4); c.lineTo(x, 1374); c.stroke(); } c.restore();
  }

  let luot = 0;
  async function ve() {
    const n = ++luot; let tem; try { tem = await veTem(T.kieu, T.mau); } catch { if (n === luot) $('ty-le').textContent = 'Chưa tải được mẫu này, anh/chị bấm lại giúp.'; return; }
    if (n !== luot) return;
    { const v = $('nho').firstChild, c = v.getContext('2d'), k = 240 / Math.max(tem.width, tem.height); c.clearRect(0, 0, 240, 240); c.imageSmoothingQuality = 'high'; c.drawImage(tem, (240 - tem.width * k) / 2, (240 - tem.height * k) / 2, tem.width * k, tem.height * k); }
    const hop = T.kieu === 'tron' && T.xem === 'hop'; $('kieu-xem').hidden = T.kieu !== 'tron';
    if (hop) await veHop(tem); else { const v = $('ve'); v.width = tem.width; v.height = tem.height; v.getContext('2d').drawImage(tem, 0, 0); }
    if (n === luot) $('ty-le').textContent = hop ? `Nắp ${NAP} cm, tem ${so(T.co)} cm, chừa mỗi bên ${so((NAP - T.co) / 2)} cm` : T.kieu === 'tron' ? `Tem tròn ${so(T.co)} cm` : T.kieu === 'ngang' ? 'Tem ngang 10 x 7 cm' : 'Tem đứng 7 x 10 cm';
  }
  /* Số tờ, số tem, tiền */
  const vn = n => n.toLocaleString('vi-VN'), B = GIA_TEM.bac;
  $('bang-gia').innerHTML = B.map(([n, g], i) => `<tr><td>${B[i + 1] ? `${vn(n)} – ${vn(B[i + 1][0] - 1)} tờ` : `Từ ${vn(n)} tờ`}</td><td data-khong-dich>${vn(g)}đ</td></tr>`).join('');
  $('nhanh').append(...[10, 20, 50, 100, 200, 500].map(n => { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.textContent = n; return b; }));
  function tinh() {
    const moi = temTrenTo(T.kieu, T.co), t = tienTem(T.kieu, T.co, T.to);
    $('tem-to').textContent = `Cỡ này: ${moi} tem trên 1 tờ A3`; $('tong-tem').textContent = t ? `${vn(T.to)} tờ x ${moi} tem = ${vn(t.tem)} tem` : '';
    $('d-to').textContent = t ? `Tổng ${vn(T.to)} tờ, ${vn(t.tem)} tem` : 'Đặt từ 5 tờ, mỗi lần thêm 5 tờ.'; $('d-tien').textContent = t ? vn(t.tong) + 'đ' : '';
    [...$('bang-gia').children].forEach((r, i) => r.classList.toggle('dang', !!t && B[i][1] === t.gia)); an($('nhanh'), T.to);
  }
  const datTo = n => { T.to = Math.min(GIA_TEM.toiDa, Math.max(GIA_TEM.toiThieu, Math.ceil((+n || 0) / GIA_TEM.buoc) * GIA_TEM.buoc)); $('so-to').value = T.to; $('loi').textContent = ''; tinh(); };
  $('so-to').addEventListener('input', () => { T.to = +$('so-to').value; tinh(); }); $('so-to').addEventListener('change', () => datTo($('so-to').value)); // gõ 12 thì lên 15
  document.querySelector('.dem').addEventListener('click', e => { const b = e.target.closest('button'); if (b) datTo((T.to || 0) + +b.dataset.b); });
  $('nhanh').addEventListener('click', e => { const b = e.target.closest('button'); if (b) datTo(b.dataset.n); });

  let hen; const veSau = () => { clearTimeout(hen); hen = setTimeout(ve, 120); };
  const an = (o, k) => o.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', Object.values(b.dataset)[0] === String(k)));
  function dsMau() {
    $('mau').replaceChildren(...Array.from({ length: 30 }, (_, i) => { // hình nhỏ nằm chung một tấm 6 x 5 cho mỗi kiểu tem
      const b = document.createElement('button'), h = document.createElement('span'), s = document.createElement('span'), [W, H] = KHO[T.kieu]; b.type = 'button'; b.dataset.m = i + 1; b.setAttribute('aria-label', 'Mẫu ' + (i + 1)); h.className = 'hinh';
      h.style.cssText = `aspect-ratio:${W}/${H};background:url(nho-${T.kieu}.webp) ${i % 6 * 20}% ${Math.floor(i / 6) * 25}%/600% 500%`; s.textContent = i + 1; b.append(h, s); return b; })); an($('mau'), T.mau);
  }
  const chon = (id, khoa, sau) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = Object.values(b.dataset)[0]; T[khoa] = typeof T[khoa] === 'number' ? +v : v; an($(id), v); sau?.(); tinh(); ve(); });
  $('co').append(...CO.map(n => { const b = document.createElement('button'); b.type = 'button'; b.dataset.c = n; b.textContent = so(n); return b; })); an($('co'), T.co);
  $('vi').append(...Object.keys(VI).map(n => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = n; b.textContent = n; return b; })); an($('vi'), T.vi); $('t-tp').value = VI[T.vi][1];
  chon('kieu', 'kieu', () => { $('o-co').hidden = T.kieu !== 'tron'; dsMau(); }); chon('co', 'co'); chon('mau', 'mau'); chon('kieu-xem', 'xem');
  let viCu = T.vi; chon('vi', 'vi', () => { if ([VI[viCu][1], ''].includes($('t-tp').value.trim())) $('t-tp').value = VI[T.vi][1]; viCu = T.vi; });
  chon('nsx', 'nsx', () => { $('o-nsx').hidden = T.nsx === 'bao'; $('o-thang').hidden = T.nsx === 'ngay'; $('o-ngay').hidden = T.nsx !== 'ngay'; });
  $('hsd').append(...Array.from({ length: 12 }, (_, i) => new Option(`${i + 1} tháng`, i + 1))); $('hsd').value = 6; $('hsd').addEventListener('change', veSau);
  for (const i of ['ngay-nsx', 'ngay-hsd']) $(i).addEventListener('input', e => { // gõ số, tự thêm dấu /
    const o = e.target; if (!e.inputType?.startsWith('delete')) { let s = o.value.replace(/^(\d)\//, '0$1/').replace(/^(\d\d\/)(\d)\//, '$10$2/').replace(/\D/g, '').slice(0, 8); o.value = s.length > 4 ? `${s.slice(0, 2)}/${s.slice(2, 4)}/${s.slice(4)}` : s.length > 2 ? `${s.slice(0, 2)}/${s.slice(2)}` : s; }
    veSau();
  });
  for (const i of ['t-ten', 't-tp', 't-dc', 't-dt']) $(i).addEventListener('input', veSau);

  let dangCho = null; const nutDat = document.querySelector('.dat'), dangGui = co => { nutDat.disabled = co; nutDat.textContent = co ? 'Đang gửi đơn' : 'Đặt in tem'; };
  addEventListener('message', e => {
    if (e.source !== parent || e.data?.nb !== 'da-nhan') return;
    dangGui(false); if (e.data.ok) { dangCho = null; $('dong-y').checked = false; } else $('loi').textContent = e.data.loi;
  });
  $('don-tem').addEventListener('submit', async e => {
    e.preventDefault(); const g = i => $(i).value.replace(/\s+/g, ' ').trim(), t = tienTem(T.kieu, T.co, T.to), sdt = g('sdt').replace(/\D/g, '').replace(/^84/, '0');
    const loi = [['t-ten', !g('t-ten'), 'Anh/chị điền tên thương hiệu trên tem'], ['t-tp', !g('t-tp'), 'Anh/chị điền thành phần'], ['t-dc', !g('t-dc'), 'Anh/chị điền địa chỉ trên tem'], ['t-dt', !g('t-dt'), 'Anh/chị điền số điện thoại trên tem'], ['ngay-nsx', T.nsx !== 'bao' && !ngay('ngay-nsx'), 'Anh/chị điền NSX đủ ngày/tháng/năm, ví dụ 05/01/2027'], ['ngay-hsd', T.nsx === 'ngay' && !ngay('ngay-hsd'), 'Anh/chị điền HSD đủ ngày/tháng/năm, ví dụ 05/07/2027'], ['ngay-hsd', T.nsx === 'ngay' && ngay('ngay-hsd') <= ngay('ngay-nsx'), 'HSD phải sau NSX, anh/chị xem lại giúp'], ['so-to', !t, 'Số tờ chưa đúng, đặt từ 5 đến 5.000 tờ'], ['ho-ten', !g('ho-ten'), 'Anh/chị điền tên người đặt'], ['sdt', !/^0\d{9}$/.test(sdt), 'Số điện thoại người đặt cần đủ 10 số'], ['dong-y', !$('dong-y').checked, 'Anh/chị đọc kỹ chữ trên tem rồi đánh dấu vào ô xác nhận']].find(x => x[1]);
    $('loi').textContent = loi ? loi[2] : ''; if (loi) return $(loi[0]).focus();
    // Bấm lại sau khi rớt mạng thì giữ nguyên mã, máy chủ nhận ra là một đơn
    const dauVet = JSON.stringify([T.kieu, T.co, T.mau, T.vi, T.to, ...dongNgay(), ...['t-ten', 't-tp', 't-dc', 't-dt', 'ho-ten'].map(g), sdt]);
    const n = new Date(), hai = x => ('0' + x).slice(-2), ma = dangCho?.vet === dauVet ? dangCho.ma : 'TD' + hai(n.getDate()) + hai(n.getMonth() + 1) + [...crypto.getRandomValues(new Uint8Array(4))].map(b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join(''); dangCho = { vet: dauVet, ma };
    const kc = T.kieu === 'tron' ? `tròn ${so(T.co)} cm` : T.kieu === 'ngang' ? 'ngang 10x7 cm' : 'đứng 7x10 cm';
    const tomTat = [`Tem ${kc}, mẫu ${T.mau}`, `${vn(T.to)} tờ A3 x ${t.moiTo} tem = ${vn(t.tem)} tem, ${vn(t.gia)}đ/tờ`, `Tên: ${g('t-ten')}`, `Loại: ${T.vi}`, `Thành phần: ${g('t-tp')}`, `Địa chỉ: ${g('t-dc')}`, `ĐT: ${g('t-dt')}`, ...dongNgay()].join('\n');
    if (parent === window) { $('loi').textContent = 'Trang này gửi đơn khi mở trong app chung'; return; }
    // Hình một con tem gửi về tiệm, INNHANH dàn lên khuôn A3
    dangGui(true);
    try {
      const v = await veTem(T.kieu, T.mau), k = document.createElement('canvas'); k.width = v.width; k.height = v.height; const c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.drawImage(v, 0, 0);
      const tep = k.toDataURL('image/jpeg', .95).split(',')[1], tem = { kieu: T.kieu, co: T.kieu === 'tron' ? T.co : 0, mau: T.mau, vi: T.vi, ten: g('t-ten'), tp: g('t-tp'), dc: g('t-dc'), dt: g('t-dt'), hsd: T.nsx === 'bao' ? +$('hsd').value : 0 };
      parent.postMessage({ nb: 'don', don: { ma, soTien: t.tong, ten: g('ho-ten'), sdt, ghiChu: '', tomTat, sauIn: [{ ten: 'Cắt bế', so: T.to, dv: 'tờ', xongLuc: null }] }, gui: { phieu: { ma, ten: g('ho-ten'), sdt, dongY: true, soTien: t.tong, tomTat, to: [{ ban: T.to, tem }] }, tep: [tep] } }, '*');
    } catch { dangGui(false); $('loi').textContent = 'Chưa tạo được hình tem, anh/chị bấm lại giúp.'; }
  });

  $('don-tem').addEventListener('input', () => { $('loi').textContent = ''; });
  // điện thoại: kéo xuống điền chữ vẫn thấy tem ở góc màn hình
  const hienNho = () => { $('nho').hidden = $('ve').getBoundingClientRect().bottom > 0 || $('so-to').getBoundingClientRect().top < innerHeight - 90; }; // tới phần số tờ và bảng giá thì cất đi cho khỏi che
  addEventListener('scroll', hienNho, { passive: true }); addEventListener('resize', hienNho); $('nho').onclick = () => $('ve').scrollIntoView({ block: 'start', behavior: 'smooth' });
  const hoa = document.querySelector('.canh-hoa'); hoa.innerHTML = Array.from({ length: 11 }, (_, i) => `<svg width="${14 + i * 7 % 11}" height="${14 + i * 7 % 11}" viewBox="-13 -13 26 26" style="left:${(i * 37 + 5) % 100}%;--lech:${(i % 2 ? 1 : -1) * (20 + i * 9)}px;animation-duration:${13 + i * 5 % 11}s;animation-delay:-${i * 2.7}s"><use href="#mai"/></svg>`).join('');
  dsMau(); tinh(); ve(); window.__tem = veTem; // dùng khi tạo lại hình nhỏ
}
