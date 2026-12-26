/* App chung: khung chứa năm dịch vụ, mục Đơn hàng của khách và màn hình tiệm.
 * Bản này chạy LoiChung.js ngay trong trình duyệt với kho giả. Khi chạy thật, thay bằng cách gọi máy chủ cùng các việc đó. */
{
  const $ = i => document.getElementById(i), TRANG = { photo: 'photo/index.html#photo', 'anh-the': 'anh-the/index.html', 'in-hinh': 'in-hinh/index.html#in-hinh', menu: 'in-hinh/index.html#menu', 'tem-dieu': 'tem-dieu/index.html' };
  const THAT = !!API_CHUNG; // chạy thật hay chạy thử, xem cau-hinh.js
  if (THAT) { for (const k in TRANG) if (TRANG_THAT[k]) TRANG[k] = TRANG_THAT[k]; else { delete TRANG[k]; document.querySelector(`[data-m="${k}"]`).remove(); } $('thu').hidden = true; document.querySelector('nav').style.gridTemplateColumns = `repeat(${Object.keys(TRANG).length + 1},minmax(0,1fr))`; }
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const tien = n => Math.round(n).toLocaleString('vi-VN') + 'đ';

  /* Kho giả, giữ trong máy người xem */
  const KHOA = THAT ? 'innhanhpb-don-1' : 'innhanhpb-app-chung-1';
  let f = {}; try { f = JSON.parse(localStorage.getItem(KHOA)) || {}; } catch { }
  const luu = () => { try { localStorage.setItem(KHOA, JSON.stringify(f)); } catch { } };
  const kho = { co: d => d in f, doc: d => f[d] ?? null, ghi: (d, s) => { f[d] = s; luu(); }, ghiPdf() { }, chep() { }, xoa: d => { delete f[d]; luu(); }, xoaThuMuc: d => { for (const k in f) if (k.startsWith(d + '/')) delete f[k]; luu(); },
    dsThuMuc: d => [...new Set(Object.keys(f).filter(k => k.startsWith(d + '/')).map(k => k.split('/')[1]))], bayGio: () => new Date() };
  const themThu = d => luuC_(kho, donMoi_(kho, { ...d, dv: d.ma.slice(0, 2) }));

  function donMau() {
    const n = new Date(), m = dv => taoMa(dv, n), ep = so => [{ ten: 'Ép plastic', so, dv: 'tờ', xongLuc: null }];
    const d = [{ ma: m('PH'), ten: 'Đơn mẫu: Lan', sdt: '0900000001', soTien: 38500, tomTat: 'Luận văn, 58 trang, 1 bản, đen trắng', sauIn: [{ ten: 'Đóng quyển', so: 1, dv: 'quyển', xongLuc: null }] },
      { ma: m('AT'), ten: 'Đơn mẫu: Minh', sdt: '0900000002', soTien: 35000, tomTat: '1 bộ A6: 4 tấm 3x4, 2 tấm 4x6' },
      { ma: m('MN'), ten: 'Đơn mẫu: Quán Hoa', sdt: '0900000003', soTien: 175000, tomTat: 'Menu A4, 2 mặt, ép plastic, 5 tờ', sauIn: ep(5) },
      { ma: m('IH'), ten: 'Đơn mẫu: Tú', sdt: '0900000004', soTien: 20000, tomTat: '2 hình A6' }];
    d.forEach(themThu);
    for (const x of d.slice(0, 3)) nhanTienMatChung(x.ma, kho, 'mau');
    nhanKetQuaIn(d[0].ma, { tt: 'da-in' }, kho); nhanKetQuaIn(d[1].ma, { tt: 'da-gui', note: 'Đã lên máy' }, kho);
  }
  if (!THAT && !f['dau']) { f['dau'] = '1'; donMau(); luu(); }

  /* Khách xem đơn */
  const CTT = !!window.CHE_DO_THU; // chạy thử, xem che-do-thu.js
  const LOI = { 'cho-tien': CTT ? 'Chờ mã dùng thử. Chưa có mã thì nhắn Zalo cho tiệm.' : 'Chờ thanh toán', 'cho-in': CTT ? 'Đã nhận đơn, đang chuyển máy in' : 'Đã nhận tiền, đang chuyển máy in', 'dang-in': 'Đang in', 'xu-ly': 'In xong, tiệm đang làm tiếp', 'cho-lay': 'Xong rồi, mời anh/chị tới lấy', 'da-giao': 'Đã giao', 'can-ho-tro': 'Tiệm đang kiểm tra đơn này', huy: 'Đã hủy' };
  function veDon() {
    const cua = (f['cua-toi'] ? JSON.parse(f['cua-toi']) : []).map(ma => docDonC(kho, ma)).filter(p => p && p.trangThai !== 'huy').reverse();
    $('so-don').textContent = cua.filter(p => !['da-giao', 'huy'].includes(p.trangThai)).length; $('so-don').hidden = $('so-don').textContent === '0';
    if (!cua.length) return $('ds-don').replaceChildren(el('p', 'trong', 'Chưa có đơn nào. Đơn Photo và Ảnh thẻ xem ngay trong mục đó.'));
    $('ds-don').replaceChildren(...cua.map(p => {
      const a = el('article', 'the' + (['cho-lay', 'da-giao'].includes(p.trangThai) ? ' xong' : '')), h = el('h2'), con = p.sauIn.filter(x => !x.xongLuc).map(x => x.ten.toLowerCase());
      h.append(el('span', '', `${DICH_VU[p.dv].ten} ${p.ma}`), el('span', '', tien(p.soTien)));
      const tom = el('p', '', p.tomTat); tom.dataset.khongDich = ''; a.append(h, tom, el('p', 'noi', p.trangThai === 'xu-ly' ? `In xong, đang ${con.join(', ')}` : p.trangThai === 'cho-in' && p.tra?.cach === 'mien-phi' ? 'Đã nhận đơn miễn phí, đang chuyển máy in' : LOI[p.trangThai]));
      if (p.trangThai === 'cho-tien' && THAT) {
        const q = el('img', 'qr'), c = el('div', 'ck'), nd = el('b', '', `SEVQR ${p.ma}`); nd.dataset.khongDich = ''; q.width = q.height = 230; q.alt = 'Mã QR chuyển khoản'; q.src = `https://qr.sepay.vn/img?acc=${CH_CHUNG.soTaiKhoan}&bank=VietinBank&amount=${p.soTien}&des=${encodeURIComponent('SEVQR ' + p.ma)}`;
        c.append(q, el('p', '', 'Quét mã để chuyển khoản, số tiền và nội dung đã điền sẵn'), nd); a.append(c);
      } else if (p.trangThai === 'cho-tien') a.append(el('p', '', `Mã QR đúng số tiền sẽ hiện ở đây khi chạy thật. Nội dung chuyển khoản: SEVQR ${p.ma}`));
      if (!['huy', 'can-ho-tro'].includes(p.trangThai)) {
        const buoc = [[CTT || !p.soTien ? 'Nhận đơn' : 'Thanh toán', 'cho-tien'], ['In', 'cho-in', 'dang-in'], ...(p.sauIn.length ? [[p.sauIn[0].ten.split(',')[0], 'xu-ly']] : []), ['Tới lấy', 'cho-lay', 'da-giao']], i = buoc.findIndex(b => b.includes(p.trangThai)), ol = el('ol', 'buoc');
        ol.append(...buoc.map((b, j) => el('li', j < i || p.trangThai === 'da-giao' ? 'roi' : j === i ? 'dang' : '', b[0]))); a.append(ol);
      }
      if (p.trangThai === 'cho-tien') a.append(oHuy(p));
      return a;
    }));
  }
  /* Khách hủy đơn chưa thanh toán. Hỏi lại một lần. Lỡ chuyển khoản sau khi hủy thì máy chủ vẫn nhận tiền và in, đơn tự hiện lại (xem hoiDon). */
  let dangHuy = '';
  function oHuy(p) {
    const o = el('div', 'huy'), nutHuy = (chu, c, viec) => { const b = el('button', c, chu); b.type = 'button'; b.onclick = viec; return b; };
    if (dangHuy !== p.ma) { o.append(nutHuy('Hủy đơn', '', () => { dangHuy = p.ma; veDon(); })); return o; }
    o.classList.add('hoi'); o.setAttribute('role', 'group');
    o.append(el('p', '', CTT ? 'Hủy đơn này?' : 'Hủy đơn này? Đã chuyển khoản rồi thì đừng hủy.'), nutHuy('Giữ lại đơn', 'chinh', () => { dangHuy = ''; veDon(); }),
      nutHuy('Đồng ý hủy', '', () => { dangHuy = ''; const q = docDonC(kho, p.ma); if (q?.trangThai === 'cho-tien') { q.trangThai = 'huy'; q.khachHuy = Date.now(); luuC_(kho, q); bao('Đã hủy đơn'); } veHet(); }));
    return o;
  }

  /* Màn hình tiệm */
  const COT = [['Cần xem', 'can', ['can-ho-tro']], ['Chờ tiền', '', ['cho-tien']], ['Máy in', '', ['cho-in', 'dang-in']], ['Xử lý sau in', '', ['xu-ly']], ['Chờ khách lấy', '', ['cho-lay']], ['Đã giao', '', ['da-giao']]];
  const nut = (chu, viec, chinh = 1) => { const b = el('button', chinh ? 'chinh' : '', chu); b.type = 'button'; b.onclick = () => { try { viec(); } catch (e) { bao(e.message); } veHet(); }; return b; };
  function nutCua(p) {
    const s = p.trangThai, ma = p.ma;
    if (s === 'cho-tien') return [nut('Giả tiền chuyển khoản về', () => traTien_(kho, p, { cach: 'ck', soTien: p.soTien, gd: 'THU' }, 'thu')), nut('Khách thanh toán mặt', () => nhanTienMatChung(ma, kho, 'tiem'), 0)];
    if (s === 'cho-in') return [nut('Giả máy bắt đầu in', () => nhanKetQuaIn(ma, { tt: 'da-gui' }, kho))];
    if (s === 'dang-in') return [nut('Giả máy in xong', () => nhanKetQuaIn(ma, { tt: 'da-in' }, kho)), nut('Giả máy lỗi', () => nhanKetQuaIn(ma, { tt: 'khong-chac', note: 'Mất điện giữa lúc in, đếm lại giấy' }, kho), 0)];
    if (s === 'can-ho-tro') return [nut('Đã in đủ, làm tiếp', () => tiemBaoDaIn(ma, kho, 'tiem'))];
    if (s === 'xu-ly') return p.sauIn.filter(x => !x.xongLuc).map(x => nut('Xong: ' + x.ten.toLowerCase(), () => xongSauIn(ma, x.ten, kho, 'tiem')));
    if (s === 'cho-lay') return [nut('Đã giao khách', () => giaoHang(ma, kho, 'tiem'))];
    return [];
  }
  function veTiem() {
    const ds = dsDon(kho);
    $('cot').replaceChildren(...COT.map(([ten, c, tt]) => {
      const cua = ds.filter(p => tt.includes(p.trangThai)), o = el('div', c), h = el('h2'); h.append(el('span', '', ten), el('span', '', cua.length));
      o.hidden = c && !cua.length; o.append(h, ...cua.map(p => {
        const a = el('article', 'phieu'); const ten = el('b', '', p.ten), tom = el('span', 'tom', p.tomTat); ten.dataset.khongDich = tom.dataset.khongDich = ''; a.append(ten, el('span', 'ma', `${DICH_VU[p.dv].ten} ${p.ma}`), el('span', 'ma', tien(p.soTien)), tom);
        if (p.sauIn.length) a.append(el('span', '', 'Sau in: ' + p.sauIn.map(x => `${x.ten.toLowerCase()} ${x.so} ${x.dv}`).join(' + ')));
        if (p.ghiChu) a.append(el('span', '', 'Khách dặn: ' + p.ghiChu));
        if (p.trangThai === 'can-ho-tro') a.append(el('span', '', p.nhatKy.at(-1).viec));
        a.append(...nutCua(p)); return a;
      }));
      return o;
    }));
  }
  const veHet = () => { veDon(); veTiem(); };
  let hen; const bao = s => { $('bao').textContent = s; clearTimeout(hen); hen = setTimeout(() => { $('bao').textContent = ''; }, 5000); };
  $('lam-lai').onclick = () => { f = { dau: '1' }; donMau(); luu(); veHet(); bao('Đã xóa các đơn thử'); };

  /* Chuyển mục. Mỗi dịch vụ mở lần đầu mới tải, sau đó giữ nguyên để khách không mất hình đang chọn. */
  const khung = {};
  // Photo và Ảnh thẻ là trang riêng đang chạy: nạp thêm phần nhìn chung vào khung. Hỏng thì trang đó vẫn dùng được như cũ.
  const ghep = i => { try { const d = i.contentDocument, dich = !d.querySelector('.en'), goc = new URL('chung/', location.href).href;
    for (const c of ['nhung.css', 'tra-tien.css', ...(dich ? ['song-ngu.css'] : [])]) { const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = goc + c; d.head.append(l); }
    for (const c of ['ghep.js', ...(dich ? ['tu-dien.js', 'song-ngu.js'] : []), ...(CTT ? ['che-do-thu.js'] : []), 'qrcode.js', 'tra-tien.js', 'ma-thu.js']) { const x = d.createElement('script'); x.src = goc + c; x.async = false; d.body.append(x); } } catch { } };
  function mo() {
    let m = location.hash.slice(1); if (!TRANG[m] && m !== 'don' && (THAT || m !== 'tiem')) m = 'photo';
    if (TRANG[m] && !khung[m]) { const i = khung[m] = el('iframe'); i.title = document.querySelector(`[data-m="${m}"]`).textContent.trim(); i.src = TRANG[m]; if (THAT && /^https:/.test(TRANG[m])) { if (CTT) i.style.visibility = 'hidden'; i.onload = () => { ghep(i); if (CTT) { const d = i.contentDocument, x = d?.querySelector('script[src$="che-do-thu.js"]'), hien = () => { i.style.visibility = ''; }; d?.defaultView.CHE_DO_THU ? hien() : x?.addEventListener('load', hien); } }; } $('khung').append(i); }
    for (const k in khung) khung[k].hidden = k !== m;
    $('khung').hidden = !TRANG[m]; $('don').hidden = m !== 'don'; $('tiem').hidden = m !== 'tiem'; $('mo-tiem').hidden = m === 'tiem';
    document.querySelectorAll('nav a').forEach(a => a.dataset.m === m ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.querySelector('main').scrollTop = 0; veHet();
  }
  addEventListener('hashchange', mo);

  /* Nhận đơn từ dịch vụ */
  addEventListener('message', e => {
    const m = Object.keys(khung).find(k => khung[k].contentWindow === e.source), d = e.data;
    if (!m || !d) return;
    if (d.nb === 'san-sang') { let k = null; try { k = JSON.parse(f['khach'] || 'null'); } catch { } if (k) e.source.postMessage({ nb: 'khach', ten: k.ten, sdt: k.sdt }, '*'); return; }
    if (d.nb !== 'don' || !RE_MA.test(d.don?.ma) || docDonC(kho, d.don.ma)) return;
    const o = d.don;
    if (THAT) { guiThat(e.source, m, o, d.gui); return; }
    themThu({ ma: o.ma, ten: gonC_(o.ten, 80), sdt: gonC_(o.sdt, 20), ghiChu: gonC_(o.ghiChu, 500), tomTat: String(o.tomTat || '').slice(0, 1200), soTien: +o.soTien, sauIn: o.sauIn });
    if (o.mienPhi && !o.soTien) traTien_(kho, docDonC(kho, o.ma), { cach: 'mien-phi', soTien: 0, gd: 'MA-THU' }, 'khach');
    nhoDon(o); for (const k in khung) if (k !== m) khung[k].contentWindow.postMessage({ nb: 'khach', ten: o.ten, sdt: o.sdt }, '*');
    e.source.postMessage({ nb: 'da-nhan', ok: true }, '*'); location.hash = 'don'; veHet();
  });
  const nhoDon = o => { f['cua-toi'] = JSON.stringify([...JSON.parse(f['cua-toi'] || '[]'), o.ma]); f['khach'] = JSON.stringify({ ten: o.ten, sdt: o.sdt }); luu(); };

  /* Chạy thật: gửi đơn lên máy chủ, hiện QR, rồi hỏi lại trạng thái tới khi khách lấy hàng */
  async function guiThat(nguon, m, o, gui) {
    let loi = '';
    try {
      const r = await fetch(API_CHUNG + '?hd=don', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(gui) }), j = await r.json(); // text/plain để trình duyệt không hỏi trước
      if (j.loi) loi = j.chu || 'Tiệm chưa nhận được đơn';
    } catch { loi = 'Mạng yếu, đơn chưa gửi được. Anh/chị bấm Đặt in lần nữa.'; }
    nguon.postMessage({ nb: 'da-nhan', ok: !loi, loi }, '*'); if (loi) return;
    if (!docDonC(kho, o.ma)) themThu({ ma: o.ma, ten: gonC_(o.ten, 80), sdt: gonC_(o.sdt, 20), tomTat: String(o.tomTat || '').slice(0, 1200), soTien: +o.soTien, sauIn: o.sauIn });
    nhoDon(o); location.hash = 'don'; veHet(); hoiDon();
  }
  let dangHoi = false, luotHoi = 0;
  async function hoiDon() {
    if (!THAT || dangHoi || document.hidden) return; dangHoi = true; luotHoi++;
    try {
      for (const ma of JSON.parse(f['cua-toi'] || '[]')) {
        const p = docDonC(kho, ma); if (!p || p.trangThai === 'da-giao') continue;
        if (p.trangThai === 'huy' && (!p.khachHuy || Date.now() - p.khachHuy > 864e5 || luotHoi % 10 !== 1)) continue; // đơn vừa hủy: thỉnh thoảng xem tiền có về không
        try {
          const j = await (await fetch(`${API_CHUNG}?hd=trangThai&ma=${ma}`)).json();
          if (LOI[j.trangThai] && j.trangThai !== p.trangThai && !(p.trangThai === 'huy' && j.trangThai === 'cho-tien')) { p.trangThai = j.trangThai; if (j.trangThai !== 'xu-ly' && j.trangThai !== 'cho-tien') p.sauIn.forEach(x => { x.xongLuc = ['cho-lay', 'da-giao'].includes(j.trangThai) ? '1' : null; }); luuC_(kho, p); veDon(); }
        } catch { } // mạng chập chờn thì lần sau hỏi lại
      }
    } finally { dangHoi = false; }
  }
  addEventListener('ma-thu-xong', () => { setTimeout(hoiDon, 2500); }); // chừa vài giây cho khách đọc câu báo đã nhận mã
  if (THAT) { setInterval(hoiDon, 6000); document.addEventListener('visibilitychange', hoiDon); hoiDon(); }
  mo();
}
