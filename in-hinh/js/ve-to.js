// Đọc hình / PDF và vẽ tờ giấy. Dùng chung cho In hình và Menu.
const VeTo = (() => {
  const TI = Math.SQRT2;
  let so = 0;
  const thu = (nguon, w, h, max) => {
    const t = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * t)); c.height = Math.max(1, Math.round(h * t));
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(nguon, 0, 0, c.width, c.height);
    return c;
  };
  // dung: khung đứng hay nằm; xoay: số lần xoay 90 độ
  // vung: vùng khách chọn để in, tính từ 0 tới 1 trên hình đã xoay; null là lấy cả hình.
  // Mỗi cách canh nhớ vùng chọn riêng (phu: phủ kín, vua: giữ nguyên) nên đổi cách canh không làm mất phần hình nào
  const tamHinh = (nguon, w, h, ten, pdf) => {
    const anh = thu(nguon, w, h, 1600);
    return { id: ++so, ten, w, h, pdf: !!pdf, anh, nho: thu(anh, anh.width, anh.height, 520), dung: h >= w, xoay: 0, vung: { phu: null, vua: null }, ban: 1, kho: '', layIn: async () => nguon, toIn: null };
  };
  // layIn: lấy lại hình gốc đủ nét lúc xuất file in. toIn: hình đó, chỉ có trong lúc đang vẽ tờ in
  async function docHinh(f) {
    const b = await createImageBitmap(f), r = tamHinh(b, b.width, b.height, f.name);
    b.close();
    r.layIn = async max => { const g = await createImageBitmap(f), c = thu(g, g.width, g.height, max); g.close(); return c; };
    return r;
  }
  async function vePdf(f, trang, max) {
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise;
    try {
      const p = await pdf.getPage(trang), g = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: max / Math.max(g.width, g.height) }), c = document.createElement('canvas');
      c.width = v.width; c.height = v.height; await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; return c;
    } finally { pdf.destroy(); }
  }
  async function docPdf(f, toiDa) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
    // isEvalSupported tắt để file lạ không chạy được mã trong trang
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise, ra = [];
    try {
      if (pdf.numPages > toiDa) throw Object.assign(new Error(), { nhieuTrang: pdf.numPages });
      for (let i = 1; i <= pdf.numPages; i++) {
        const p = await pdf.getPage(i), g = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: 1600 / Math.max(g.width, g.height) });
        const c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
        await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
        ra.push(tamHinh(c, c.width, c.height, pdf.numPages > 1 ? `${f.name}, trang ${i}` : f.name, true)); ra.at(-1).layIn = max => vePdf(f, i, max);
      }
    } finally { pdf.destroy(); }
    return ra;
  }
  const tiLeKhung = h => h.dung ? 1 / TI : TI;
  const coXoay = (h, a) => h.xoay % 2 ? [a.height, a.width] : [a.width, a.height];
  // Hình chữ nhật lớn nhất có tỉ lệ r nằm giữa vùng v
  function lotVao(v, r) {
    const w = Math.min(v.w, v.h * r), h = w / r;
    return { x: v.x + (v.w - w) / 2, y: v.y + (v.h - h) / 2, w, h };
  }
  // Phần hình sẽ in, tính bằng điểm ảnh trên hình a đã xoay
  function vungIn(h, kieu, a = h.anh) {
    const [iw, ih] = coXoay(h, a), c = h.vung[kieu] ?? { x: 0, y: 0, w: 1, h: 1 };
    const v = { x: c.x * iw, y: c.y * ih, w: c.w * iw, h: c.h * ih };
    return kieu === 'phu' ? lotVao(v, tiLeKhung(h)) : v;
  }
  const nguyen = h => ({ ...h, vung: { phu: null, vua: null } }); // như lúc chưa chọn vùng
  // Hình lệch tỉ lệ giấy bao nhiêu (0 tới 1): cũng là phần hình bị mất, hoặc phần viền trắng
  function lech(h, kieu) {
    if (kieu === 'phu' && h.vung.phu) return 0; // khách đã tự chọn vùng đúng khổ giấy
    const v = vungIn(kieu === 'phu' ? nguyen(h) : h, 'vua', { width: h.w, height: h.h }), r = v.w / v.h / tiLeKhung(h);
    return 1 - Math.min(r, 1 / r);
  }
  // Vẽ nguyên hình đã xoay, góc trái trên ở (0, 0), phóng s lần
  function veXoay(x, h, a, s) {
    const [iw, ih] = coXoay(h, a);
    x.save(); x.scale(s, s); x.translate(iw / 2, ih / 2); x.rotate(h.xoay * Math.PI / 2);
    x.imageSmoothingQuality = 'high'; x.drawImage(a, -a.width / 2, -a.height / 2); x.restore();
  }
  // Vẽ một hình vào khung có tâm (cx, cy); W x H tính theo chiều riêng của hình, quay là số lần xoay 90 độ
  function veKhung(x, h, cx, cy, W, H, kieu, quay, net) {
    const a = h.toIn ?? (net ? h.anh : h.nho), v = vungIn(h, kieu, a), s = Math.min(W / v.w, H / v.h);
    x.save();
    x.translate(cx, cy); if (quay) x.rotate(quay * Math.PI / 2);
    x.beginPath(); x.rect(-v.w * s / 2, -v.h * s / 2, v.w * s, v.h * s); x.clip();
    x.translate(-(v.x + v.w / 2) * s, -(v.y + v.h / 2) * s);
    veXoay(x, h, a, s);
    x.restore();
  }
  // Chọn chiều giấy theo đa số hình rồi chia ô: 1, 2, 4, 8, 16
  function chiaO(hinh, soO) {
    const oDung = hinh.filter(h => h.dung).length * 2 >= hinh.length, chan = [2, 8].includes(soO);
    const dung = oDung !== chan, [c, r] = { 1: [1, 1], 2: [1, 2], 4: [2, 2], 8: [2, 4], 16: [4, 4] }[soO];
    return { dung, oDung, cot: dung ? c : r, hang: dung ? r : c };
  }
  function veTo(c, hinh, soO, kieu, canh, net) {
    const o = chiaO(hinh, soO), x = c.getContext('2d');
    c.width = Math.round(o.dung ? canh / TI : canh); c.height = Math.round(o.dung ? canh : canh / TI);
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    const w = c.width / o.cot, h = c.height / o.hang;
    for (let i = 0; i < soO; i++) {
      const cx = (i % o.cot + .5) * w, cy = (Math.floor(i / o.cot) + .5) * h, p = hinh[i];
      if (!p && net === 'in') continue; // ô trống in ra giấy trắng
      if (!p) { x.fillStyle = '#eef2ff'; x.fillRect(cx - w / 2 + 2, cy - h / 2 + 2, w - 4, h - 4); continue; }
      const quay = p.dung !== o.oDung;
      veKhung(x, p, cx, cy, quay ? h : w, quay ? w : h, kieu, quay, net);
    }
    x.strokeStyle = '#fff'; x.lineWidth = Math.max(1, canh / 160); x.beginPath();
    for (let i = 1; i < o.cot; i++) { x.moveTo(i * w, 0); x.lineTo(i * w, c.height); }
    for (let i = 1; i < o.hang; i++) { x.moveTo(0, i * h); x.lineTo(c.width, i * h); }
    x.stroke();
  }
  // Độ nét khi in: số điểm ảnh trên một inch
  function doNet(h, kho, soO, kieu) {
    if (h.pdf) return 999;
    const [a, b] = KHO_MM[kho], canh = { 1: [a, b], 2: [b / 2, a], 4: [a / 2, b / 2], 8: [b / 4, a / 2], 16: [a / 4, b / 4] }[soO];
    const [W, H] = h.dung ? canh : [canh[1], canh[0]], v = vungIn(h, kieu, { width: h.w, height: h.h });
    return 25.4 / Math.min(W / v.w, H / v.h);
  }
  return { docHinh, docPdf, tamHinh, vungIn, lotVao, tiLeKhung, coXoay, nguyen, lech, veXoay, veKhung, veTo, doNet, TI };
})();
