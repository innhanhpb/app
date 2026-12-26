/* Thanh toán ngay trên điện thoại: mở app ngân hàng, lưu mã QR, chép số tài khoản và nội dung.
 * Tự gắn dưới mọi mã QR chuyển khoản trên trang (Photo, Ảnh thẻ, Đơn hàng). Máy tính thì không hiện, khách quét bằng điện thoại như cũ.
 * Ngân hàng tự điền: theo danh sách của VietQR ngày 25/12/2026 (api.vietqr.io/v2/ios-app-deeplinks, android-app-deeplinks). */
{
  const DIEN_SAN = [['icb', 'VietinBank'], ['bidv', 'BIDV'], ['mb', 'MB Bank'], ['acb', 'ACB'], ['ocb', 'OCB']];
  const CHI_MO = [['vcb', 'Vietcombank'], ['tcb', 'Techcombank'], ['vba', 'Agribank'], ['vpb', 'VPBank'], ['tpb', 'TPBank'], ['vib-2', 'VIB'], ['shb', 'SHB'], ['hdb', 'HDBank'], ['lpb', 'LPBank'], ['cake', 'Cake'], ['timo', 'Timo'], ['eib', 'Eximbank']];
  const BIN = '970415'; // VietinBank
  const TRANG = 'https://innhanhpb.github.io/app/';
  const o = (ma, v) => ma + String(v.length).padStart(2, '0') + v;
  const crc = s => { let c = 0xffff; for (const k of s) { c ^= k.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; } return c.toString(16).toUpperCase().padStart(4, '0'); };
  window.maVietQR = (tk, tien, nd) => { const s = o('00', '01') + o('01', '12') + o('38', o('00', 'A000000727') + o('01', o('00', BIN) + o('01', tk)) + o('02', 'QRIBFTTA')) + o('53', '704') + o('54', String(tien)) + o('58', 'VN') + o('62', o('08', nd)) + '6304'; return s + crc(s); };
  // giữ đúng dạng link mẫu của VietQR: không mã hoá @ và :/, khoảng trắng là dấu +
  window.linkNganHang = (app, tk, tien, nd) => `https://dl.vietqr.io/pay?app=${app}&am=${tien}&tn=${nd.replace(/ /g, '+')}&ba=${tk}@icb&url=${TRANG}`;
  const el = (t, c, vi, en) => { const e = document.createElement(t); if (c) e.className = c; if (vi) e.append(vi); if (en) { const i = document.createElement('i'); i.className = 'en'; i.lang = 'en'; i.textContent = en; e.append(' ', i); } return e; };

  function veHinh(tk, tien, nd) { // hình QR có viền trắng và ghi rõ số tiền để khách khỏi nhầm trong thư viện ảnh
    const q = qrcode(0, 'M'); q.addData(maVietQR(tk, tien, nd)); q.make();
    const n = q.getModuleCount(), b = Math.floor(840 / n), le = Math.round((1080 - n * b) / 2), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1340;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 1080, 1340); x.fillStyle = '#000';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(le + j * b, 110 + i * b, b, b);
    x.textAlign = 'center'; x.fillStyle = '#0a1a5c'; const chu = (s, y, f) => { x.font = f + ' system-ui, -apple-system, Roboto, Arial, sans-serif'; x.fillText(s, 540, y); };
    chu('INNHANH PB', 72, '700 48px'); chu(Number(tien).toLocaleString('vi-VN') + 'đ', 1090, '700 84px'); chu(nd, 1175, '700 48px'); chu('VietinBank ' + tk, 1250, '400 42px'); return c;
  }
  const kho = new Map();
  window.khoiTraTien = (tk, tien, nd) => {
    const k = [tk, tien, nd].join('|'); if (kho.has(k)) return kho.get(k);
    const g = el('section', 'tra-tien'), bao = el('p', 'tt-bao'); g.dataset.khongDich = ''; bao.setAttribute('role', 'status');
    const noi = (vi, en) => bao.replaceChildren(...el('p', '', vi, en).childNodes);
    const dayNut = ds => { const d = el('div', 'tt-nh'); d.append(...ds.map(([ma, ten]) => { const a = el('a', '', ten); a.href = linkNganHang(ma, tk, tien, nd); a.target = '_blank'; a.rel = 'noopener'; return a; })); return d; };
    let tep, url; veHinh(tk, tien, nd).toBlob(b => { tep = new File([b], `QR ${nd}.png`, { type: 'image/png' }); url = URL.createObjectURL(b); }, 'image/png');
    const luu = el('button', 'tt-luu', 'Lưu mã QR vào máy', 'Save QR to phone'); luu.type = 'button';
    luu.onclick = async () => {
      if (!tep) return;
      try { if (navigator.canShare?.({ files: [tep] })) await navigator.share({ files: [tep] }); else { const a = el('a'); a.href = url; a.download = tep.name; a.click(); } noi('Lưu xong thì mở app ngân hàng, chọn quét QR rồi lấy ảnh này.', 'Then open your bank app, choose Scan QR and pick this image.'); }
      catch (e) { if (e.name !== 'AbortError') noi('Máy không cho lưu. Anh/chị chụp màn hình mã QR giúp.', 'Could not save. Please take a screenshot of the QR code.'); }
    };
    const chep = (vi, en, chu) => { const b = el('button', '', vi, en); b.type = 'button'; b.onclick = async () => { try { await navigator.clipboard.writeText(chu); noi('Đã chép: ' + chu, 'Copied'); } catch { noi('Giữ tay vào dòng này để chép: ' + chu, 'Press and hold to copy'); } }; return b; };
    const hai = el('div', 'tt-hai'); hai.append(chep('Chép số tài khoản', 'Copy account', tk), chep('Chép nội dung', 'Copy note', nd));
    g.append(el('h3', '', 'Thanh toán ngay trên máy này', 'Pay on this phone'), el('p', '', 'Bấm ngân hàng của anh/chị, app mở ra với số tiền và nội dung điền sẵn.', 'Tap your bank, details are filled in.'), dayNut(DIEN_SAN),
      el('h3', '', 'Ngân hàng khác', 'Other banks'), el('p', '', 'Lưu mã QR trước, rồi mở app ngân hàng, chọn quét QR và lấy ảnh vừa lưu.', 'Save the QR, then scan it from your photos.'), luu, bao, dayNut(CHI_MO), hai,
      el('p', 'tt-nho', 'Thanh toán xong anh/chị quay lại trang này, đơn tự báo đã nhận tiền. Giữ nguyên nội dung chuyển khoản.', 'Come back here after paying. Please keep the transfer note unchanged.'));
    kho.set(k, g); return g;
  };

  const goc = (() => { try { return parent.document.documentElement; } catch { return document.documentElement; } })();
  const thay = new Set(), xem = new IntersectionObserver(ds => { ds.forEach(d => d.isIntersecting ? thay.add(d.target) : thay.delete(d.target)); goc.classList.toggle('dang-tra', thay.size > 0); });
  function gan() {
    for (const i of thay) if (!i.isConnected) thay.delete(i);
    document.querySelectorAll('img[src*="qr.sepay.vn/img"],img[src*="img.vietqr.io/image/"]').forEach(a => { // Photo và Đơn hàng dùng SePay, Ảnh thẻ dùng VietQR
      const u = new URL(a.src), p = u.searchParams, tk = p.get('acc') || u.pathname.match(/\/(?:ICB|970415)-(\d+)-/i)?.[1], tien = p.get('amount'), nd = p.get('des') || p.get('addInfo'); if (!tk || !+tien || !nd) return;
      const cho = a.closest('#o-qr')?.parentElement || a.parentElement, g = khoiTraTien(tk, tien, nd), cu = cho.querySelector(':scope>.tra-tien');
      if (cu === g) return; cu?.remove();
      const sau = a.closest('#o-qr')?.nextElementSibling; sau ? sau.after(g) : cho.append(g); // Photo: ngay dưới dòng Nội dung
      xem.observe(g); xem.observe(a);
    });
  }
  let hen; new MutationObserver(() => { cancelAnimationFrame(hen); hen = requestAnimationFrame(gan); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  gan();
}
