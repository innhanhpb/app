/* Chạy BÊN TRONG trang Photo và Ảnh thẻ đang chạy thật khi mở qua app chung (app.js nạp vào).
 * Chỉ sửa phần nhìn trong khung này: giấu thanh menu trùng, thêm tiếng Anh, ghi đúng dòng liên hệ. Mở riêng hai trang đó thì vẫn như cũ. */
{
  document.documentElement.classList.add('trong-app');
  const h = document.querySelector('.dau h1'); if (h && h.textContent.trim() === 'Ảnh thẻ online') h.textContent = 'ẢNH THẺ ONLINE';
  const o = document.getElementById('tiem-dong');
  if (o) {
    const lienHe = () => o.querySelectorAll('.the').forEach(t => {
      if (/Kỹ thuật viên/.test(t.textContent)) t.remove();
      else t.querySelectorAll('small').forEach(s => { if (/Người tạo App/.test(s.textContent)) s.textContent = 'Quản lý và kỹ thuật: Hiếu'; });
    });
    new MutationObserver(lienHe).observe(o, { childList: true, subtree: true }); lienHe();
  }
  scrollTo(0, 0); // Photo tự cuộn qua phần đầu vì địa chỉ có #photo
}
