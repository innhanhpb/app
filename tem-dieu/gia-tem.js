/* Giá tem A3 và số tem trên một tờ. Sửa giá ở đây rồi chép sang may-chu/gia-tem.js.
 * Giá: đúng bảng "Giá tem nhãn khổ A3" trong trang Nội quy tiệm In nhanh PB (đọc ngày 25/12/2026).
 * Số tem: theo khuôn A3 của tiệm. */
var GIA_TEM = { toiThieu: 5, buoc: 5, toiDa: 5000, bac: [[5, 10000], [10, 8000], [100, 7600], [200, 7500], [300, 7400], [400, 7300], [500, 7200], [600, 7100], [700, 7000], [800, 6900], [900, 6800], [1000, 6700]],
  tron: { 8: 13, 8.5: 12, 9: 11, 9.5: 11, 10: 11, 10.5: 8, 11: 8, 11.5: 7, 12: 6 }, ngang: 12, dung: 12 };
function temTrenTo(kieu, co) { return kieu === 'tron' ? GIA_TEM.tron[co] || 0 : GIA_TEM[kieu] || 0; }
function toHopLe(to) { return to >= GIA_TEM.toiThieu && to <= GIA_TEM.toiDa && to % GIA_TEM.buoc === 0; }
function tienTem(kieu, co, to) {
  var moi = temTrenTo(kieu, co), gia = 0;
  if (!moi || !toHopLe(to)) return null;
  GIA_TEM.bac.forEach(function (b) { if (to >= b[0]) gia = b[1]; });
  return { tem: moi * to, moiTo: moi, gia: gia, tong: gia * to };
}
if (typeof module !== 'undefined') module.exports = { GIA_TEM: GIA_TEM, temTrenTo: temTrenTo, toHopLe: toHopLe, tienTem: tienTem };
