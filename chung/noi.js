/* Nối một dịch vụ (Photo, Ảnh thẻ, In hình, Menu) vào app chung. Ba bên không cần biết nhau:
 *   dịch vụ -> app: { nb: 'san-sang' }  và  { nb: 'don', don: { ma, soTien, ten, sdt, ghiChu, tomTat, sauIn } }
 *   app -> dịch vụ: { nb: 'khach', ten, sdt }   điền sẵn tên và số điện thoại đã nhập ở dịch vụ khác
 * Mở riêng, ngoài app chung, thì file này không làm gì. */
if (parent !== window) {
  document.documentElement.classList.add('trong-app');
  const $ = i => document.getElementById(i), chu = i => ($(i)?.value ?? $(i)?.textContent ?? '').trim();
  // [ô báo đã đặt, mã đơn, số tiền, tiền tố của ô nhập, tóm tắt]
  const NOI = [['buoc-xong', 'q-ma', 'q-tien', '', 'tom-tat'],
    ...['in-hinh', 'menu'].map(d => [`${d}-buoc-xong`, `${d}-q-ma`, `${d}-q-tien`, d + '-', `${d}-phieu`])];
  const daGui = new Set();
  const sauIn = t => {
    const ep = [...t.matchAll(/, ép plastic, (\d+) tờ/g)].reduce((s, m) => s + +m[1], 0), dong = [...t.matchAll(/Đóng (\d+) quyển(, bìa kiếng 2 bên)?/g)];
    return [ep && { ten: 'Ép plastic', so: ep, dv: 'tờ', xongLuc: null }, dong.length && { ten: 'Đóng quyển' + (dong.some(m => m[2]) ? ', bìa kiếng' : ''), so: dong.reduce((s, m) => s + +m[1], 0), dv: 'quyển', xongLuc: null }].filter(Boolean);
  };
  const xet = () => {
    for (const [o, ma, tien, truoc, tt] of NOI) {
      if (!$(o) || $(o).hidden) continue;
      const m = chu(ma).match(/(PH|AT|IH|MN|TD)\d{4}[A-HJKMNP-Z2-9]{4}/), so = +chu(tien).replace(/\D/g, '');
      if (!m || !so || daGui.has(m[0])) continue;
      daGui.add(m[0]);
      const tom = chu(tt), don = { ma: m[0], soTien: so, ten: chu(truoc + 'ho-ten'), sdt: chu(truoc + 'sdt'), ghiChu: chu(truoc + 'ghi-chu'), sauIn: sauIn(tom),
        tomTat: tom.split(/\n\s*(?:Người nhận|Tạm tính|Tổng cộng)/)[0].trim().slice(0, 1200) };
      parent.postMessage({ nb: 'don', don }, '*');
      setTimeout(() => location.reload(), 900); // đơn đã sang app chung, trả trang dịch vụ về trống cho đơn sau
    }
  };
  let hen = 0;
  new MutationObserver(() => { clearTimeout(hen); hen = setTimeout(xet, 60); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  addEventListener('message', e => {
    if (e.source !== parent || e.data?.nb !== 'khach') return;
    for (const t of ['', 'in-hinh-', 'menu-']) for (const k of ['ten', 'sdt']) { const i = $(t + (k === 'ten' ? 'ho-ten' : 'sdt')); if (i && !i.value && typeof e.data[k] === 'string') i.value = e.data[k]; }
  });
  parent.postMessage({ nb: 'san-sang' }, '*');
}
