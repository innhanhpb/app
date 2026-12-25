// In hình (1 mặt, ghép nhiều hình) và Menu đơn (1 hoặc 2 mặt). Hai mục chung một khuôn, khác nhau ở MUC.
{
  const tien = n => Math.round(n).toLocaleString('vi-VN') + 'đ';
  const thoat = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const MB_TOI_DA = 40, HINH_TOI_DA = 60, G = GIA_IN.kho;
  const MUC = {
    'in-hinh': {
      ma: 'IH', ten: 'IN HÌNH ONLINE', khau: 'Hệ thống in hình tự động', khos: ['A6', 'A5', 'A4', 'A3', 'A6N'], goc: { kho: 'A6', kieu: 'phu', moiTo: 1, ep: 'khong' },
      nhan: 'image/*', nut: 'Chọn hình', bieu: BIEU.chonHinh, phu: 'Chọn nhiều hình một lúc được. Nên lấy hình gốc trong máy, hình tải từ Zalo hay bị mờ', mau: 'Nạp 5 hình mẫu để thử'
    },
    menu: {
      ma: 'MN', ten: 'MENU', khau: 'Có file thì gửi in ngay, chưa có thì chụp tờ giấy ghi món', khos: ['A4', 'A3'], goc: { kho: 'A4', kieu: 'vua', mat: 1, ep: 'khong' },
      nhan: 'image/*,.pdf,application/pdf', nut: 'Chọn file menu', bieu: BIEU.chonFile, phu: 'PDF hoặc hình. In 2 mặt thì chọn mặt trước rồi tới mặt sau', mau: 'Nạp menu mẫu 2 trang để thử'
    }
  };
  const cacMuc = {};

  const phanTram = n => Math.round(n * 100) + '%';
  const LECH_TOI_DA = .1; // hình lệch tỉ lệ giấy từ 10% trở lên thì cảnh báo

  /* Vùng chọn, dùng chung. Khách sửa trên bản nháp, bấm Xong mới lưu. */
  const hop = document.createElement('dialog');
  hop.className = 'cat-khung'; hop.setAttribute('aria-labelledby', 'ck-ten');
  hop.innerHTML = `<h2 id="ck-ten">Vùng chọn</h2><p id="ck-loi"></p>
<canvas class="keo-khung" tabindex="0" aria-label="Vùng chọn. Phím mũi tên để dời, phím cộng trừ để đổi cỡ"></canvas><p class="ck-bao" role="status"></p>
<div class="ba-nut"><button type="button" data-c="xoay">Xoay hình</button><button type="button" data-c="khung"></button><button type="button" data-c="lai">Chọn rộng nhất</button></div>
<button type="button" class="chinh" data-c="xong">Xong</button><button type="button" data-c="huy">Hủy</button>`;
  document.body.append(hop);
  const hc = hop.querySelector('canvas');
  let dang = null, keo = null;
  const theoGiay = () => dang.kieu === 'phu';
  const rongNhat = () => {
    const [iw, ih] = VeTo.coXoay(dang.h, dang.h.anh), het = { x: 0, y: 0, w: iw, h: ih };
    dang.v = theoGiay() ? VeTo.lotVao(het, VeTo.tiLeKhung(dang.h)) : het;
  };
  const veCat = () => {
    const { h, v } = dang, a = h.anh, [iw, ih] = VeTo.coXoay(h, a), x = hc.getContext('2d'), d = Math.max(iw, ih) / 100;
    if (hc.width !== iw || hc.height !== ih) { hc.width = iw; hc.height = ih; }
    x.fillStyle = '#fff'; x.fillRect(0, 0, iw, ih); VeTo.veXoay(x, h, a, 1);
    x.fillStyle = '#060d2ec0'; x.beginPath(); x.rect(0, 0, iw, ih); x.rect(v.x, v.y, v.w, v.h); x.fill('evenodd');
    x.strokeStyle = '#ffffffb0'; x.lineWidth = d * .3; x.beginPath();
    for (const i of [1, 2]) { x.moveTo(v.x + v.w * i / 3, v.y); x.lineTo(v.x + v.w * i / 3, v.y + v.h); x.moveTo(v.x, v.y + v.h * i / 3); x.lineTo(v.x + v.w, v.y + v.h * i / 3); }
    x.stroke();
    x.strokeStyle = '#f26200'; x.lineWidth = d * .8; x.strokeRect(v.x, v.y, v.w, v.h);
    x.fillStyle = '#f26200'; x.strokeStyle = '#fff'; x.lineWidth = d * .5;
    for (const i of [0, 1]) for (const j of [0, 1]) { x.beginPath(); x.arc(kep(v.x + v.w * i, d * 2.7, iw - d * 2.7), kep(v.y + v.h * j, d * 2.7, ih - d * 2.7), d * 2.4, 0, 7); x.fill(); x.stroke(); }
    hop.querySelector('[data-c=khung]').textContent = h.dung ? 'Đổi giấy nằm' : 'Đổi giấy đứng';
    hop.querySelector('.ck-bao').textContent = `Đang chọn ${phanTram(v.w * v.h / iw / ih)} hình`;
  };
  function moCat(h, kieu, xong) {
    const nhap = { ...h };
    dang = { goc: h, h: nhap, kieu, xong };
    // phủ kín thì vùng chọn luôn đúng khổ giấy; giữ nguyên thì chọn tự do, cả vùng đều được in
    hop.querySelector('#ck-loi').textContent = 'Kéo khung cam tới phần muốn in, kéo góc để đổi cỡ. ' + (kieu === 'phu' ? 'Đang phủ kín giấy nên vùng chọn luôn đúng khổ giấy.' : 'Cả vùng chọn sẽ được in, không mất phần nào trong đó.');
    hop.querySelector('[data-c=khung]').hidden = kieu !== 'phu';
    dang.v = VeTo.vungIn(nhap, kieu);
    hop.showModal(); veCat();
  }
  const kep = (n, a, b) => Math.max(a, Math.min(b, n));
  function doi(dx, dy) { const { v } = dang; v.x = kep(v.x + dx, 0, hc.width - v.w); v.y = kep(v.y + dy, 0, hc.height - v.h); }
  // Kéo góc tới (px, py), góc đối diện (nx, ny) đứng yên
  function keoGoc(px, py, nx, ny) {
    const nho = Math.max(hc.width, hc.height) * .08, sx = px < nx ? -1 : 1, sy = py < ny ? -1 : 1;
    const maxW = sx < 0 ? nx : hc.width - nx, maxH = sy < 0 ? ny : hc.height - ny;
    let w = kep(Math.abs(px - nx), Math.min(nho, maxW), maxW), h = kep(Math.abs(py - ny), Math.min(nho, maxH), maxH);
    if (theoGiay()) { const r = VeTo.tiLeKhung(dang.h); w = Math.min(Math.max(w, h * r), maxW, maxH * r); h = w / r; }
    dang.v = { x: sx < 0 ? nx - w : nx, y: sy < 0 ? ny - h : ny, w, h };
  }
  const diem = e => { const b = hc.getBoundingClientRect(); return [(e.clientX - b.left) * hc.width / b.width, (e.clientY - b.top) * hc.height / b.height, hc.width / b.width]; };
  hc.onpointerdown = e => {
    const [px, py, ti] = diem(e), { v } = dang;
    let gan = 30 * ti;
    keo = { x: px, y: py };
    for (const i of [0, 1]) for (const j of [0, 1]) {
      const d = Math.hypot(px - v.x - v.w * i, py - v.y - v.h * j);
      if (d < gan) { gan = d; keo = { goc: [v.x + v.w * (1 - i), v.y + v.h * (1 - j)] }; }
    }
    hc.setPointerCapture(e.pointerId);
  };
  hc.onpointermove = e => {
    if (!keo) return;
    const [px, py] = diem(e);
    if (keo.goc) keoGoc(px, py, ...keo.goc); else { doi(px - keo.x, py - keo.y); keo = { x: px, y: py }; }
    veCat();
  };
  hc.onpointerup = hc.onpointercancel = () => { keo = null; };
  hc.onkeydown = e => {
    const b = Math.max(hc.width, hc.height) * .02, m = { ArrowLeft: [-b, 0], ArrowRight: [b, 0], ArrowUp: [0, -b], ArrowDown: [0, b] }[e.key], { v } = dang;
    if (m) doi(...m);
    else if ('+=-'.includes(e.key)) { const t = e.key === '-' ? .95 : 1.05; keoGoc(v.x + v.w * t, v.y + v.h * t, v.x, v.y); }
    else return;
    e.preventDefault(); veCat();
  };
  hop.onclick = e => {
    const c = e.target.dataset.c, h = dang?.h;
    if (e.target === hop || c === 'huy') return hop.close();
    if (!c) return;
    if (c === 'xong') {
      const { v, goc, xong } = dang, [iw, ih] = VeTo.coXoay(h, h.anh);
      const doi = h.xoay !== goc.xoay || h.dung !== goc.dung, het = v.w > iw * .995 && v.h > ih * .995;
      goc.vung = { ...(doi ? { phu: null, vua: null } : goc.vung), [dang.kieu]: het ? null : { x: v.x / iw, y: v.y / ih, w: v.w / iw, h: v.h / ih } };
      goc.xoay = h.xoay;
      goc.dung = dang.kieu === 'phu' ? h.dung : v.h >= v.w; // giữ nguyên thì giấy xoay theo chiều vùng chọn
      hop.close(); return xong();
    }
    if (c === 'xoay') { h.xoay = (h.xoay + 1) % 4; h.dung = !h.dung; }
    if (c === 'khung') h.dung = !h.dung;
    rongNhat(); veCat();
  };
  hop.onclose = () => { dang = keo = null; };

  /* Hình minh họa hai cách canh: trái là phần bị mất, phải là viền trắng */
  let gachDo;
  function gach(mau) {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = c.height = 14; x.strokeStyle = mau; x.lineWidth = 4;
    x.beginPath(); x.moveTo(-4, 18); x.lineTo(18, -4); x.moveTo(-4, 4); x.lineTo(4, -4); x.moveTo(10, 18); x.lineTo(18, 10); x.stroke();
    return c;
  }
  function veCanh(c, h, kieu) {
    const x = c.getContext('2d'), a = h.nho, R = VeTo.tiLeKhung(h), W = c.width = 460, H = c.height = 330;
    const pw = Math.min(300, 236 * R), ph = pw / R, v = VeTo.vungIn(h, 'vua', a), r = v.w / v.h;
    const nhan = (t, cx, cy, mau) => {
      x.font = '800 40px Be Vietnam Pro,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const w = x.measureText(t).width + 22; cx = kep(cx, w / 2 + 2, W - w / 2 - 2); cy = kep(cy, 28, H - 28);
      x.fillStyle = mau; x.beginPath(); x.roundRect(cx - w / 2, cy - 26, w, 52, 12); x.fill(); x.fillStyle = '#fff'; x.fillText(t, cx, cy + 1);
    };
    // khung hình nằm trong (phủ kín thì lớn hơn giấy, giữ nguyên thì nhỏ hơn)
    const to = kieu === 'phu' ? Math.max(pw / v.w, ph / v.h) : Math.min(pw / v.w, ph / v.h);
    const co = kieu === 'phu' ? Math.min(1, (W - 8) / (v.w * to), (H - 8) / (v.h * to)) : 1; // hình quá dài thì thu cả hai cho vừa ô
    const s = to * co, gw = pw * co, gh = ph * co, iw = v.w * s, ih = v.h * s, gx = (W - gw) / 2, gy = (H - gh) / 2, ix = (W - iw) / 2, iy = (H - ih) / 2;
    x.save(); x.shadowColor = '#0a1a5c55'; x.shadowBlur = 14; x.shadowOffsetY = 4; x.fillStyle = '#fff'; x.fillRect(gx, gy, gw, gh); x.restore();
    x.save(); x.beginPath(); x.rect(ix, iy, iw, ih); x.clip(); x.translate(ix - v.x * s, iy - v.y * s); VeTo.veXoay(x, h, a, s); x.restore();
    const mat = VeTo.lech(h), doc = r > R; // doc: thừa hai bên trái phải
    x.beginPath();
    if (kieu === 'phu') { x.rect(ix, iy, iw, ih); x.rect(gx, gy, gw, gh); } else { x.rect(gx, gy, gw, gh); x.rect(ix, iy, iw, ih); }
    if (kieu === 'phu') { x.fillStyle = '#ffffffa8'; x.fill('evenodd'); x.fillStyle = x.createPattern(gachDo ??= gach('#d3202099'), 'repeat'); x.fill('evenodd'); }
    x.strokeStyle = '#0a1a5c'; x.lineWidth = 4; x.strokeRect(gx, gy, gw, gh);
    if (mat < .005) return;
    // nhãn đặt lệch một góc để còn thấy phần gạch đỏ hoặc viền trắng
    if (kieu === 'phu') {
      if (doc) for (const cx of [(ix + gx) / 2, (ix + iw + gx + gw) / 2]) nhan('Mất', cx, gy + gh - 20, '#c41616');
      else for (const cy of [(iy + gy) / 2, (iy + ih + gy + gh) / 2]) nhan('Mất', gx + 50, cy, '#c41616');
    } else if (doc) nhan('Viền trắng', W / 2, gy + gh + 6, '#1d4ed8');
    else nhan('Viền trắng', W / 2, H - 28, '#1d4ed8');
  }
  // Nhắc tỉ lệ hình ở mục chọn hình. Các khổ A cùng một tỉ lệ nên hợp một khổ là hợp hết.
  function nhacTiLe() {
    const o = [['3 : 4', 'Máy ảnh điện thoại', 3, 4], ['2 : 3', 'Máy ảnh cơ', 2, 3], ['9 : 16', 'Chụp toàn màn hình', 9, 16], ['1 : 1', 'Hình vuông', 1, 1]].map(([ten, noi, a, b]) => {
      const R = 1 / VeTo.TI, mat = 1 - Math.min(a / b / R, R / (a / b)), cao = Math.min(58, 50 * b / a), rong = cao * a / b, gw = Math.min(rong, cao * R), gh = gw / R, hop = mat < LECH_TOI_DA;
      const g = (x, y, w, h) => w < .5 || h < .5 ? '' : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e04848"/>`, x0 = 32 - rong / 2, y0 = 32 - cao / 2, x1 = 32 - gw / 2, y1 = 32 - gh / 2;
      return `<li class="${hop ? 'hop' : 'can-cat'}"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="${x0}" y="${y0}" width="${rong}" height="${cao}" fill="#a9cdf7"/>${g(x0, y0, x1 - x0, cao)}${g(x1 + gw, y0, x1 - x0, cao)}${g(x1, y0, gw, y1 - y0)}${g(x1, y1 + gh, gw, y1 - y0)}<rect x="${x1}" y="${y1}" width="${gw}" height="${gh}" fill="none" stroke="#0a1a5c" stroke-width="3"/></svg><span><b>Hình ${ten}</b><small>${noi}</small><em>${hop ? `Hợp giấy, chỉ mất ${phanTram(mat)}` : `Mất ${phanTram(mat)}, nên chọn vùng in`}</em></span></li>`;
    });
    return `<div class="ti-le"><h3>Hình nào hợp khổ A6, A5, A4, A3?</h3><p>Bốn khổ này cùng tỉ lệ 1 : 1,41, hình hợp một khổ là hợp hết. Khung xanh là tờ giấy, phần đỏ là phần bị mất khi in phủ kín.</p><ul>${o.join('')}</ul></div>`;
  }
  let viDu;

  function dung(id) {
    const m = MUC[id], laMenu = id === 'menu', goc = document.getElementById(id), $ = t => document.getElementById(`${id}-${t}`);
    const k = { ...m.goc };
    let ds = [], hen = [], cacGhep = []; // cacGhep: các tờ khách tự xếp, dùng khi k.moiTo là 0

    const nhom = (ten, nhan, muc) => `<div class="nhom"><div class="nhan" id="${id}-n-${ten}">${nhan}</div><div role="radiogroup" aria-labelledby="${id}-n-${ten}">${muc.map(([v, t, s, bieu = '']) =>
      `<label><input type="radio" name="${id}-${ten}" data-o="${ten}" value="${v}"${String(k[ten]) === String(v) ? ' checked' : ''}><span>${bieu}${t}${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div></div>`;

    goc.innerHTML = `<header class="dau"><div class="gioi-thieu co-may-in"><div><h1>${m.ten}</h1><p class="khau-hieu">${m.khau}</p></div>${BIEU.mayIn}</div></header>
<main>
<div id="${id}-buoc-dat" class="ca-hang" style="display:grid;gap:16px;min-width:0">
<section class="o"><h2><span class="so">1</span>${laMenu ? 'Gửi file hoặc làm menu mới' : m.nut}</h2>
${laMenu ? '<div class="hai-nut">' : ''}<label class="tai-anh"><input type="file" id="${id}-tep" accept="${m.nhan}" multiple>${m.bieu}<b>${m.nut}</b><small>${m.phu}</small></label>
${laMenu ? `<button type="button" class="tai-anh" id="${id}-mo-tao" aria-expanded="false" aria-controls="${id}-tao">${BIEU.tuGiay}<b>Làm menu từ giấy ghi món</b><small>Chụp tờ giấy, chọn ngành nghề và màu. Mẫu tiện lợi, thêm <span id="${id}-phi-lam"></span></small></button></div><div id="${id}-tao" class="tao-menu" hidden></div>` : ''}
<p id="${id}-loi-tep" class="loi" role="alert" style="white-space:pre-line"></p>
${laMenu ? '' : `<div id="${id}-ds" class="ds-hinh"></div>${nhacTiLe()}`}</section>
<section class="o"><h2><span class="so">2</span>Chọn kiểu in</h2><div id="${id}-kieu"></div>
${laMenu ? '' : `<div id="${id}-mo-ghep" class="mo-ghep" hidden><p>Anh/chị tự đặt hình lên tờ giấy, to nhỏ tùy ý, chỗ còn lại để trắng.</p><button type="button" class="chinh" id="${id}-nut-ghep"></button></div>`}
<div class="nhom canh-hinh" id="${id}-canh"><div class="nhan" id="${id}-n-canh">Canh hình vào giấy</div><p class="nho" id="${id}-canh-vd"></p><div role="radiogroup" aria-labelledby="${id}-n-canh">${[['phu', 'Phủ kín giấy'], ['vua', laMenu ? 'Giữ nguyên menu' : 'Giữ nguyên hình']].map(([v, t]) => `<label><input type="radio" name="${id}-kieu" data-o="kieu" value="${v}"><span><canvas data-canh="${v}" aria-hidden="true"></canvas>${t}<small data-mat="${v}"></small></span></label>`).join('')}</div></div>
<details class="nut-gia"><summary>Xem bảng giá</summary><div class="bang-gia" id="${id}-bang"></div></details></section>
<section class="o" id="${id}-o-to" hidden><h2><span class="so">3</span>${laMenu ? 'Xem menu sẽ in' : 'Xem tờ sẽ in'}</h2>${laMenu ? `<div id="${id}-ds" class="ds-hinh"></div>` : `<p class="nho" id="${id}-trong"></p><div id="${id}-cac-to" class="cac-to"></div><button type="button" id="${id}-them-to" style="width:100%;margin-top:14px" hidden>Thêm một tờ ghép khác</button>`}</section>
<section class="o" id="${id}-o-tien" hidden><h2><span class="so">4</span>Tiền in</h2><table class="tien"><tbody id="${id}-tien"></tbody></table></section>
<section class="o thu-gia"><h2>Khung cho chủ tiệm thử</h2><p>Khách sẽ không thấy khung này. Sửa giá ở đây để thử, tải lại trang là về giá cũ.</p>
<button type="button" id="${id}-mau" style="width:100%;margin:8px 0">${m.mau}</button>${laMenu ? `<button type="button" id="${id}-mau-giay" style="width:100%;margin:0 0 8px">Nạp 13 món mẫu vào phần làm menu từ giấy</button>` : ''}<div id="${id}-gia"></div></section>
<section class="o" id="${id}-o-tt" hidden><h2><span class="so">5</span>Thông tin nhận hàng</h2>
<label>Họ tên <input id="${id}-ho-ten" autocomplete="name"></label>
<label>Số điện thoại / Zalo <input id="${id}-sdt" inputmode="tel" autocomplete="tel"></label>
<label>Dặn thêm cho tiệm <textarea id="${id}-ghi-chu" rows="2"></textarea></label>
<p id="${id}-loi" class="loi" role="alert"></p><button type="button" id="${id}-xem-lai" class="chinh">Xem lại đơn</button></section>
</div>
<section class="o ca-hang" id="${id}-buoc-lai" hidden><h2 tabindex="-1"><span class="so">6</span>Xem lại đơn</h2>
<div id="${id}-lai-to" class="cac-to" style="margin-bottom:16px"></div><p id="${id}-lai-lech" class="lech" hidden></p><div id="${id}-tom-tat" class="tom-tat"></div>
<label><input type="checkbox" id="${id}-dong-y"> Tôi đã xem kỹ hình, khổ giấy và số tiền</label>
<p id="${id}-loi-gui" class="loi" role="alert"></p><button type="button" id="${id}-xac-nhan" class="chinh" disabled>Đặt in</button><button type="button" id="${id}-sua" style="width:100%;margin-top:10px">Quay lại sửa</button></section>
<section class="o ca-hang" id="${id}-buoc-xong" hidden><h2 tabindex="-1"><span class="so">7</span>Theo dõi đơn</h2>
<p class="xem-thu o-trong"><b>Đơn giả.</b> Đừng chuyển tiền. Trạng thái tự đổi sau vài giây.</p>
<div class="o-qr">Mã QR đúng số tiền sẽ hiện ở đây khi chạy thật</div>
<p style="text-align:center">Số tiền: <b id="${id}-q-tien"></b><br>Nội dung: <b id="${id}-q-ma"></b></p>
<ul class="dong-tt" id="${id}-tt" aria-live="polite"><li>Đã nhận đơn, chờ tiền</li><li>Tiệm đã nhận tiền</li><li>Đang in</li><li>Xong, mời anh/chị tới lấy</li></ul>
<details open><summary>Tiệm sẽ nhận lệnh in thế này</summary><div id="${id}-phieu" class="tom-tat"></div></details>
<button type="button" id="${id}-moi" style="width:100%;margin-top:10px">Đặt đơn khác</button></section>
</main>
<div class="day-tong" id="${id}-day" hidden><div><span><small id="${id}-d-to"></small><b id="${id}-d-tien" aria-live="polite"></b></span><button type="button" id="${id}-d-nut" class="chinh">Đặt in</button></div></div>`;

    /* Hình thành các tờ in */
    const ep = () => k.ep === 'co';
    const tuGhep = () => k.moiTo === 0;
    function cacTo() {
      if (laMenu) {
        const ra = [];
        for (let i = 0; i < ds.length; i += k.mat) {
          const hinh = ds.slice(i, i + k.mat);
          ra.push({ hinh, soHinh: 1, soO: 1, haiMat: hinh.length > 1, ban: hinh[0].ban, kho: hinh[0].kho || k.kho, ep: ep() });
        }
        return ra;
      }
      if (tuGhep()) return cacGhep.filter(t => t.o.length).map(t => ({ tu: t, hinh: t.o.map(e => e.h), soHinh: t.o.length, ban: t.ban, kho: k.kho, ep: ep() }));
      if (k.moiTo > 1) return chiaTo(ds, k.moiTo).map(t => ({ ...t, soHinh: t.hinh.length, soO: k.moiTo, kho: k.kho, ep: ep() }));
      return ds.map(h => ({ hinh: [h], soHinh: 1, soO: 1, ban: h.ban, kho: h.kho || k.kho, ep: ep() }));
    }

    const coLamMenu = () => ds.some(h => daTao.includes(h));
    const tinhDon = ts => tienDon(ts, GIA_IN, coLamMenu() ? 1 : 0);
    function veBang() { // bảng giá, tô dòng khổ đang chọn
      $('bang').innerHTML = `<table class="gia"><thead><tr><th>Khổ giấy</th><th>In 1 tờ</th>${laMenu ? '<th>Thêm mặt sau</th>' : ''}<th>Ép plastic</th></tr></thead><tbody>${m.khos.map(x => `<tr${x === k.kho ? ' class="dang"' : ''}><td>${G[x].ten}</td><td>${tien(G[x].in)}</td>${laMenu ? `<td>+${tien(G[x].mat2)}</td>` : ''}<td>+${tien(G[x].ep)}</td></tr>`).join('')}</tbody></table>`
        + (laMenu ? `<p>Làm menu từ giấy ghi món: thêm ${tien(GIA_IN.lamMenu)} một menu, in mấy tờ cũng chỉ tính một lần.</p>` : `<p>Ghép nhiều hình trên một tờ: thêm ${tien(GIA_IN.ghep)} mỗi hình${GIA_IN.mienHinhDau ? ', tính từ hình thứ 2' : ''}. Mỗi hình nhỏ nhất cỡ A7.</p>`);
    }
    function veKieu() {
      veBang();
      if (laMenu) $('phi-lam').textContent = tien(GIA_IN.lamMenu);
      const g = m.khos.map(x => [x, x === 'A6N' ? 'A6 in nhiệt' : x, (x === 'A6N' ? 'siêu chất lượng, ' : '') + tien(G[x].in), BIEU.kho[x]]);
      const o = [1, 2, 4, 8, 16], nho = { A6: ['A6', 'A7'], A6N: ['A6', 'A7'], A5: ['A5', 'A6', 'A7'], A4: ['A4', 'A5', 'A6', 'A7'], A3: ['A3', 'A4', 'A5', 'A6', 'A7'] }[k.kho];
      $('kieu').innerHTML = nhom('kho', 'Khổ giấy', g)
        + (laMenu ? nhom('mat', 'Số mặt', [[1, '1 mặt', 'giá gốc', BIEU.mat[1]], [2, '2 mặt', `thêm ${tien(G[k.kho].mat2)}/tờ`, BIEU.mat[2]]])
          : nhom('moiTo', 'Số hình trên một tờ', o.filter(n => n <= G[k.kho].toiDa).map((n, i) => [n, n === 1 ? '1 hình' : `Ghép ${n} hình`, n === 1 ? 'nguyên tờ' : `mỗi hình cỡ ${nho[i]}`, BIEU.oHinh(n)]).concat([[0, 'Tự ghép hình', 'to nhỏ tùy ý, chừa trắng được', BIEU.tuXep]])))
        + nhom('ep', 'Ép plastic', [['khong', 'Không ép', 'giấy thường', BIEU.ep.khong], ['co', 'Ép plastic', `thêm ${tien(G[k.kho].ep)}/tờ`, BIEU.ep.co]]);
      goc.querySelectorAll(`[name=${id}-kieu]`).forEach(i => { i.checked = i.value === k.kieu; });
    }
    const chonKho = h => `<select data-kho aria-label="Khổ giấy riêng">${[['', `Khổ chung (${G[k.kho].ten})`], ...m.khos.map(x => [x, `Riêng khổ ${G[x].ten}`])].map(([v, t]) => `<option value="${v}"${h.kho === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
    function veDs() {
      const buoc = laMenu ? k.mat : 1, ra = [];
      for (let i = 0; i < ds.length; i += buoc) {
        const h = ds[i], hai = buoc === 2, sau = ds[i + 1];
        const mat = (p, ten) => `<figure><button type="button" data-chinh="${p.id}" aria-label="Chọn vùng in ${thoat(ten || p.ten)}"><canvas data-h="${p.id}"></canvas></button>${ten ? `<figcaption>${ten}</figcaption>` : ''}</figure>`;
        ra.push(`<article class="mot-hinh${hai ? ' menu-2m' : ''}" data-id="${h.id}"><div class="mat">${mat(h, hai ? 'Mặt trước' : '')}${hai ? sau ? mat(sau, 'Mặt sau') : '<figure><div class="thieu">Chưa có mặt sau. Đang tính 1 mặt, chọn thêm file để có mặt sau.</div></figure>' : ''}</div>
<div class="dk"><h3>${laMenu ? `Mẫu ${i / buoc + 1}: ` : ''}${thoat(h.ten)}</h3><p class="lech" hidden></p><p class="mo-anh"></p>
${tuGhep() ? '' : `<div class="dem" role="group" aria-label="Số ${k.moiTo > 1 ? 'lần lặp hình' : 'tờ'}"><button type="button" data-ban="-1" aria-label="Bớt một">−</button><input type="number" data-so min="1" max="999" value="${h.ban}" aria-label="${k.moiTo > 1 ? 'Số lần lặp' : 'Số tờ'}"><button type="button" data-ban="1" aria-label="Thêm một">+</button></div>`}
${k.moiTo === 1 || laMenu ? chonKho(h) : ''}
<div class="hang-nut"><button type="button" data-chinh="${h.id}">${hai && sau ? 'Vùng chọn mặt trước' : 'Vùng chọn'}</button>${hai && sau ? '<button type="button" data-doi>Đổi mặt</button>' : ''}<button type="button" class="xoa" data-xoa>Bỏ</button></div></div></article>`);
      }
      $('ds').innerHTML = ra.join('');
      capNhat();
    }
    const toHinh = (t, coGia, nut) => `<figure class="to">${t.hinh.slice(0, laMenu ? 2 : 1).map(() => '<div><canvas></canvas></div>').join('')}<figcaption><b>${G[t.kho].ten}${t.ban > 1 ? ` × ${t.ban} tờ` : ''}</b>${t.soHinh > 1 ? `Ghép ${t.soHinh} hình<br>` : ''}${coGia ? tien(tienTo(t).tong) + '/tờ' : ''}</figcaption>${t.tu && nut ? `<div class="nut-to" data-to="${t.tu.id}"><button type="button" data-t="sua">Sửa</button><button type="button" data-t="-1" aria-label="Bớt một tờ">−</button><button type="button" data-t="1" aria-label="Thêm một tờ">+</button><button type="button" data-t="bo" class="xoa">Bỏ</button></div>` : ''}</figure>`;
    function veCacTo(el, ts, nut) {
      el.innerHTML = ts.map(t => toHinh(t, true, nut)).join('');
      [...el.children].forEach((f, i) => f.querySelectorAll('canvas').forEach((c, j) => ts[i].tu ? GhepTuDo.ve(c, ts[i].tu, ts[i].kho, 380) : VeTo.veTo(c, laMenu ? [ts[i].hinh[j]] : ts[i].hinh, ts[i].soO, k.kieu, 380)));
    }
    function capNhat() {
      const ts = cacTo(), t = tinhDon(ts);
      $('ds').querySelectorAll('canvas[data-h]').forEach(c => { const h = ds.find(x => x.id == c.dataset.h); VeTo.veTo(c, [h], 1, k.kieu, 380); });
      $('ds').querySelectorAll('.mot-hinh').forEach(a => {
        const h = ds.find(x => x.id == a.dataset.id);
        const xet = ds.slice(ds.indexOf(h), ds.indexOf(h) + (k.mat || 1)).map(p => VeTo.lech(p, k.kieu)), l = Math.max(...xet), lo = a.querySelector('.lech');
        lo.hidden = tuGhep() || l < LECH_TOI_DA;
        lo.innerHTML = lo.hidden ? '' : `<b>${xet.length > 1 ? (xet[0] === l ? 'Mặt trước' : 'Mặt sau') : laMenu ? 'Menu' : 'Hình'} lệch ${phanTram(l)} so với khổ giấy.</b> ${k.kieu === 'phu' ? `In phủ kín sẽ mất ${phanTram(l)} hình` : `Tờ in sẽ có ${phanTram(l)} viền trắng`}. Bấm Vùng chọn để tự chọn phần muốn in.`;
        a.classList.toggle('co-lech', !lo.hidden);
const tt = a.querySelector('.mo-anh'), net = kho => VeTo.doNet(h, kho, 1, k.kieu) >= 110, netToi = ['A3', 'A4', 'A5', 'A6'].find(net);
        // tự ghép thì cỡ in tùy khách kéo, trình ghép báo riêng từng hình
        const dang = k.moiTo > 1 ? VeTo.doNet(h, k.kho, k.moiTo, k.kieu) >= 110 : tuGhep() || net(h.kho || k.kho);
        tt.classList.toggle('hop', dang);
        tt.textContent = h.pdf ? '' : (l < LECH_TOI_DA && !laMenu ? 'Tỉ lệ hợp cả bốn khổ. ' : '')
          + (!dang ? 'Hình nhỏ, in cỡ đang chọn có thể bị mờ. ' : '') + (netToi ? `Đủ nét tới khổ ${netToi}.` : 'Khổ A6 cũng dễ bị mờ.');
      });
      if (!laMenu) {
        veCacTo($('cac-to'), ts, true);
        const chuaDat = ds.filter(h => !cacGhep.some(t => t.o.some(e => e.h === h))).length;
        $('mo-ghep').hidden = !tuGhep(); $('canh').hidden = tuGhep();
        $('nut-ghep').textContent = !ds.length ? 'Chọn hình để bắt đầu ghép' : cacGhep.length ? 'Mở trình ghép hình' : 'Ghép tờ đầu tiên';
        $('them-to').hidden = !tuGhep();
        if (tuGhep()) $('trong').textContent = (ts.length ? 'Bấm Sửa để tự kéo, phóng, xoay từng hình.' : 'Chưa có tờ nào.') + (chuaDat && ts.length ? ` Còn ${chuaDat} hình chưa đặt lên tờ nào.` : '');
        const thieu = tuGhep() ? 0 : ts.reduce((s, x) => s + (x.soO - x.soHinh) * x.ban, 0);
        if (!tuGhep()) $('trong').textContent = thieu ? `Còn ${thieu} ô trống. Chọn thêm hình hoặc bấm + ở hình muốn lặp lại cho đầy tờ.` : '';
      }
      veHaiCanh();
      $('tien').innerHTML = t.dong.map(o => `<tr><td>${o.ten}<small>${o.so.toLocaleString('vi-VN')} ${o.dv}</small></td><td>${tien(o.tien)}</td></tr>`).join('') + `<tr class="cong"><td>Tổng cộng</td><td>${tien(t.tong)}</td></tr>`;
      // Thanh giá nổi luôn hiện: chưa có hình thì báo giá một tờ, có hình thì báo tổng tiền
      $('d-to').textContent = ds.length ? t.to.toLocaleString('vi-VN') + ' tờ' : 'Giá mỗi tờ';
      $('d-tien').textContent = tien(ds.length ? t.tong : tienTo({ kho: k.kho, soHinh: k.moiTo || 1, haiMat: k.mat === 2, ep: ep() }).tong);
      $('d-nut').textContent = ds.length ? 'Đặt in' : m.nut;
      for (const x of ['o-to', 'o-tien', 'o-tt']) $(x).hidden = !ds.length;
      $('day').hidden = $('buoc-dat').hidden;
    }
    // Lấy hình lệch nhiều nhất của khách làm ví dụ; chưa có hoặc đều vừa giấy thì dùng hình mẫu
    function veHaiCanh() {
      const h = ds.map(VeTo.nguyen).reduce((a, b) => !a || VeTo.lech(b) > VeTo.lech(a) ? b : a, null), dung = h && VeTo.lech(h) >= .02 ? h : viDu ??= hinhViDu(), l = VeTo.lech(dung);
      $('canh-vd').textContent = dung === h ? `Xem trên ${laMenu ? 'menu' : 'hình'} của anh/chị: ${h.ten}` : ds.length ? 'Hình của anh/chị vừa khổ giấy, chọn cách nào cũng như nhau. Dưới đây là ví dụ.' : 'Ví dụ với một tấm hình chụp ngang.';
      goc.querySelectorAll('[data-canh]').forEach(c => veCanh(c, dung, c.dataset.canh));
      goc.querySelector('[data-mat=phu]').textContent = `Mất ${phanTram(l)} hình, không có viền`;
      goc.querySelector('[data-mat=vua]').textContent = `Đủ cả hình, ${phanTram(l)} là viền trắng`;
    }

    /* Nhận file */
    async function nhan(files) {
      const loi = [];
      $('loi-tep').textContent = files.length > 3 ? 'Đang mở hình...' : '';
      for (const f of files) {
        const con = HINH_TOI_DA - ds.length, pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
        if (con < 1) { loi.push(`Mỗi đơn nhận nhiều nhất ${HINH_TOI_DA} hình. Anh/chị đặt thêm đơn khác giúp.`); break; }
        if (f.size > MB_TOI_DA * 1048576) { loi.push(`${f.name}: nặng hơn ${MB_TOI_DA} MB, anh/chị gửi qua Zalo tiệm giúp.`); continue; }
        try {
          if (pdf && laMenu) ds.push(...await VeTo.docPdf(f, con));
          else if (pdf) loi.push(`${f.name}: mục này chỉ nhận hình. File PDF anh/chị gửi ở mục Menu hoặc Photo.`);
          else ds.push(await VeTo.docHinh(f));
        } catch (e) {
          loi.push(e.nhieuTrang ? `${f.name}: có ${e.nhieuTrang} trang, nhiều hơn ${con} trang còn nhận được.` : e.name === 'PasswordException' ? `${f.name}: file có mật khẩu. Anh/chị gỡ mật khẩu rồi gửi lại.` : `${f.name}: không mở được file này. Anh/chị thử hình JPG hoặc PNG${laMenu ? ', hoặc PDF' : ''}.`);
        }
      }
      $('loi-tep').textContent = loi.join('\n');
      if (tuGhep() && !cacGhep.length) cacGhep = GhepTuDo.chia(ds, k.kho);
      veDs();
    }
    $('tep').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; await nhan(f); };
    $('mau').onclick = async () => { await document.fonts.ready; ds.push(...(laMenu ? menuMau() : hinhMau())); if (laMenu) { k.mat = 2; veKieu(); } if (tuGhep() && !cacGhep.length) cacGhep = GhepTuDo.chia(ds, k.kho); veDs(); };

    /* Làm menu từ giấy ghi món */
    let tao = null, daTao = [];
    if (laMenu) {
      tao = TaoMenu($('tao'), trang => { // các trang menu vừa làm thay cho lần làm trước
        const cu = ds.findIndex(h => daTao.includes(h));
        ds = ds.filter(h => !daTao.includes(h));
        daTao = trang.map(t => VeTo.tamHinh(t.c, t.c.width, t.c.height, t.ten, true));
        ds.splice(cu < 0 ? ds.length : cu, 0, ...daTao);
        if (daTao.length > 1) k.mat = 2;
        veKieu(); veDs(); $('o-to').scrollIntoView();
      });
      $('mo-tao').onclick = e => { const mo = $('tao').hidden; $('tao').hidden = !mo; e.currentTarget.setAttribute('aria-expanded', mo); if (mo) tao.ve(); };
      $('mau-giay').onclick = () => { if ($('tao').hidden) $('mo-tao').click(); tao.mau(); $('tao').scrollIntoView(); };
    }

    /* Bấm và chọn */
    $('buoc-dat').addEventListener('change', e => {
      const o = e.target.dataset.o;
      if (!o) return;
      const khoCu = k.kho;
      k[o] = ['mat', 'moiTo'].includes(o) ? +e.target.value : e.target.value;
      if (k.kho !== khoCu) cacGhep = GhepTuDo.doiKho(cacGhep, khoCu, k.kho);
      if (o === 'moiTo' && tuGhep() && !cacGhep.length) cacGhep = GhepTuDo.chia(ds, k.kho);
      if (k.moiTo > G[k.kho].toiDa) k.moiTo = G[k.kho].toiDa;
      veKieu(); $('buoc-dat').querySelector(`[data-o=${o}]:checked`).focus({ preventScroll: true });
      veDs();
    });
    const cua = e => ds.find(h => h.id == e.target.closest('.mot-hinh')?.dataset.id);
    $('ds').addEventListener('click', e => {
      const b = e.target.closest('button'), h = cua(e);
      if (!b || !h) return;
      const i = ds.indexOf(h);
      if (b.dataset.chinh) moCat(ds.find(x => x.id == b.dataset.chinh), k.kieu, capNhat);
      else if (b.dataset.ban) { h.ban = Math.max(1, Math.min(999, h.ban + +b.dataset.ban)); b.parentNode.querySelector('input').value = h.ban; capNhat(); }
      else if ('xoa' in b.dataset) { ds.splice(i, k.mat || 1); for (const t of cacGhep) t.o = t.o.filter(e => e.h !== h); cacGhep = cacGhep.filter(t => t.o.length); veDs(); }
      else if ('doi' in b.dataset) { const s = ds[i + 1];[h.ban, s.ban, h.kho, s.kho] = [s.ban, h.ban, s.kho, h.kho]; ds[i] = s; ds[i + 1] = h; veDs(); }
    });
    $('ds').addEventListener('change', e => {
      const h = cua(e);
      if (!h) return;
      if ('so' in e.target.dataset) e.target.value = h.ban = Math.max(1, Math.min(999, Math.floor(+e.target.value) || 1));
      if ('kho' in e.target.dataset) h.kho = e.target.value;
      capNhat();
    });

    /* Tự ghép hình */
    if (!laMenu) {
      const moGhep = to => GhepTuDo.mo({
        to, kho: k.kho, hinh: ds, cat: (h, xong) => moCat(h, 'vua', () => { veDs(); xong(); }),
        gia: n => tien(tienTo({ kho: k.kho, soHinh: n || 1, ep: ep() }).tong) + '/tờ',
        xong: t => { const i = cacGhep.findIndex(x => x.id === t.id); if (i < 0) cacGhep.push(t); else cacGhep[i] = t; veDs(); }
      });
      const themTo = () => { // tờ mới lấy sẵn các hình chưa đặt
        const con = ds.filter(h => !cacGhep.some(t => t.o.some(e => e.h === h)));
        moGhep(GhepTuDo.toMoi(con.slice(0, G[k.kho].toiDa), k.kho));
      };
      $('nut-ghep').onclick = () => !ds.length ? $('tep').click() : cacGhep.length ? moGhep(cacGhep[0]) : themTo();
      $('them-to').onclick = themTo;
      $('cac-to').addEventListener('click', e => {
        const b = e.target.closest('[data-t]'), t = b && cacGhep.find(x => x.id == b.parentNode.dataset.to);
        if (!t) return;
        if (b.dataset.t === 'sua') return moGhep(t);
        if (b.dataset.t === 'bo') cacGhep = cacGhep.filter(x => x !== t); else t.ban = kep(t.ban + +b.dataset.t, 1, 999);
        capNhat();
        $('cac-to').querySelector(`[data-to="${t.id}"] [data-t="${b.dataset.t}"]`)?.focus();
      });
    }

    /* Khung thử giá */
    function veGia() {
      const o = (x, c) => `<td><input type="number" step="1000" min="0" data-g="${x}" data-c="${c}" value="${G[x][c]}" aria-label="${G[x].ten} ${c}"></td>`;
      $('gia').innerHTML = `<table class="gia-sua"><tr><th>Khổ</th><th>In</th><th>Ép</th>${laMenu ? '<th>Thêm mặt sau</th>' : ''}</tr>${m.khos.map(x => `<tr><th>${G[x].ten}</th>${o(x, 'in')}${o(x, 'ep')}${laMenu ? o(x, 'mat2') : ''}</tr>`).join('')}</table>`
        + (laMenu ? `<label>Làm menu từ giấy ghi món <input type="number" step="1000" min="0" id="${id}-g-lam" value="${GIA_IN.lamMenu}"></label>` : `<label>Mỗi hình ghép thêm <input type="number" step="1000" min="0" id="${id}-g-ghep" value="${GIA_IN.ghep}"></label>`
          + `<div class="nhom"><div class="nhan" id="${id}-n-dau">Cách tính tiền ghép</div><div role="radiogroup" aria-labelledby="${id}-n-dau"><label><input type="radio" name="${id}-dau" value="1"${GIA_IN.mienHinhDau ? ' checked' : ''}><span>Hình đầu không tính<small>A6 ghép 2 hình = 15.000đ</small></span></label><label><input type="radio" name="${id}-dau" value="0"${GIA_IN.mienHinhDau ? '' : ' checked'}><span>Hình nào cũng tính<small>A6 ghép 2 hình = 20.000đ</small></span></label></div></div>`);
    }
    $('gia').addEventListener('change', e => {
      const i = e.target, v = Math.max(0, +i.value || 0);
      if (i.dataset.g) G[i.dataset.g][i.dataset.c] = v;
      else if (i.type === 'radio') GIA_IN.mienHinhDau = i.value === '1';
      else if (i.id === `${id}-g-lam`) GIA_IN.lamMenu = v;
      else GIA_IN.ghep = v;
      // giá dùng chung nên cả hai mục cùng vẽ lại
      for (const x of Object.values(cacMuc)) x.veLai();
    });

    /* Các bước đặt */
    const moBuoc = b => { for (const x of ['buoc-dat', 'buoc-lai', 'buoc-xong']) $(x).hidden = x !== b; capNhat(); scrollTo(0, 0); $(b).querySelector('h2').focus({ preventScroll: true }); };
    const tenHinh = hs => { const d = new Map(); for (const h of hs) d.set(h, (d.get(h) || 0) + 1); return [...d].map(([h, n]) => h.ten + (n > 1 ? ` (${n} lần)` : '')).join(', '); };
    const phieu = () => cacTo().map((t, i) => `${i + 1}. ${G[t.kho].ten}, ${t.haiMat ? '2 mặt' : '1 mặt'}${t.soHinh > 1 ? `, ghép ${t.soHinh} hình` : ''}${t.tu ? `, khách tự xếp, để trắng ${phanTram(GhepTuDo.trong(t.tu, t.kho))}` : ''}, ${t.ep ? 'ép plastic' : 'không ép'}, ${t.ban} tờ\n   ` + (t.haiMat ? `Trước: ${t.hinh[0].ten}\n   Sau: ${t.hinh[1].ten}` : tenHinh(t.hinh))).join('\n')
      + `\n\n${tuGhep() ? 'In đúng như tờ khách đã xếp' : k.kieu === 'phu' ? 'Phủ kín giấy' : 'Giữ nguyên, chừa viền'}${coLamMenu() ? '\nMenu do app làm từ giấy ghi món (mẫu tiện lợi)' : ''}\nNgười nhận: ${$('ho-ten').value.trim()}, ${$('sdt').value.trim()}` + ($('ghi-chu').value.trim() ? `\nDặn thêm: ${$('ghi-chu').value.trim()}` : '');
    $('xem-lai').onclick = () => {
      const loi = !$('ho-ten').value.trim() ? 'Anh/chị điền họ tên giúp.' : !/^(0|\+?84)\d{9}$/.test($('sdt').value.replace(/[\s.-]/g, '')) ? 'Số điện thoại chưa đúng, cần đủ 10 số.' : '';
      $('loi').textContent = loi || (cacTo().length ? '' : 'Chưa có tờ ghép nào. Anh/chị mở trình ghép hình trước.');
      if ($('loi').textContent) return;
      const ts = cacTo();
      veCacTo($('lai-to'), ts);
      const nLech = tuGhep() ? 0 : ds.filter(h => VeTo.lech(h, k.kieu) >= LECH_TOI_DA).length;
      $('lai-lech').hidden = !nLech;
      $('lai-lech').textContent = `${nLech} ${laMenu ? 'mặt menu' : 'hình'} lệch khổ giấy từ 10% trở lên, ${k.kieu === 'phu' ? 'sẽ mất phần mép' : 'sẽ có viền trắng'}. Anh/chị xem kỹ hình phía trên.`;
      $('tom-tat').textContent = phieu() + '\n\nTổng cộng: ' + tien(tinhDon(ts).tong);
      $('dong-y').checked = false; $('xac-nhan').disabled = true;
      moBuoc('buoc-lai');
    };
    $('d-nut').onclick = () => ds.length ? $('o-tt').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) : $('tep').click();
    $('dong-y').onchange = e => { $('xac-nhan').disabled = !e.target.checked; };
    $('sua').onclick = () => moBuoc('buoc-dat');
    let choGui = null; // giữ mã đơn khi mạng rớt, khách bấm lại không thành hai đơn
    const nutGui = $('xac-nhan'), chuNut = nutGui.textContent, dangGui = c => { nutGui.disabled = !!c || !$('dong-y').checked; nutGui.textContent = c || chuNut; $('sua').disabled = !!c; };
    addEventListener('message', e => {
      if (e.source !== parent || e.data?.nb !== 'da-nhan' || !choGui?.dangCho) return;
      choGui.dangCho = false; dangGui('');
      if (e.data.ok) { choGui = null; setTimeout(() => location.reload(), 300); } else $('loi-gui').textContent = e.data.loi;
    });
    async function guiDon() {
      $('loi-gui').textContent = ''; dangGui('Đang chuẩn bị file in');
      try {
        const ts = cacTo(), soTien = tinhDon(ts).tong, tom = phieu().split('\nNgười nhận:')[0].trim().slice(0, 1200), ten = $('ho-ten').value.trim(), sdt = $('sdt').value.trim(), ghiChu = $('ghi-chu').value.trim();
        const vet = JSON.stringify([soTien, tom, ten, sdt, ghiChu]);
        if (choGui?.vet !== vet) choGui = { vet, ma: maMoi() };
        const tep = await XuatIn.xuat(ts, { kieu: k.kieu, laMenu, bao: (i, n) => dangGui(n > 1 ? `Đang chuẩn bị tờ ${i}/${n}` : 'Đang chuẩn bị file in') });
        const to = ts.map(t => ({ kho: t.kho, soHinh: t.soHinh, haiMat: !!t.haiMat, ep: !!t.ep, ban: t.ban })), ep = to.reduce((s, t) => s + (t.ep ? t.ban : 0), 0);
        choGui.dangCho = true; dangGui('Đang gửi đơn');
        parent.postMessage({ nb: 'don', don: { ma: choGui.ma, soTien, ten, sdt, ghiChu, tomTat: tom, sauIn: ep ? [{ ten: 'Ép plastic', so: ep, dv: 'tờ', xongLuc: null }] : [] },
          gui: { phieu: { ma: choGui.ma, ten, sdt, ghiChu, dongY: true, soTien, tomTat: tom, lamMenu: coLamMenu(), to }, tep } }, '*');
      } catch (e) { dangGui(''); $('loi-gui').textContent = e.nang ? 'Đơn nhiều hình quá, anh/chị tách làm hai đơn giúp.' : 'Máy chưa tạo được file in. Anh/chị thử lại, hoặc gửi hình qua Zalo cho tiệm.'; }
    }
    const maMoi = () => { const n = new Date(), p = x => String(x).padStart(2, '0'); return m.ma + p(n.getDate()) + p(n.getMonth() + 1) + [...crypto.getRandomValues(new Uint8Array(4))].map(b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join(''); };
    $('xac-nhan').onclick = () => {
      if (parent !== window) return guiDon(); // trong app chung: gửi file lên tiệm rồi app chung hiện mã QR
      const n = new Date(), p = x => String(x).padStart(2, '0');
      $('q-ma').textContent = m.ma + p(n.getDate()) + p(n.getMonth() + 1) + Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random() * 31 | 0]).join('');
      $('q-tien').textContent = tien(tinhDon(cacTo()).tong);
      $('phieu').textContent = phieu();
      const li = [...$('tt').children];
      li.forEach((x, i) => x.classList.toggle('roi', !i));
      hen.forEach(clearTimeout);
      hen = [1, 2, 3].map(i => setTimeout(() => li[i].classList.add('roi'), i * 3500));
      moBuoc('buoc-xong');
    };
    $('moi').onclick = () => { hen.forEach(clearTimeout); ds = []; cacGhep = []; Object.assign(k, m.goc); $('ghi-chu').value = ''; veKieu(); veDs(); moBuoc('buoc-dat'); };

    const O = ['ho-ten', 'sdt', 'ghi-chu'];
    const veLai = () => { veKieu(); veGia(); veDs(); };
    veLai();
    cacMuc[id] = {
      veLai,
      luu: () => ({ k, o: O.map(x => $(x).value), tao: tao?.luu() }),
      nap: d => {
        for (const x in m.goc) if (typeof d?.k?.[x] === typeof m.goc[x]) k[x] = d.k[x];
        O.forEach((x, i) => { if (d?.o?.[i] && !$(x).value) $(x).value = d.o[i]; });
        if (d?.tao) { tao?.nap(d.tao); if (tao && d.tao.mo) $('mo-tao').click(); }
        veLai();
      }
    };
  }

  /* Hình mẫu tự vẽ để thử */
  const tranh = (w, h, ve) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); return c; };
  function hinhMau() {
    const canh = [['#ffd9a0', '#f26200', '#35518f', '#0a1a5c'], ['#bfe3ff', '#ffffff', '#4f8f5b', '#1f5a3a'], ['#ffc2c7', '#fff3b0', '#8a4b8f', '#3b1d54'], ['#9fd8e8', '#ffd23f', '#e0b979', '#1d7a94'], ['#23346e', '#fff3c4', '#1b2650', '#0b1230']];
    return canh.map(([troi, nang, nui, gan], i) => {
      const nam = i % 2 === 0, w = nam ? 1800 : 1200, h = nam ? 1200 : 1800;
      const c = tranh(w, h, x => {
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, troi); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = nang; x.beginPath(); x.arc(w * .68, h * .3, 130, 0, 7); x.fill();
        [[nui, .55, 210, .0041], [gan, .75, 130, .0063]].forEach(([m, y, cao, f]) => { x.fillStyle = m; x.beginPath(); x.moveTo(0, h); for (let a = 0; a <= w; a += 12) x.lineTo(a, h * y - Math.sin(a * f + i) * cao); x.lineTo(w, h); x.fill(); });
      });
      return VeTo.tamHinh(c, w, h, `Hình mẫu ${i + 1}`);
    });
  }
  // Hình ví dụ khổ 16:9: người đứng sát hai mép nên phủ kín là thấy mất ngay
  function hinhViDu() {
    const w = 960, h = 540, c = tranh(w, h, x => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7cc4f5'); g.addColorStop(1, '#fff1cf'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(660, 100, 48, 0, 7); x.fill();
      x.fillStyle = '#6fbf73'; x.beginPath(); x.ellipse(260, 520, 520, 190, 0, 0, 7); x.fill(); x.fillStyle = '#4a9e5c'; x.beginPath(); x.ellipse(820, 560, 480, 190, 0, 0, 7); x.fill();
      [[70, '#f26200', 1], [270, '#0a1a5c', 1.12], [480, '#e0527a', .92], [690, '#ffffff', 1.1], [890, '#1d4ed8', 1]].forEach(([a, m, t], i) => {
        x.save(); x.translate(a, 540); x.scale(t, t); x.fillStyle = m; x.beginPath(); x.roundRect(-72, -180, 144, 240, 60); x.fill();
        x.fillStyle = '#f3c9a8'; x.beginPath(); x.arc(0, -232, 52, 0, 7); x.fill(); x.fillStyle = i % 2 ? '#2b1a12' : '#4a2c1a'; x.beginPath(); x.arc(0, -244, 54, Math.PI, 0); x.fill();
        x.beginPath(); x.arc(-18, -226, 5, 0, 7); x.arc(18, -226, 5, 0, 7); x.fill(); x.strokeStyle = '#a5402d'; x.lineWidth = 5; x.beginPath(); x.arc(0, -216, 17, .3, 2.84); x.stroke(); x.restore();
      });
    });
    return VeTo.tamHinh(c, w, h, 'Hình ví dụ');
  }
  function menuMau() {
    const trang = (ten, mon, nen, chu) => tranh(1240, 1754, (x, w, h) => {
      x.fillStyle = nen; x.fillRect(0, 0, w, h); x.fillStyle = chu; x.textAlign = 'center';
      x.font = '800 110px Be Vietnam Pro,sans-serif'; x.fillText(ten, w / 2, 230); x.fillRect(w / 2 - 90, 275, 180, 10);
      x.font = '600 54px Be Vietnam Pro,sans-serif';
      mon.forEach(([a, b], i) => { const y = 440 + i * 150; x.textAlign = 'left'; x.fillText(a, 130, y); x.textAlign = 'right'; x.fillText(b, w - 130, y); x.globalAlpha = .25; x.fillRect(130, y + 40, w - 260, 3); x.globalAlpha = 1; });
    });
    return [['Cà phê', [['Cà phê đen', '15K'], ['Cà phê sữa', '18K'], ['Bạc xỉu', '20K'], ['Cà phê muối', '25K'], ['Cà phê trứng', '30K'], ['Ca cao nóng', '28K'], ['Ca cao đá', '28K']], '#4a2412', '#ffe9c9'], ['Trà, nước ép', [['Trà đào', '25K'], ['Trà vải', '25K'], ['Trà tắc', '15K'], ['Nước cam', '28K'], ['Nước ép ổi', '25K'], ['Sinh tố bơ', '35K'], ['Sữa chua đá', '22K']], '#ffe9c9', '#4a2412']]
      .map((t, i) => { const c = trang(...t); return VeTo.tamHinh(c, c.width, c.height, i ? 'Menu mẫu, trang 2' : 'Menu mẫu, trang 1', true); });
  }

  for (const id of Object.keys(MUC)) if (document.getElementById(id)) dung(id);

  /* Giữ lựa chọn và chữ đã gõ khi trang tự tải bản mới */
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => Object.fromEntries(Object.entries(cacMuc).map(([a, b]) => [a, b.luu()])));
  hot?.ready?.(d => { for (const a in cacMuc) if (d?.[a]) cacMuc[a].nap(d[a]); });
}
