// Bảng giá In hình và Menu. Đổi giá chỉ cần sửa trong GIA_IN.
const GIA_IN = {
  // in: giá một tờ, ep: ép plastic một tờ, mat2: in thêm mặt sau (chỉ menu), toiDa: số hình ghép nhiều nhất (mỗi hình nhỏ nhất A7)
  kho: {
    A6: { ten: 'A6', in: 10000, ep: 5000, toiDa: 2 },
    A5: { ten: 'A5', in: 15000, ep: 5000, toiDa: 4 },
    A4: { ten: 'A4', in: 20000, ep: 10000, mat2: 5000, toiDa: 8 },
    A3: { ten: 'A3', in: 30000, ep: 15000, mat2: 10000, toiDa: 16 },
    A6N: { ten: 'A6 in nhiệt', in: 35000, ep: 5000, toiDa: 2 }
  },
  ghep: 5000,
  lamMenu: 10000, // làm menu từ giấy ghi món, tính một lần cho mỗi menu dù in mấy tờ
  // true: hình đầu nằm trong giá giấy, từ hình thứ 2 mới cộng (2 hình trên A6 = 15.000đ)
  // false: ghép thì hình nào cũng cộng (2 hình trên A6 = 20.000đ)
  mienHinhDau: true
};
const KHO_MM = { A6: [105, 148], A6N: [105, 148], A5: [148, 210], A4: [210, 297], A3: [297, 420] };

// Một tờ: { kho, soHinh, haiMat, ep }
function tienTo(t, g = GIA_IN) {
  const k = g.kho[t.kho], n = t.soHinh > 1 ? t.soHinh - (g.mienHinhDau ? 1 : 0) : 0;
  const r = { in: k.in, hinhThem: n, ghep: n * g.ghep, mat2: t.haiMat ? k.mat2 : 0, ep: t.ep ? k.ep : 0 };
  r.tong = r.in + r.ghep + r.mat2 + r.ep;
  return r;
}
// Cả đơn: mỗi loại tờ có thêm ban (số tờ giống nhau). Trả về các dòng tiền và tổng.
function tienDon(ds, g = GIA_IN, soMenuLam = 0) {
  const dong = new Map();
  let tong = 0, to = 0;
  const cong = (ten, so, dv, tien) => {
    if (!so) return;
    const o = dong.get(ten) ?? { ten, so: 0, dv, tien: 0 };
    o.so += so; o.tien += tien; dong.set(ten, o);
  };
  for (const t of ds) {
    const r = tienTo(t, g), k = g.kho[t.kho].ten;
    cong('In ' + k, t.ban, 'tờ', r.in * t.ban);
    cong('Ghép thêm hình', r.hinhThem * t.ban, 'hình', r.ghep * t.ban);
    if (t.haiMat) cong('In thêm mặt sau ' + k, t.ban, 'tờ', r.mat2 * t.ban);
    if (t.ep) cong('Ép plastic ' + k.slice(0, 2), t.ban, 'tờ', r.ep * t.ban);
    tong += r.tong * t.ban; to += t.ban;
  }
  cong('Làm menu từ giấy ghi món', soMenuLam, 'menu', soMenuLam * g.lamMenu);
  tong += soMenuLam * g.lamMenu;
  return { dong: [...dong.values()], tong, to };
}
// Chia hình vào các tờ, mỗi tờ tối đa moiTo hình; các tờ giống hệt nhau gộp lại
function chiaTo(ds, moiTo) {
  const o = ds.flatMap(h => Array(h.ban).fill(h)), ra = [];
  for (let i = 0; i < o.length; i += moiTo) {
    const hinh = o.slice(i, i + moiTo), cu = ra.at(-1);
    if (cu && cu.hinh.length === hinh.length && cu.hinh.every((h, j) => h === hinh[j])) cu.ban++;
    else ra.push({ hinh, ban: 1 });
  }
  return ra;
}
if (typeof module !== 'undefined') module.exports = { GIA_IN, tienTo, tienDon, chiaTo };
