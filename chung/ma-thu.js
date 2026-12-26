/* Ô "Có mã dùng thử?" ngay trên mã QR thanh toán của đơn Photo (PH) và In hình (IH).
 * Ảnh thẻ có ô riêng trong trang đặt, dùng chung một mã và một cuốn sổ. Menu và Tem điều không áp dụng.
 * Máy chủ kiểm hết: mỗi số điện thoại một lượt, đơn từ 35.000đ trở xuống. Ở đây chỉ báo sớm cho khách đỡ chờ. */
{
  const TOI_DA = 35000;
  const el = (t, c, vi, en) => { const e = document.createElement(t); if (c) e.className = c; if (vi) e.append(vi); if (en) { const i = document.createElement('i'); i.className = 'en'; i.lang = 'en'; i.textContent = en; e.append(' ', i); } return e; };
  const LOI = {
    maThuSai: ['Mã dùng thử không đúng hoặc đã ngưng.', 'This code is not valid.'], maThuHet: ['Mã dùng thử đã hết lượt.', 'This code has been fully used.'],
    soDaThu: ['Số điện thoại này đã dùng lượt thử rồi, mỗi số chỉ được 1 lần.', 'This phone number has already used its free trial.'],
    quaTien: ['Mã dùng thử chỉ áp dụng cho đơn từ 35.000đ trở xuống.', 'The code works for orders up to 35,000đ.'], sdt: ['Số điện thoại trong đơn chưa dùng được cho mã này.', 'This phone number cannot be used.'],
    maThuDv: ['Mã dùng thử chỉ áp dụng cho Photo, ẢNH THẺ và In hình.', 'For documents, ID photos and photo prints only.'] };
  const duong = ma => ma.startsWith('PH') ? (typeof API_PHOTO === 'string' ? API_PHOTO : '') : ma.startsWith('IH') ? (typeof API_CHUNG === 'string' ? API_CHUNG : '') : '';
  const kho = new Map();
  function oMa(ma, tien) {
    if (kho.has(ma)) return kho.get(ma);
    const d = el('details', 'ma-thu-chung'), f = el('form'), o = el('input'), n = el('button', '', 'Áp dụng', 'Apply'), b = el('p', 'mt-bao'); d.dataset.khongDich = '';
    o.autocomplete = 'off'; o.autocapitalize = 'characters'; o.spellcheck = false; o.setAttribute('aria-label', 'Mã dùng thử / Trial code'); n.type = 'submit'; b.setAttribute('role', 'status');
    const noi = (vi, en, loi) => { b.classList.toggle('loi-ma', !!loi); b.replaceChildren(...el('p', '', vi, en).childNodes); };
    f.append(o, n); d.append(el('summary', '', 'Có mã dùng thử?', 'Have a trial code?'), f, b);
    f.onsubmit = async e => {
      e.preventDefault(); const m = o.value.trim(); if (!m) { noi('Anh/chị nhập mã trước giúp.', 'Please enter the code.', 1); o.focus(); return; }
      if (tien > TOI_DA) return noi(...LOI.quaTien, 1);
      n.disabled = true; noi('Đang kiểm mã...', 'Checking...');
      try {
        const j = await (await fetch(duong(ma) + '?hd=maThu', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ma, maDon: ma, maThu: m }) })).json();
        if (j.loi) return noi(...(LOI[j.loi] || ['Chưa dùng được mã. Anh/chị thử lại giúp.', 'Please try again.']), 1);
        f.remove(); d.classList.add('duoc'); noi('Đã nhận mã. Đơn này miễn phí, đang chuyển vào máy in, anh/chị không cần thanh toán.', 'Code accepted. This order is free, no payment needed.');
        dispatchEvent(new CustomEvent('ma-thu-xong', { detail: ma }));
      } catch { noi('Mạng yếu, chưa gửi được mã. Anh/chị bấm lại giúp.', 'Weak connection, please try again.', 1); }
      finally { n.disabled = false; }
    };
    if (window.CHE_DO_THU) { // chạy thử: khách đã nhập mã trước khi đặt, nộp luôn cho đơn vừa tạo
      d.open = true; let cho = ''; try { cho = sessionStorage.getItem('ma-thu-cho') || ''; sessionStorage.removeItem('ma-thu-cho'); } catch { }
      if (cho) { o.value = cho; setTimeout(() => f.requestSubmit(), 50); }
    }
    kho.set(ma, d); return d;
  }
  function gan() {
    document.querySelectorAll('img[src*="qr.sepay.vn/img"]').forEach(a => {
      const p = new URL(a.src).searchParams, ma = (p.get('des') || '').match(/(PH|IH)\d{4}[A-HJKMNP-Z2-9]{4}/)?.[0], sau = a.closest('#o-qr') || a; if (!ma || !duong(ma)) return;
      const d = oMa(ma, +p.get('amount')), cu = sau.previousElementSibling; if (cu === d) return;
      if (cu?.classList.contains('ma-thu-chung')) cu.remove(); sau.before(d);
    });
  }
  let hen; new MutationObserver(() => { cancelAnimationFrame(hen); hen = requestAnimationFrame(gan); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  gan();
}
