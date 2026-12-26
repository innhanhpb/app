/* Nút nổi "Hướng dẫn" chung cho cả năm dịch vụ. Mỗi mục một video trong huong-dan/, riêng Ảnh thẻ đang dùng hình.
 * Có video ảnh thẻ: chép vào huong-dan/anh-the.mp4 (kèm anh-the.jpg làm hình bìa) rồi đổi dòng 'anh-the' bên dưới thành 'video'. */
{
  const BAI = { photo: ['Hướng dẫn đặt Photo', 'video'], 'anh-the': ['Hướng dẫn làm Ảnh thẻ', 'hinh'], 'in-hinh': ['Hướng dẫn In hình', 'video'], menu: ['Hướng dẫn làm Menu', 'video'], 'tem-dieu': ['Hướng dẫn đặt Tem điều', 'video'] };
  const nut = document.createElement('button'), hop = document.createElement('dialog');
  nut.type = 'button'; nut.id = 'hd-nut'; nut.setAttribute('aria-label', 'Xem hướng dẫn');
  nut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13a1 1 0 0 0 1.500.900l10.500-6.500a1 1 0 0 0 0-1.800L9.500 4.600A1 1 0 0 0 8 5.500z" fill="currentColor"/></svg><span><b>Hướng dẫn</b></span>';
  hop.id = 'hd-hop'; hop.setAttribute('aria-labelledby', 'hd-ten'); hop.innerHTML = '<div class="hd-dau"><h2 id="hd-ten"></h2><button type="button" id="hd-dong">Đóng</button></div><div id="hd-xem"></div>';
  document.body.append(nut, hop);
  const xem = hop.querySelector('#hd-xem'), muc = () => document.querySelector('nav a[aria-current]')?.dataset.m;
  let hen; const theo = () => { nut.hidden = !BAI[muc()]; nut.classList.remove('gon'); clearTimeout(hen); hen = setTimeout(() => nut.classList.add('gon'), 6000); }; // mở mục mới thì hiện chữ 6 giây rồi thu nhỏ
  nut.onclick = () => {
    const m = muc(), b = BAI[m]; if (!b) return; hop.querySelector('#hd-ten').textContent = b[0];
    let e; if (b[1] === 'video') { e = document.createElement('video'); e.controls = e.playsInline = e.autoplay = true; e.poster = `huong-dan/${m}.jpg?v=4`; e.src = `huong-dan/${m}.mp4?v=4`; } else { e = new Image(); e.alt = 'Năm bước làm ảnh thẻ trên điện thoại'; e.src = `huong-dan/${m}.webp?v=4`; }
    xem.replaceChildren(e);
    if (window.CHE_DO_THU) { const p = document.createElement('p'); p.style.cssText = 'margin:0;padding:12px 16px;background:#fff7f0;color:#1d2440;font-size:16px;line-height:1.4'; p.dataset.khongDich = ''; p.innerHTML = 'App đang chạy thử: thay bước thanh toán bằng nhập mã dùng thử, hoặc nhắn Zalo cho tiệm.<br><small>Trial run: enter a trial code instead of paying, or message us on Zalo.</small>'; xem.prepend(p); }
    hop.showModal();
  };
  hop.querySelector('#hd-dong').onclick = () => hop.close();
  hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
  hop.addEventListener('close', () => { xem.querySelector('video')?.pause(); xem.replaceChildren(); });
  addEventListener('hashchange', theo); theo();
}
