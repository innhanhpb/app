/* LÕI CHUNG innhanhPB, v0.1. Một chỗ nhận đơn, nhận tiền, phát lệnh in và theo dõi tới khi khách lấy hàng.
 * Chạy ở 3 nơi, cùng một file: Google Apps Script (thật), Node (thử), trang xem thử (mô phỏng).
 * Không gọi Drive trực tiếp, mọi đọc ghi đi qua `kho`.
 *
 * Đường đi của MỌI đơn:
 *   cho-tien -> cho-in -> dang-in -> xu-ly (ép, đóng quyển...) -> cho-lay -> da-giao
 *   Rẽ ngang: can-ho-tro (người phải xem), huy (chỉ khi chưa thanh toán)
 * Khách chỉ được mời tới lấy ở bước cho-lay. In xong mà còn ép hay đóng quyển thì CHƯA mời.
 *
 * Thư mục Drive "innhanhPB don hang/":
 *   Don/<ma>/phieu.json + <ma>_<k>.pdf      đơn và file khách
 *   Lenh in/<ma>.json + PDF, kq-<ma>.json   lệnh cho máy INNHANH và kết quả máy trả về
 *   Giao dich/<id>.json, Tien chua khop/<id>.json
 */
var NOI_NODE = typeof require !== 'undefined' && typeof module !== 'undefined';
if (NOI_NODE) Object.assign(globalThis, require('./gia-in-hinh.js'), require('./gia-tem.js')); // trên web và Apps Script thì hai tên này có sẵn từ gia-in-hinh.js

var CH_CHUNG = { soTaiKhoan: '108886832915', giuNgay: 7, toiDaTep: 60, toiDaMB: 30 };
var CHU_MA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // bỏ I, L, O, 0, 1 cho khỏi đọc nhầm
// chayRieng: đang chạy thật bằng máy chủ riêng, lõi chung chỉ xem, không nhận tiền hay phát lệnh thay
var DICH_VU = {
  PH: { ten: 'Photo', chayRieng: true },
  AT: { ten: 'Ảnh thẻ', chayRieng: true },
  IH: { ten: 'In hình', kho: ['A6', 'A5', 'A4', 'A3', 'A6N'] },
  MN: { ten: 'Menu', kho: ['A4', 'A3'], haiMat: true },
  TD: { ten: 'Tem điều', kho: ['A3'], tem: true } // in theo tờ A3, giá và số tem mỗi tờ ở gia-tem.js; khách gửi hình 1 con tem, INNHANH dàn lên khuôn
};
var RE_MA = /^(PH|AT|IH|MN|TD)\d{4}[A-HJKMNP-Z2-9]{4}$/;
var RE_TIM_MA = /(PH|AT|IH|MN|TD)\d{4}[A-HJKMNP-Z2-9]{4}/;
var BUOC = ['cho-tien', 'cho-in', 'dang-in', 'xu-ly', 'cho-lay', 'da-giao'];

function loiC_(ma, chu) { var e = new Error(chu); e.ma = ma; return e; }
function gonC_(s, n) { return String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n); }
function hai_(n) { return ('0' + n).slice(-2); }
function taoMa(dv, luc, ngauNhien) {
  var r = ngauNhien || Math.random, s = '';
  for (var i = 0; i < 4; i++) s += CHU_MA[Math.floor(r() * CHU_MA.length)];
  return dv + hai_(luc.getDate()) + hai_(luc.getMonth() + 1) + s;
}
function docDonC(kho, ma) { var s = RE_MA.test(ma || '') ? kho.doc('Don/' + ma + '/phieu.json') : null; return s ? JSON.parse(s) : null; }
function luuC_(kho, p) { kho.ghi('Don/' + p.ma + '/phieu.json', JSON.stringify(p)); return p; }
function canDon_(kho, ma) { var p = docDonC(kho, ma); if (!p) throw loiC_('khongThay', 'Không thấy đơn'); return p; }
function doiC_(kho, p, tt, viec, ai) {
  p.trangThai = tt;
  p.nhatKy.push({ luc: kho.bayGio().toISOString(), tt: tt, viec: viec, ai: ai });
  return luuC_(kho, p);
}

