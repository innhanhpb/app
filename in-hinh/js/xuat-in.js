/* Xuất từng tờ in thành một PDF đúng khổ giấy, lấy lại hình gốc cho đủ nét. Giấy luôn để đứng:
 * tờ nằm thì xoay 90 độ, mặt sau xoay ngược chiều mặt trước để lật giấy theo cạnh dài là hai mặt cùng chiều đọc. */
const XuatIn = (() => {
  const CANH = { A6: 1748, A6N: 1748, A5: 2480, A4: 3508, A3: 4134 }, TOI_DA = 27 * 1048576; // A3 250 dpi, còn lại 300 dpi
  const enc = new TextEncoder();
  const noi = ds => { const n = ds.reduce((s, d) => s + d.length, 0), o = new Uint8Array(n); let i = 0; for (const d of ds) { o.set(d, i); i += d.length; } return o; };
  function taoPdf(trang, [w, h]) { // trang: [{ jpg, w, h }]
    const pt = n => (n * 72 / 25.4).toFixed(3), ds = [], moc = []; let dai = 0;
    const them = x => { const b = typeof x === 'string' ? enc.encode(x) : x; ds.push(b); dai += b.length; };
    const vat = (so, dau, than) => { moc[so] = dai; them(`${so} 0 obj\n${dau}`); if (than) { them('\nstream\n'); them(than); them('\nendstream'); } them('\nendobj\n'); };
    them('%PDF-1.4\n');
    vat(1, '<</Type/Catalog/Pages 2 0 R>>');
    vat(2, `<</Type/Pages/Count ${trang.length}/Kids[${trang.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    trang.forEach((t, i) => {
      const a = 3 + i * 3, ve = enc.encode(`q ${pt(w)} 0 0 ${pt(h)} 0 0 cm /H Do Q`);
      vat(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pt(w)} ${pt(h)}]/Resources<</XObject<</H ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`);
      vat(a + 1, `<</Type/XObject/Subtype/Image/Width ${t.w}/Height ${t.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${t.jpg.length}>>`, t.jpg);
      vat(a + 2, `<</Length ${ve.length}>>`, ve);
    });
    const x = dai; them(`xref\n0 ${moc.length}\n0000000000 65535 f \n` + moc.slice(1).map(m => String(m).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${moc.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return noi(ds);
  }
  const dung = (c, sau) => { // xoay tờ nằm thành đứng
    if (c.height >= c.width) return c;
    const o = document.createElement('canvas'), x = o.getContext('2d'); o.width = c.height; o.height = c.width;
    if (sau) { x.translate(0, o.height); x.rotate(-Math.PI / 2); } else { x.translate(o.width, 0); x.rotate(Math.PI / 2); }
    x.drawImage(c, 0, 0); return o;
  };
  const jpg = async (c, q) => { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (!b) throw new Error('canvas'); return new Uint8Array(await b.arrayBuffer()); };
  const b64 = u => new Promise((r, l) => { const f = new FileReader(); f.onload = () => r(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = l; f.readAsDataURL(new Blob([u], { type: 'application/pdf' })); });
  async function motTo(t, { kieu, laMenu }, q) {
    const canh = CANH[t.kho], hinh = [...new Set(t.hinh.filter(Boolean))], trang = [];
    const can = Math.min(5000, Math.round(canh * (t.soHinh > 1 && !t.tu ? 1.4 / Math.sqrt(t.soO) : t.tu && t.soHinh > 2 ? .8 : 1.3)));
    try {
      for (const h of hinh) h.toIn = await h.layIn(can);
      for (const [i, bo] of (t.haiMat ? t.hinh.map(h => [h]) : [t.hinh]).entries()) {
        const c = document.createElement('canvas');
        if (t.tu) GhepTuDo.ve(c, t.tu, t.kho, canh, true); else VeTo.veTo(c, bo, t.soO, kieu, canh, 'in');
        const d = dung(c, i === 1); trang.push({ jpg: await jpg(d, q), w: d.width, h: d.height }); c.width = d.width = 0; // trả bộ nhớ, điện thoại yếu hay hết
      }
    } finally { for (const h of hinh) h.toIn = null; }
    return taoPdf(trang, KHO_MM[t.kho]);
  }
  async function xuat(ts, o) {
    for (const q of [.92, .8]) {
      const ra = []; let nang = 0;
      for (const [i, t] of ts.entries()) { o.bao?.(i + 1, ts.length); const p = await motTo(t, o, q); nang += p.length; if (nang > TOI_DA) break; ra.push(await b64(p)); }
      if (ra.length === ts.length) return ra;
    }
    throw Object.assign(new Error(), { nang: true });
  }
  return { xuat };
})();
