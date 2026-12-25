/* Song ngữ Việt - Anh cho mọi trang trong app chung. Không sửa mã của từng dịch vụ: tìm chữ Việt trong tu-dien.js rồi đặt câu tiếng Anh ngay sau.
 * Thêm câu mới: thêm một dòng trong tu-dien.js. Câu có số thì dùng mẫu trong MAU. */
{
  const bo = 'script,style,.en,[lang=en],textarea,pre,.tom-tat,#preview,svg,[data-khong-dich]';
  const gon = s => s.replace(/\s+/g, ' ').trim(), coChu = s => /[a-zà-ỹđ]{2}/i.test(s), tuDien = new Map(TU_DIEN);
  const thieu = window.__thieu = new Set();
  const tim = s => {
    if (tuDien.has(s)) return tuDien.get(s);
    for (const [r, en] of MAU_CAU) { const m = s.match(r); if (m) return typeof en === 'function' ? en(m) : en.replace(/\$(\d)/g, (_, i) => m[i]); }
    if (coChu(s)) thieu.add(s);
    return '';
  };
  const chu = t => {
    const p = t.parentElement; if (!p || !p.closest || p.closest(bo)) return;
    const s = gon(t.data); if (!s) return;
    if (p.tagName === 'OPTION') { // option chỉ chứa được chữ thường
      if (t.data.includes(' / ') || p.parentElement?.id.startsWith('so-')) return; // ô chọn số tấm hẹp, thêm chữ sẽ bị cắt
      const en = tim(s); if (en) { if (!p.hasAttribute('value')) p.value = s; t.data = `${s} / ${en}`; }
      return;
    }
    let n = t.nextSibling; while (n && n.nodeType === 3 && !n.data.trim()) n = n.nextSibling;
    if (n?.classList?.contains('en')) { if (!n.dataset.tu) return; if (n.dataset.tu === s) return; n.remove(); }
    const ke = p.nextElementSibling; if (!t.nextSibling && ke?.classList.contains('en') && !ke.dataset.tu) return; // trang đã có sẵn câu tiếng Anh ngay sau
    const en = tim(s); if (!en) return;
    const i = document.createElement('i'); i.className = 'en'; i.lang = 'en'; i.dataset.tu = s; i.textContent = en; t.after(i);
  };
  const quet = g => {
    if (g.nodeType === 3) return chu(g);
    if (g.nodeType !== 1 || g.closest(bo)) return;
    const w = document.createTreeWalker(g, 4), ds = []; while (w.nextNode()) ds.push(w.currentNode);
    ds.forEach(chu);
    for (const o of [g, ...g.querySelectorAll('[placeholder]')]) if (o.placeholder && !o.placeholder.includes(' / ')) { const en = tim(gon(o.placeholder)); if (en) o.placeholder += ' / ' + en; }
  };
  quet(document.body);
  new MutationObserver(ds => { for (const d of ds) { if (d.type === 'characterData') quet(d.target); else d.addedNodes.forEach(quet); } }).observe(document.body, { subtree: true, childList: true, characterData: true });
}