/* ---------- 1. Nhận đơn ---------- */
// Một tờ khách đặt: { kho, soHinh, haiMat, ep, ban }. Mỗi tờ đi kèm một PDF đã dàn sẵn, in là ra đúng như khách xem.
function docTo_(dv, t) {
  var k = GIA_IN.kho[t.kho];
  if (DICH_VU[dv].kho.indexOf(t.kho) < 0) throw loiC_('kho', 'Khổ giấy không hợp lệ');
  if (!(t.ban >= 1 && t.ban <= 999 && t.ban % 1 === 0)) throw loiC_('ban', 'Số tờ không hợp lệ');
  if (!(t.soHinh >= 1 && t.soHinh <= k.toiDa && t.soHinh % 1 === 0)) throw loiC_('soHinh', 'Số hình trên tờ không hợp lệ');
  if (t.haiMat && !DICH_VU[dv].haiMat) throw loiC_('mat', 'Dịch vụ này chỉ in 1 mặt');
  return { kho: t.kho, soHinh: t.soHinh, haiMat: !!t.haiMat, ep: !!t.ep, ban: t.ban };
}
// Đơn tem điều: đúng một mẫu, một cỡ. Chữ trên tem lưu lại để tiệm soát và in lại lần sau.
function docTem_(t) {
  var m = (t && t.tem) || {}, g = tienTem(m.kieu, m.kieu === 'tron' ? m.co : 0, t && t.ban);
  if (['tron', 'ngang', 'dung'].indexOf(m.kieu) < 0 || !g) throw loiC_('tem', 'Cỡ tem hoặc số tờ không hợp lệ');
  if (!(m.mau >= 1 && m.mau <= 30 && m.mau % 1 === 0)) throw loiC_('tem', 'Mẫu tem không hợp lệ');
  if (['Rang muối', 'Tỏi ớt', 'Kẹo điều'].indexOf(m.vi) < 0) throw loiC_('tem', 'Loại điều không hợp lệ');
  var tem = { kieu: m.kieu, co: m.kieu === 'tron' ? m.co : 0, mau: m.mau, vi: m.vi, ten: gonC_(m.ten, 40), tp: gonC_(m.tp, 150), dc: gonC_(m.dc, 150), dt: gonC_(m.dt, 40), hsd: m.hsd || 0 }; // hsd: số tháng in vào ô trống, 0 là để trống
  if (!(tem.hsd >= 0 && tem.hsd <= 60 && tem.hsd % 1 === 0)) throw loiC_('tem', 'Hạn sử dụng không hợp lệ');
  if (!tem.ten || !tem.tp || !tem.dc || !tem.dt) throw loiC_('tem', 'Thiếu chữ trên tem');
  return { to: { kho: 'A3', soHinh: g.moiTo, haiMat: false, ep: false, ban: t.ban, tem: tem }, tong: g.tong };
}
function sauInCua_(to) {
  var n = to.reduce(function (s, t) { return s + (t.ep ? t.ban : 0); }, 0);
  return n ? [{ ten: 'Ép plastic', so: n, dv: 'tờ', xongLuc: null }] : [];
}
function donMoi_(kho, o) {
  return { v: 1, ma: o.ma, dv: o.dv, ten: o.ten, sdt: o.sdt, ghiChu: o.ghiChu || '', tomTat: o.tomTat || '', soTien: o.soTien, to: o.to || [], sauIn: o.sauIn || [],
    trangThai: 'cho-tien', tra: null, luc: kho.bayGio().toISOString(), nhatKy: [{ luc: kho.bayGio().toISOString(), tt: 'cho-tien', viec: 'Khách đặt đơn', ai: 'khach' }] };
}
function nhanDonChung(body, kho) {
  var p = (body && body.phieu) || {}, tep = (body && body.tep) || [], dv = String(p.ma || '').slice(0, 2);
  if (!RE_MA.test(p.ma || '')) throw loiC_('phieu', 'Mã đơn không hợp lệ');
  if (DICH_VU[dv].chayRieng) throw loiC_('dichVu', DICH_VU[dv].ten + ' đang nhận đơn bằng máy chủ riêng');
  var sdt = String(p.sdt || '').replace(/\D/g, '').replace(/^84/, '0');
  if (!/^0\d{9}$/.test(sdt)) throw loiC_('sdt', 'Số điện thoại không hợp lệ');
  if (!gonC_(p.ten, 80)) throw loiC_('ten', 'Thiếu họ tên');
  if (p.dongY !== true) throw loiC_('dongY', 'Khách chưa xác nhận đơn');
  if (!p.to || !p.to.length || p.to.length > CH_CHUNG.toiDaTep || p.to.length !== tep.length) throw loiC_('tep', 'Thiếu file hoặc quá nhiều file');
  var laTem = !!DICH_VU[dv].tem, to, tong, nang = 0; // giá luôn tính lại ở đây, không tin số từ điện thoại khách
  if (laTem) {
    if (p.to.length !== 1) throw loiC_('tem', 'Mỗi đơn một mẫu tem');
    var dt = docTem_(p.to[0]); to = [dt.to]; tong = dt.tong;
  } else { to = p.to.map(function (t) { return docTo_(dv, t); }); tong = tienDon(to, GIA_IN, dv === 'MN' && p.lamMenu === true ? 1 : 0).tong; }
  if (p.soTien !== tong) throw loiC_('soTien', 'Số tiền không khớp bảng giá');
  tep.forEach(function (t) {
    if (typeof t !== 'string' || t.slice(0, laTem ? 4 : 5) !== (laTem ? '/9j/' : 'JVBER')) throw loiC_('tep', laTem ? 'Hình tem không đúng dạng' : 'File gửi lên không phải PDF');
    nang += t.length * 0.75;
  });
  if (nang > CH_CHUNG.toiDaMB * 1048576) throw loiC_('nang', 'Tổng file nặng hơn ' + CH_CHUNG.toiDaMB + ' MB');
  var cu = docDonC(kho, p.ma); // mạng rớt, khách bấm lại: cùng mã, cùng số điện thoại, cùng tiền là đơn cũ
  if (cu && cu.sdt === sdt && cu.soTien === tong) return { ok: true, ma: p.ma, soTien: tong };
  if (cu) throw loiC_('trung', 'Mã đơn đã có');
  to.forEach(function (t, i) { t.tep = p.ma + '_' + (i + 1) + (laTem ? '.jpg' : '.pdf'); kho.ghiPdf('Don/' + p.ma + '/' + t.tep, tep[i]); });
  luuC_(kho, donMoi_(kho, { ma: p.ma, dv: dv, ten: gonC_(p.ten, 80), sdt: sdt, ghiChu: gonC_(p.ghiChu, 500), tomTat: gonC_(p.tomTat, 2000), soTien: tong, to: to, sauIn: laTem ? [{ ten: 'Cắt bế', so: to[0].ban, dv: 'tờ', xongLuc: null }] : sauInCua_(to) }));
  return { ok: true, ma: p.ma, soTien: tong };
}

