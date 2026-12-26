/* CHẾ ĐỘ CHẠY THỬ (anh Hiếu dặn 26/12/2026): không thu tiền, giá chỉ để tham khảo.
 * Có mã dùng thử thì đặt được, tiệm in thật. Không có mã thì gửi báo giá qua Zalo hoặc gọi tiệm.
 * MỞ LẠI THANH TOÁN: đổi true thành false ở dòng dưới. Bản cũ nguyên vẹn còn ở nhánh "ban-co-thanh-toan".
 * Nạp ở khung app, trong trang In hình/Menu, Tem điều, và được app.js đưa vào khung Photo, Ảnh thẻ. */
window.CHE_DO_THU = true;
if (window.CHE_DO_THU) {
  const $ = i => document.getElementById(i), GOI = '0364020184', TOI_DA = 35000;
  const el = (t, c, vi, en) => { const e = document.createElement(t); if (c) e.className = c; if (vi) e.append(vi); if (en) { const i = document.createElement('i'); i.className = 'en'; i.lang = 'en'; i.textContent = en; e.append(' ', i); } return e; };
  document.documentElement.classList.add('chay-thu');
  document.head.append(el('style', '', `
.chay-thu :is(.tra-tien,.o-qr,.o-qr+p,#phan-tra-tien,#hop-ho-tro,#in-luon){display:none!important}
.co-ctt #hd-nut{display:none!important}
.chay-thu .ck>:not(.ma-thu-chung){display:none!important}
.ctt{margin:16px 0;padding:16px;border:2px solid #f26200;border-radius:16px;background:#fff7f0;color:#1d2440;font-size:16px;line-height:1.45;text-align:left}
.ctt b.t{display:block;font-size:18px;color:#0a1a5c}.ctt p{margin:4px 0 0}.ctt .en{display:block;margin:0!important;padding:0;font-style:normal;font-weight:400;font-size:14px;color:#5b6279}
.ctt label{display:block;margin:14px 0 0;font-weight:700;color:#0a1a5c}.ctt input{display:block;width:100%;min-height:50px;margin:6px 0 0;padding:0 12px;border:1.5px solid #b9c4ea;border-radius:12px;background:#fff;color:#0a1a5c;font:inherit;font-size:17px;font-weight:700;text-transform:uppercase;box-sizing:border-box}
.ctt .loi-ctt{margin-top:8px;color:#b3261e;font-weight:600}.ctt .loi-ctt:empty{display:none}
.ctt .hai{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.ctt .hai :is(a,button){display:grid;place-content:center;width:100%;min-height:54px;margin:0;padding:6px 8px;border:0;border-radius:12px;background:#0068ff;color:#fff;font:inherit;font-weight:700;line-height:1.25;text-align:center;text-decoration:none;box-sizing:border-box;cursor:pointer}.ctt .hai a{background:#0a1a5c}.ctt .hai .en{color:inherit}
.ctt .da-chep{margin-top:10px;color:#14663a;font-weight:600}.ctt .da-chep:empty{display:none}
.ctt-hop{width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 24px);padding:0;border:0;border-radius:18px;box-sizing:border-box;overflow:auto}.ctt-hop::backdrop{background:#050c32b0}.ctt-hop .ctt{margin:0}.ctt-hop pre{margin:12px 0 0;padding:12px;border-radius:12px;background:#fff;color:#1d2440;font:inherit;font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere}
.ctt-hop .dong{width:100%;min-height:48px;margin:10px 0 0;border:1.5px solid #b9c4ea;border-radius:12px;background:#fff;color:#0a1a5c;font:inherit;font-weight:700;cursor:pointer}`));

  /* Chữ còn nói chuyện tiền thì đổi sang chữ chạy thử. Chỉ đổi đúng nguyên câu, không đụng chữ khách gõ. */
  const DOI = new Map(Object.entries({
    'Đặt in, lấy mã QR': 'Đặt hàng bằng mã', 'Order and get QR code': 'Order with a code', 'Kiểm tra lần cuối trước khi thanh toán': 'Kiểm tra lần cuối trước khi đặt hàng', 'Thanh toán xong, máy tự in': 'Tiệm nhận mã xong là in',
    'Thanh toán': 'Nhập mã', 'Pay': 'Code', 'Payment': 'Code', 'Đã chốt đơn, chờ thanh toán': 'Đã đặt hàng, chờ nhận mã', 'Order placed, waiting for payment': 'Order placed, checking code', 'Đã nhận tiền': 'Đã nhận mã', 'Payment received': 'Code accepted',
    'Đã nhận tiền, đang đưa tài liệu lên máy in.': 'Đã nhận mã, đang đưa tài liệu lên máy in.', 'Payment received, sending to the printer.': 'Code accepted, sending to the printer.',
    'Đơn sẽ được in ngay khi tiệm nhận đủ tiền.': 'Đơn dùng mã, tiệm không thu tiền.', 'Tiền in': 'Giá tham khảo' }));
  const doi = goc => { const w = document.createTreeWalker(goc, 4); for (let n = w.currentNode.nodeType === 3 ? w.currentNode : w.nextNode(); n; n = w.nextNode()) { const c = n.data.trim(), m = DOI.get(c); if (m && !/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName)) n.data = n.data.replace(c, m); } };

  /* Khối chạy thử: ô mã (nếu dịch vụ dùng được mã), nút gửi báo giá Zalo và nút gọi */
  function khoi(layChu, coMa) {
    const k = el('div', 'ctt'), loi = el('p', 'loi-ctt'), chep = el('p', 'da-chep'), hai = el('div', 'hai'); k.dataset.khongDich = ''; loi.setAttribute('role', 'alert'); chep.setAttribute('role', 'status');
    k.append(el('b', 't', 'App đang chạy thử, chưa thu tiền', 'Trial run, no payment is taken'), el('p', '', 'Giá trên app chỉ để tham khảo.', 'Prices are for reference only.'));
    let o = null;
    if (coMa) {
      const l = el('label', '', 'Mã dùng thử', 'Trial code'); o = el('input'); o.autocomplete = 'off'; o.autocapitalize = 'characters'; o.spellcheck = false; l.append(o);
      k.append(el('p', '', 'Có mã thì đặt hàng được ngay, tiệm in thật và không thu tiền. Đơn đến 35.000đ, mỗi số điện thoại 1 lần.', 'With a code we print your order for free: up to 35,000đ, one per phone number.'), l, loi);
      o.oninput = () => { loi.textContent = ''; };
    }
    const z = el('button', '', coMa ? 'Chưa có mã, nhắn Zalo' : 'Nhắn Zalo để đặt', coMa ? 'No code? Zalo us' : 'Order on Zalo'), g = el('a', '', 'Gọi tiệm', 'Call us'); z.type = 'button'; g.href = 'tel:' + GOI; hai.append(z, g); k.append(hai, chep);
    z.onclick = async () => {
      const w = open('https://zalo.me/' + GOI, '_blank'); if (w) w.opener = null; let duoc = true;
      try { await navigator.clipboard.writeText(layChu()); } catch { duoc = false; }
      chep.replaceChildren(...(duoc ? el('p', '', 'Đã chép báo giá. Anh/chị dán vào Zalo rồi gửi kèm file giúp.', 'Quote copied. Paste it in Zalo and attach your file.') : el('p', '', 'Anh/chị chụp màn hình báo giá rồi gửi qua Zalo giúp.', 'Please send us a screenshot on Zalo.')).childNodes);
    };
    xem.observe(k);
    return { k, o, bao: (vi, en) => { loi.replaceChildren(...el('p', '', vi, en).childNodes); k.scrollIntoView({ block: 'center' }); o?.focus({ preventScroll: true }); } };
  }
  const chuViet = e => { const b = e?.cloneNode(true); b?.querySelectorAll('.en').forEach(x => x.remove()); if (b) { const w = document.createTreeWalker(b, 4), t = []; while (w.nextNode()) t.push(w.currentNode.data); return t.join(' ').replace(/\s+/g, ' ').trim(); } return ''; };
  // nút Hướng dẫn nằm ở khung app, tránh ra khi khối chạy thử đang hiện
  const goc = (() => { try { return parent.document.documentElement; } catch { return document.documentElement; } })(), xem = new IntersectionObserver(ds => goc.classList.toggle('co-ctt', ds.at(-1).isIntersecting));
  addEventListener('hashchange', () => goc.classList.remove('co-ctt'));
  const chan = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  const batBam = (id, viec) => addEventListener('click', e => { if (e.target.closest?.('#' + id) && viec() === false) chan(e); }, true);
  const tienCuoi = s => { const m = [...String(s).matchAll(/([\d.]+)\s*đ/g)].pop(); return m ? +m[1].replace(/\./g, '') : 0; };
  const DAU = 'Chào tiệm In Nhanh PB, em muốn đặt:\n';

  /* Photo và In hình: phải có mã mới gửi đơn. Mã được ma-thu.js nộp ngay khi đơn vừa tạo xong. */
  function ganMa(truoc) {
    const nut = $(truoc + 'xac-nhan'), tom = $(truoc + 'tom-tat'); if (!nut || !tom) return;
    const h = khoi(() => DAU + tom.innerText.trim(), true); nut.before(h.k);
    batBam(truoc + 'xac-nhan', () => {
      const m = h.o.value.trim(); if (!m) return h.bao('Anh/chị nhập mã dùng thử giúp. Chưa có mã thì nhắn Zalo cho tiệm.', 'Please enter a trial code, or message us on Zalo.'), false;
      if (tienCuoi(tom.innerText) > TOI_DA) return h.bao('Mã chỉ dùng cho đơn đến 35.000đ. Anh/chị bớt số lượng, hoặc nhắn Zalo cho tiệm.', 'The code covers orders up to 35,000đ.'), false;
      try { sessionStorage.setItem('ma-thu-cho', m); } catch { }
    });
  }
  function chay() {
    doi(document.body);
    new MutationObserver(ds => { for (const d of ds) { if (d.type === 'characterData') doi(d.target); else d.addedNodes.forEach(n => { if (n.nodeType === 1 || n.nodeType === 3) doi(n); }); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
    if ($('buoc-lai')) ganMa('');                       // Photo
    if ($('in-hinh-xac-nhan')) ganMa('in-hinh-');       // In hình
    if ($('menu-xac-nhan')) {                           // Menu: mã không áp dụng, chỉ báo giá
      $('menu-xac-nhan').before(khoi(() => DAU + 'Menu\n' + $('menu-tom-tat').innerText.trim(), false).k); $('menu-xac-nhan').style.display = 'none'; batBam('menu-xac-nhan', () => false);
    }
    if ($('buoc-xac-nhan') && $('dat-in')) {            // Ảnh thẻ: trang có sẵn ô mã, đưa ra ngoài cho dễ thấy
      const hop = $('hop-ma-thu'), coMa = () => /miễn phí/i.test($('tong').textContent), h = khoi(() => DAU + 'ẢNH THẺ, ' + $('tong').innerText.trim(), true);
      h.o.closest('label').remove(); hop.open = true; hop.querySelector('summary').textContent = 'Nhập mã dùng thử'; $('tong').before(h.k); h.k.querySelector('.hai').before(hop);
      const xet = () => { if (!coMa()) { h.bao('Anh/chị nhập mã rồi bấm Áp dụng giúp. Chưa có mã thì nhắn Zalo cho tiệm.', 'Please enter a trial code and tap Apply, or message us on Zalo.'); $('ma-thu').focus({ preventScroll: true }); return false; } };
      batBam('dat-in', xet); batBam('xac-nhan', xet); $('ma-thu').addEventListener('input', () => { h.k.querySelector('.loi-ctt').textContent = ''; });
    }
    const tem = $('don-tem');
    if (tem) {                                          // Tem điều: mã không áp dụng, chỉ báo giá
      const nut = document.querySelector('.dat'), g = i => $(i).value.trim(), chon = i => chuViet($(i)?.querySelector('[aria-pressed="true"]'));
      nut.dataset.khongDich = ''; nut.replaceChildren(...el('p', '', 'Xem báo giá', 'Get a quote').childNodes);
      addEventListener('submit', e => {
        if (e.target !== tem) return; chan(e);
        const nsx = [chon('nsx'), !$('o-nsx').hidden && 'NSX ' + g('ngay-nsx'), !$('o-thang').hidden && 'HSD ' + g('hsd') + ' tháng', !$('o-ngay').hidden && 'HSD ' + g('ngay-hsd')].filter(Boolean).join(', ');
        const chu = ['Tem điều: ' + chuViet($('tong-tem')), 'Kiểu: ' + [chon('kieu'), !$('o-co').hidden && chon('co') + ' cm'].filter(Boolean).join(', '), 'Mẫu số: ' + chon('mau'), 'Tên: ' + g('t-ten'), 'Loại: ' + chon('vi'), 'Thành phần: ' + g('t-tp'), 'Địa chỉ: ' + g('t-dc'), 'ĐT: ' + g('t-dt'), nsx, 'Giá tham khảo: ' + $('d-tien').textContent, `Người đặt: ${g('ho-ten')} ${g('sdt')}`].filter(Boolean).join('\n');
        const d = el('dialog', 'ctt-hop'), h = khoi(() => DAU + chu, false), dong = el('button', 'dong', 'Quay lại sửa', 'Go back'); dong.type = 'button'; dong.onclick = () => d.close(); d.onclose = () => d.remove();
        h.k.querySelector('.hai').before(el('pre', '', chu)); h.k.append(dong); d.append(h.k); document.body.append(d); d.showModal();
      }, true);
    }
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', chay) : chay();
}