/* ---------- 2. Tiền về ---------- */
// Một webhook SePay cho cả tiệm. Đánh dấu giao dịch SAU CÙNG: hỏng giữa chừng thì SePay báo lại, chạy tiếp được, không in hai lần.
function nhanTienChung(gd, kho) {
  if (!gd || gd.transferType !== 'in' || !/^\w+$/.test(String(gd.id))) return { boQua: 'khong-phai-tien-vao' };
  if (String(gd.accountNumber) !== CH_CHUNG.soTaiKhoan) return { boQua: 'sai-tai-khoan' };
  var dau = 'Giao dich/' + gd.id + '.json';
  if (kho.co(dau)) return { boQua: 'trung' };
  var m = String(gd.content || '').toUpperCase().match(RE_TIM_MA), kq;
  if (!m) kq = { boQua: 'tien-khac' }; // tiền đơn khác của tiệm
  else if (DICH_VU[m[1]].chayRieng) return { boQua: 'chay-rieng', dv: m[1] };
  else {
    var p = docDonC(kho, m[0]), ref = 'SEPAY-' + gd.id;
    var ly = !p ? 'khong-thay-don' : p.tra && p.tra.gd !== ref ? 'don-da-tra-tien' : p.trangThai === 'huy' ? 'don-da-huy' : !(gd.transferAmount >= p.soTien) ? 'thieu-tien' : '';
    if (ly) { kho.ghi('Tien chua khop/' + gd.id + '.json', JSON.stringify({ lyDo: ly, ma: m[0], soTien: gd.transferAmount, noiDung: gd.content, luc: gd.transactionDate })); kq = { chuaKhop: ly, ma: m[0] }; }
    else { traTien_(kho, p, { cach: 'ck', soTien: gd.transferAmount, gd: ref }, 'SePay'); kq = { daTra: m[0] }; }
  }
  kho.ghi(dau, JSON.stringify({ ma: m && m[0], soTien: gd.transferAmount, kq: kq }));
  return kq;
}
function nhanTienMatChung(ma, kho, ai) {
  var p = canDon_(kho, ma);
  if (p.trangThai !== 'cho-tien') return { trangThai: p.trangThai };
  traTien_(kho, p, { cach: 'tm', soTien: p.soTien, gd: 'TIEN-MAT' }, ai || 'tiem');
  return { trangThai: p.trangThai };
}
function traTien_(kho, p, tra, ai) {
  if (!p.tra) { p.tra = tra; p.tra.luc = kho.bayGio().toISOString(); luuC_(kho, p); }
  if (p.trangThai !== 'cho-tien') return;
  phatLenhChung(kho, p);
  doiC_(kho, p, 'cho-in', 'Đã nhận tiền, chuyển máy in', ai);
}

/* ---------- 3. Lệnh in ---------- */
// Chép PDF trước, ghi .json SAU CÙNG để máy tiệm không đọc phải đơn thiếu file. Gọi lại nhiều lần cũng chỉ có một lệnh.
function phatLenhChung(kho, p) {
  var dich = 'Lenh in/' + p.ma + '.json';
  if (kho.co(dich)) return false;
  p.to.forEach(function (t) { if (t.tep && !kho.co('Lenh in/' + t.tep)) kho.chep('Don/' + p.ma + '/' + t.tep, 'Lenh in/' + t.tep); });
  kho.ghi(dich, JSON.stringify({ v: 1, loai: p.dv, maDon: p.ma, ten: p.ten, sdt: p.sdt, ghiChu: p.ghiChu, soTien: p.soTien, daNhan: p.tra.soTien, giaoDich: p.tra.gd, to: p.to, sauIn: p.sauIn }));
  return true;
}
// Máy INNHANH trả: da-gui (đã lên máy), da-in, can-ho-tro, khong-chac, cho-may, thu
function nhanKetQuaIn(ma, kq, kho) {
  var p = canDon_(kho, ma), tt = kq && kq.tt, xong = ['da-in', 'be-xong', 'da-giao'].indexOf(tt) >= 0;
  if (kq && kq.file && p.file !== kq.file) { p.file = gonC_(kq.file, 300); luuC_(kho, p); }
  if (['cho-in', 'dang-in', 'can-ho-tro'].indexOf(p.trangThai) >= 0) {
    if (tt === 'da-gui' && p.trangThai !== 'dang-in') doiC_(kho, p, 'dang-in', kq.note || 'Đã lên máy in', 'may');
    else if (xong) inXong_(kho, p, kq.note || 'In xong', 'may');
    else if ((tt === 'can-ho-tro' || tt === 'khong-chac') && p.trangThai !== 'can-ho-tro') doiC_(kho, p, 'can-ho-tro', kq.note || 'Máy in cần người xem', 'may');
  }
  // tiệm báo ngay trên INNHANH: bế xong, rồi đã giao
  if (p.trangThai === 'xu-ly' && (tt === 'be-xong' || tt === 'da-giao')) p.sauIn.forEach(function (x) { if (!x.xongLuc) { xongSauIn(ma, x.ten, kho, 'tiem'); } });
  if (tt === 'da-giao') { p = canDon_(kho, ma); if (p.trangThai === 'cho-lay') giaoHang(ma, kho, 'tiem'); }
  return { trangThai: canDon_(kho, ma).trangThai };
}
function conViec_(p) { return p.sauIn.some(function (x) { return !x.xongLuc; }); }
function inXong_(kho, p, viec, ai) { doiC_(kho, p, conViec_(p) ? 'xu-ly' : 'cho-lay', viec, ai); }
function tiemBaoDaIn(ma, kho, ai) { // máy không tự báo được, hoặc người đã xử lý xong lỗi in
  var p = canDon_(kho, ma);
  if (['cho-in', 'dang-in', 'can-ho-tro'].indexOf(p.trangThai) >= 0) inXong_(kho, p, 'Tiệm xác nhận đã in đủ', ai || 'tiem');
  return { trangThai: p.trangThai };
}

/* ---------- 4. Sau in và giao hàng ---------- */
function xongSauIn(ma, ten, kho, ai) {
  var p = canDon_(kho, ma);
  if (p.trangThai !== 'xu-ly') return { trangThai: p.trangThai };
  p.sauIn.forEach(function (x) { if (x.ten === ten && !x.xongLuc) x.xongLuc = kho.bayGio().toISOString(); });
  doiC_(kho, p, conViec_(p) ? 'xu-ly' : 'cho-lay', 'Xong: ' + ten, ai || 'tiem');
  return { trangThai: p.trangThai };
}
function giaoHang(ma, kho, ai) {
  var p = canDon_(kho, ma);
  if (p.trangThai !== 'cho-lay') return { trangThai: p.trangThai };
  doiC_(kho, p, 'da-giao', 'Khách đã lấy hàng', ai || 'tiem');
  return { trangThai: p.trangThai };
}
function huyDon(ma, kho, ai) {
  var p = canDon_(kho, ma);
  if (p.trangThai !== 'cho-tien' || p.tra) throw loiC_('daTra', 'Đơn đã thanh toán, tiệm xử lý trực tiếp với khách');
  doiC_(kho, p, 'huy', 'Hủy đơn', ai || 'tiem');
  return { trangThai: p.trangThai };
}

/* ---------- 5. Xem đơn ---------- */
// Trang khách hỏi. Không trả tên, số điện thoại hay file.
function trangThaiChung(ma, kho) {
  var p = docDonC(kho, ma);
  if (!p) return { trangThai: 'khong-thay' };
  if (['cho-in', 'dang-in', 'can-ho-tro', 'xu-ly', 'cho-lay'].indexOf(p.trangThai) >= 0) {
    var s = kho.doc('Lenh in/kq-' + ma + '.json'), kq = null;
    try { kq = s && JSON.parse(s); } catch (e) { } // Drive đang ghi dở, lần sau đọc lại
    if (kq) { nhanKetQuaIn(ma, kq, kho); p = docDonC(kho, ma); }
  }
  return { ma: ma, dv: p.dv, trangThai: p.trangThai, soTien: p.soTien, conLam: p.trangThai === 'xu-ly' ? p.sauIn.filter(function (x) { return !x.xongLuc; }).map(function (x) { return x.ten; }) : [] };
}
function dsDon(kho) { return kho.dsThuMuc('Don').map(function (ma) { return docDonC(kho, ma); }).filter(Boolean).sort(function (a, b) { return a.luc < b.luc ? -1 : 1; }); }

/* Đọc phiếu của hai máy chủ đang chạy thật (Ảnh thẻ, Photo) về cùng một kiểu, CHỈ XEM.
 * vh: phần tiệm tự bấm (sau in, đã giao), lưu riêng, không ghi vào thư mục của hai app kia. */
function tuPhieuCu(dv, p, kq, vh) {
  var at = dv === 'AT', tt = p.trangThai, k = kq && kq.tt, sauIn = [];
  if (!at) (p.taiLieu || []).forEach(function (d) { if (d.dong === 'co') sauIn.push({ ten: 'Đóng quyển' + (d.kieng === 'co' ? ', bìa kiếng' : ''), so: d.ban, dv: 'quyển', xongLuc: null }); });
  vh = vh || {};
  sauIn.forEach(function (x) { x.xongLuc = (vh.xong || {})[x.ten] || null; });
  var ra = { v: 1, ma: p.maDon, dv: dv, ten: at ? p.khach.hoTen : p.ten, sdt: at ? p.khach.soDienThoai : p.sdt, ghiChu: (at ? p.khach.ghiChu : p.ghiChu) || '', soTien: p.soTien, luc: at ? p.nhanDonLuc : p.luc, sauIn: sauIn,
    tomTat: at ? p.soBo + ' bộ A6' + (p.tenBo ? ', ' + p.tenBo : '') : (p.taiLieu || []).map(function (d) { return d.ten + ', ' + d.n + ' trang x ' + d.ban; }).join('; '),
    tra: p.daNhan ? { cach: p.giaoDich === 'TIEN-MAT' ? 'tm' : 'ck', soTien: p.daNhan, luc: p.nhanLuc } : null, chiXem: true };
  ra.trangThai = vh.giaoLuc ? 'da-giao' : tt === 'cho-tien' ? 'cho-tien' : k === 'da-in' ? (conViec_(ra) ? 'xu-ly' : 'cho-lay') : k === 'da-gui' ? 'dang-in' : k === 'can-ho-tro' || k === 'khong-chac' ? 'can-ho-tro' : 'cho-in';
  return ra;
}
// Sang đúng các ô của trang "Báo cáo đơn hàng". Đơn đã thanh toán trước nhưng chưa giao vẫn phải nằm ở "Chờ giao hàng".
function sangBaoCao(p) {
  var ms = function (s) { return s ? new Date(s).getTime() : null; }, moc = function (tt) { var x = (p.nhatKy || []).filter(function (n) { return n.tt === tt; })[0]; return x ? ms(x.luc) : null; };
  var daIn = ['xu-ly', 'cho-lay', 'da-giao'].indexOf(p.trangThai) >= 0, het = p.trangThai === 'da-giao';
  return { id: 'online-' + p.ma, customer: p.ten, work: DICH_VU[p.dv].ten + ' online ' + p.ma, item: p.tomTat, total: p.soTien, note: p.ghiChu, nguon: 'online', taoAt: ms(p.luc),
    status: p.trangThai === 'huy' ? 'huy' : het ? 'thanhtoan' : daIn ? 'inxong' : 'mau', inAt: moc('dang-in'), printedAt: daIn ? moc('xu-ly') || moc('cho-lay') || ms(p.luc) : null,
    sauIn: p.sauIn.length ? p.sauIn.map(function (x) { return x.ten; }).join(' + ') : 'None', xlAt: daIn && p.sauIn.length && !conViec_(p) ? moc('cho-lay') || ms(p.luc) : null,
    cachTra: p.tra ? p.tra.cach : null, paidAt: p.tra ? ms(p.tra.luc) : null, pickedAt: het ? moc('da-giao') || Date.now() : null };
}

// Mỗi ngày: xóa đơn đã xong hoặc bỏ dở quá 7 ngày. Đơn đã thanh toán mà chưa giao thì giữ, không xóa.
function donCuChung(kho) {
  var moc = kho.bayGio().getTime() - CH_CHUNG.giuNgay * 864e5;
  return dsDon(kho).filter(function (p) {
    if (['cho-tien', 'huy', 'da-giao'].indexOf(p.trangThai) < 0 || new Date(p.nhatKy[p.nhatKy.length - 1].luc).getTime() > moc) return false;
    p.to.forEach(function (t) { if (t.tep) kho.xoa('Lenh in/' + t.tep); });
    kho.xoa('Lenh in/' + p.ma + '.json'); kho.xoa('Lenh in/kq-' + p.ma + '.json'); kho.xoaThuMuc('Don/' + p.ma);
    return true;
  }).map(function (p) { return p.ma; });
}

if (NOI_NODE) module.exports = { DICH_VU: DICH_VU, BUOC: BUOC, taoMa: taoMa, nhanDonChung: nhanDonChung, nhanTienChung: nhanTienChung, nhanTienMatChung: nhanTienMatChung, nhanKetQuaIn: nhanKetQuaIn, tiemBaoDaIn: tiemBaoDaIn, xongSauIn: xongSauIn, giaoHang: giaoHang, huyDon: huyDon, trangThaiChung: trangThaiChung, dsDon: dsDon, docDonC: docDonC, tuPhieuCu: tuPhieuCu, sangBaoCao: sangBaoCao, donCuChung: donCuChung };
