// Vẽ menu từ danh sách món. Thêm ngành: thêm vào NGANH. Thêm màu: thêm vào MAU.
const MauMenu = (() => {
  // Hình minh họa khung 120 x 120; a: màu nét chính, b: màu nhấn, c: màu sáng
  const NGANH = {
    an: { ten: 'Quán ăn', phong: '400 {}px Alfa Slab One', bo: 'trai', ve: (a, b, c) => `<path d="M42 40c-8-9 8-14 0-24M60 40c-8-9 8-14 0-24M78 40c-8-9 8-14 0-24" fill="none" stroke="${b}" stroke-width="5" stroke-linecap="round"/><path d="M70 50L112 22M78 52L116 32" stroke="${b}" stroke-width="5" stroke-linecap="round"/><ellipse cx="58" cy="54" rx="48" ry="11" fill="${b}"/><path d="M22 54c8-6 14 6 22 0s14 6 22 0 14 6 26 0" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M10 54h96c0 26-14 44-30 50H40C24 98 10 80 10 54z" fill="${c}"/><path d="M12 66c20 9 72 9 92 0" fill="none" stroke="${b}" stroke-width="5"/><path d="M40 104h36v6H40z" fill="${b}"/>` },
    caphe: { ten: 'Cà phê', phong: '800 {}px Playfair Display', bo: 'giua', ve: (a, b, c) => `<path d="M42 36c-9-10 9-14 0-26M62 36c-9-10 9-14 0-26" fill="none" stroke="${b}" stroke-width="5" stroke-linecap="round"/><path d="M86 56h8a14 14 0 0 1 0 28H82" fill="none" stroke="${c}" stroke-width="8"/><path d="M18 46h70v28c0 16-12 26-24 26H42c-12 0-24-10-24-26z" fill="${c}"/><ellipse cx="53" cy="47" rx="35" ry="7" fill="${b}"/><path d="M53 62c-14 0-14 24 0 24s14-24 0-24zM53 62c-6 8 6 16 0 24" fill="${b}" stroke="${c}" stroke-width="3"/><rect x="8" y="104" width="92" height="7" rx="3.500" fill="${b}"/>` },
    trasua: { ten: 'Trà sữa', phong: '400 {}px Paytone One', bo: 'trai', ve: (a, b, c) => `<path d="M66 34L78 4h14" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 38h64l-8 68a8 8 0 0 1-8 7H44a8 8 0 0 1-8-7z" fill="${c}"/><path d="M31 60c14-8 20 8 32 2s16 0 26-3l-6 46a8 8 0 0 1-8 7H45a8 8 0 0 1-8-7z" fill="${b}" opacity=".75"/><rect x="22" y="30" width="76" height="11" rx="5.500" fill="${b}"/>${[[46, 102], [58, 104], [70, 102], [52, 92], [65, 92], [76, 93]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${a}"/>`).join('')}` },
    nhau: { ten: 'Quán nhậu', phong: '700 {}px Oswald', bo: 'trai', ve: (a, b, c) => `<path d="M80 50h12a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H80" fill="none" stroke="${c}" stroke-width="9"/><path d="M22 40h60v64a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8z" fill="${b}"/><path d="M36 60v38M52 60v38M68 60v38" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity=".8"/><path d="M18 44a13 13 0 0 1 10-22 16 16 0 0 1 29-6 14 14 0 0 1 24 8 12 12 0 0 1 4 22c-6 4-10-3-16 0s-6 10-12 8-6-9-12-9-9 5-15 5-8-3-12-6z" fill="${c}"/>` },
    banh: { ten: 'Tiệm bánh', phong: '400 {}px Paytone One', bo: 'giua', ve: (a, b, c) => `<path d="M26 66h68l-10 42a6 6 0 0 1-6 4H42a6 6 0 0 1-6-4z" fill="${b}"/><path d="M44 70l5 40M60 70v40M76 70l-5 40" stroke="${c}" stroke-width="4" opacity=".7"/><path d="M18 62c0-12 8-16 14-17 0-12 10-18 17-18 3-9 18-9 21 0 8 0 18 7 17 18 7 1 15 6 15 17 0 7-6 9-11 9H29c-6 0-11-3-11-9z" fill="${c}"/><path d="M34 52c14 8 38 8 52 0M46 36c8 5 20 5 28 0" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="16" r="9" fill="${b}"/>` },
    dep: { ten: 'Tóc, nail, spa', phong: '800 {}px Playfair Display', bo: 'giua', ve: (a, b, c) => `${[0, 60, 120, 180, 240, 300].map(g => `<ellipse cx="60" cy="34" rx="14" ry="25" fill="${g % 120 ? b : c}" transform="rotate(${g} 60 60)"/>`).join('')}<circle cx="60" cy="60" r="12" fill="${a}"/><circle cx="60" cy="60" r="6" fill="${b}"/>` },
    xe: { ten: 'Sửa xe, rửa xe', phong: '700 {}px Oswald', bo: 'trai', ve: (a, b, c) => `${[0, 45, 90, 135].map(g => `<rect x="50" y="10" width="20" height="100" rx="5" fill="${c}" transform="rotate(${g} 60 60)"/>`).join('')}<circle cx="60" cy="60" r="38" fill="${c}"/><circle cx="60" cy="60" r="24" fill="${a}"/><path d="M22 98L74 46a17 17 0 0 1 22-22L84 36l8 8 12-12a17 17 0 0 1-22 22L30 106a6 6 0 0 1-8-8z" fill="${b}"/>` },
  };
  // dau: nền phần đầu, giay: nền phần món, chu: chữ món, nhan: tên nhóm và giá, sang: chữ trên phần đầu, vang: màu nhấn trên phần đầu
  const MAU = {
    dovang: { ten: 'Đỏ vàng', dau: '#a51c1c', giay: '#fff4d6', chu: '#3d1208', nhan: '#a51c1c', sang: '#fff4d6', vang: '#ffc629' },
    nau: { ten: 'Nâu kem', dau: '#4a2412', giay: '#fbeeda', chu: '#3a1c0d', nhan: '#a84c12', sang: '#ffeed3', vang: '#e58a3a' },
    xanhla: { ten: 'Xanh lá', dau: '#1c5038', giay: '#f6f6e4', chu: '#17352a', nhan: '#24704b', sang: '#f8f8e6', vang: '#f0c04a' },
    denvang: { ten: 'Đen vàng', dau: '#0d0b09', giay: '#1d1915', chu: '#f8efdc', nhan: '#e9b44c', sang: '#f8efdc', vang: '#e9b44c' },
    hong: { ten: 'Hồng', dau: '#f7a9bb', giay: '#fff3f5', chu: '#5a1a31', nhan: '#c2335f', sang: '#6b1636', vang: '#d8446f' },
    bien: { ten: 'Xanh biển', dau: '#0d4a7a', giay: '#eef8ff', chu: '#0d2b45', nhan: '#0d5f9c', sang: '#ffffff', vang: '#ffb703' },
    cam: { ten: 'Cam tươi', dau: '#e2560a', giay: '#fff5ea', chu: '#3b1a08', nhan: '#c2410c', sang: '#ffffff', vang: '#ffe066' },
    tim: { ten: 'Tím vàng', dau: '#4b2a7b', giay: '#f7f2ff', chu: '#2a1747', nhan: '#6b3fa8', sang: '#ffffff', vang: '#ffc94d' }
  };
  const RONG = 2480, CAO = 3508, LE = 210; // A4 ở 300 điểm một inch
  const hinhNganh = (n, m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="900" height="900">${NGANH[n].ve(MAU[m].dau, MAU[m].vang, MAU[m].dau === '#f7a9bb' ? '#fff' : MAU[m].sang)}</svg>`;
  const taiHinh = s => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = loi; i.src = 'data:image/svg+xml,' + encodeURIComponent(s); });

  // Mỗi dòng là một món: "Cà phê đen - 15K". Dòng kết thúc bằng dấu hai chấm là tên nhóm.
  function docChu(chu) {
    const nhom = [];
    for (const d of chu.split('\n').map(x => x.trim()).filter(Boolean)) {
      if (/:$/.test(d)) { nhom.push({ ten: d.slice(0, -1).trim(), mon: [] }); continue; }
      const m = d.match(/^(.+?)\s*(?:\s[-–—=]\s*|:\s*|\.{2,}\s*|\t+)((?:từ\s+)?\d.*)$/i) || d.match(/^(.+?)\s+(\d[\d.,]*\s*(?:k|đ|d|ngàn|nghìn|vnđ)(?:\s*\/\s*\S+)?|\d{1,3}(?:[.,]\d{3})+|\d{4,})$/i);
      if (!nhom.length) nhom.push({ ten: '', mon: [] });
      nhom.at(-1).mon.push(m ? { ten: m[1].trim(), gia: m[2].trim() } : { ten: d, gia: '' });
    }
    return nhom.filter(n => n.mon.length);
  }

  function xuongDong(x, chu, rong) {
    const ra = [''];
    for (const t of chu.split(/\s+/)) { const thu = (ra.at(-1) + ' ' + t).trim(); if (x.measureText(thu).width <= rong || !ra.at(-1)) ra[ra.length - 1] = thu; else ra.push(t); }
    return ra;
  }

  // Menu in chữ hoa hết, riêng chữ đ sau số tiền giữ chữ thường cho dễ đọc
  const hoa = t => t.toLocaleUpperCase('vi').replace(/(\d\s*)Đ(?!\p{L})/gu, '$1đ');

  // logo: hình ảnh phụ của khách (canvas), đặt vào chỗ hình minh họa ngành
  async function ve({ tenQuan: ten0, loi: loi0, nhom: nhom0, nganh, mau, logo }) {
    const tenQuan = hoa(ten0), loi = hoa(loi0), nhom = nhom0.map(g => ({ ten: hoa(g.ten), mon: g.mon.map(x => ({ ten: hoa(x.ten), gia: hoa(x.gia) })) }));
    const n = NGANH[nganh], m = MAU[mau], phongDau = c => n.phong.replace('{}', c);
    await Promise.all([phongDau(40), '400 40px Be Vietnam Pro', '600 40px Be Vietnam Pro', '800 40px Be Vietnam Pro'].map(f => document.fonts.load(f, tenQuan + 'ĂĐƠƯẾỘ MENU')));
    const hinh = await taiHinh(hinhNganh(nganh, mau));
    const do_ = document.createElement('canvas').getContext('2d');
    const f = (t, c) => `${t} ${c}px Be Vietnam Pro,sans-serif`;
    const dauCao = 980, dauSau = 420, chan = loi ? 250 : 130;

    // Xếp món với cỡ chữ c, số cột cot; trả về các cột đã chia, hoặc null nếu không vừa số trang cho phép
    function xep(c, cot, soTrang) {
      const rong = (RONG - LE * 2 - (cot - 1) * 150) / cot, dong = [];
      for (const g of nhom) {
        if (g.ten) { do_.font = phongDau(c * 1.45); dong.push({ loai: 'nhom', chu: xuongDong(do_, g.ten, rong), cao: 0 }); dong.at(-1).cao = c * (.9 + 1.75 * dong.at(-1).chu.length); }
        for (const x of g.mon) {
          do_.font = f(800, c); const wGia = x.gia ? do_.measureText(x.gia).width : 0;
          if (wGia > rong * .55) return null;
          do_.font = f(600, c); const chu = xuongDong(do_, x.ten, rong - wGia - c * 1.6);
          if (chu.some(t => do_.measureText(t).width > rong - wGia - c)) return null;
          dong.push({ loai: 'mon', chu, gia: x.gia, wGia, cao: c * (1.25 * chu.length + .55) });
        }
      }
      const tong = dong.reduce((s, d) => s + d.cao, 0), caoTrang = i => CAO - (i ? dauSau : dauCao) - chan;
      const cho = Array.from({ length: soTrang }, (_, i) => caoTrang(i) * cot).reduce((a, b) => a + b, 0);
      if (tong > cho) return null;
      // chia cho đều: thử mức đầy thấp nhất mà vẫn đủ chỗ
      for (let day = Math.min(1, tong / cho); day <= 1.0001; day += .02) {
        const cots = []; let i = 0;
        for (let t = 0; t < soTrang; t++) for (let k = 0; k < cot; k++) {
          const gioi = caoTrang(t) * Math.min(day, 1), nay = []; let h = 0;
          while (i < dong.length && h + dong[i].cao <= gioi && !(dong[i].loai === 'nhom' && dong[i + 1] && h + dong[i].cao + dong[i + 1].cao > gioi)) { h += dong[i].cao; nay.push(dong[i++]); }
          cots.push({ dong: nay, h });
        }
        if (i === dong.length) return { c, cot, rong, cots, gay: dong.filter(d => d.loai === 'mon' && d.chu.length > 1).length / dong.length };
      }
      return null;
    }
    let kq = null, soTrang = 0;
    while (!kq && soTrang < 8) {
      soTrang++;
      for (let c = 96; c >= 50; c -= 2) for (const cot of [1, 2]) {
        // chữ càng to càng tốt, nhưng nhiều tên món phải xuống dòng thì trừ điểm
        const q = xep(c, cot, soTrang); if (!q) continue;
        q.diem = c * (q.gay > .15 ? .7 : 1); if (!kq || q.diem > kq.diem) kq = q;
      }
    }
    if (!kq) throw new Error('Có tên món hoặc giá quá dài, hoặc quá nhiều món. Anh/chị viết gọn lại giúp.');

    const trang = [];
    for (let t = 0; t < soTrang; t++) {
      const cv = document.createElement('canvas'), x = cv.getContext('2d'), dau = t ? dauSau : dauCao;
      cv.width = RONG; cv.height = CAO;
      x.fillStyle = m.giay; x.fillRect(0, 0, RONG, CAO);
      // phần đầu có mép cong
      const day = dau - 150;
      x.save(); x.fillStyle = m.dau; x.beginPath(); x.moveTo(0, 0); x.lineTo(RONG, 0); x.lineTo(RONG, day - 90);
      if (n.bo === 'giua') x.quadraticCurveTo(RONG / 2, day + 110, 0, day - 90); else x.bezierCurveTo(RONG * .7, day + 70, RONG * .35, day - 200, 0, day);
      x.closePath(); x.fill(); x.clip();
      x.globalAlpha = .07; for (let i = 0; i < 14; i++) x.drawImage(hinh, (i % 7) * 390 - (i > 6 ? 195 : 0) - 60, (i / 7 | 0) * 420 - 60, 260, 260);
      x.restore();
      const ten = tenQuan || 'MENU', giua = n.bo === 'giua';
      if (!t) {
        const rongTen = giua ? RONG - LE * 2 : RONG - LE * 2 - 760, cx = giua ? RONG / 2 : LE;
        if (logo) { // nền trắng bo góc để logo màu nào cũng rõ
          const p = 36, s = Math.min((giua ? 900 : 640) / logo.width, (giua ? 300 : 560) / logo.height), w = logo.width * s, h = logo.height * s, lx = giua ? (RONG - w) / 2 : RONG - LE - 320 - w / 2, ly = giua ? 70 : 410 - h / 2;
          x.fillStyle = '#fff'; x.beginPath(); x.roundRect(lx - p, ly - p, w + p * 2, h + p * 2, 44); x.fill();
          x.imageSmoothingQuality = 'high'; x.drawImage(logo, lx, ly, w, h);
        } else if (giua) x.drawImage(hinh, RONG / 2 - 165, 50, 330, 330); else x.drawImage(hinh, RONG - LE - 640, 90, 640, 640);
        let c = giua ? 206 : 260, dong; const caoDanh = giua ? 330 : 500;
        do { c -= 6; x.font = phongDau(c); dong = xuongDong(x, ten, rongTen); } while (c > 70 && (dong.length > 2 || dong.length * c * 1.32 > caoDanh || dong.some(d => x.measureText(d).width > rongTen)));
        x.fillStyle = m.sang; x.textAlign = giua ? 'center' : 'left'; x.textBaseline = 'middle';
        const y0 = (giua ? 580 : tenQuan ? 470 : 370) - (dong.length - 1) * c * .66;
        dong.forEach((d, i) => x.fillText(d, cx, y0 + i * c * 1.32));
        if (tenQuan && !giua) { x.fillStyle = m.vang; x.font = f(800, 84); x.fillText(['dep', 'xe'].includes(nganh) ? 'BẢNG GIÁ' : 'THỰC ĐƠN', cx, y0 - c * .72 - 74); }
      } else {
        x.fillStyle = m.sang; x.textAlign = giua ? 'center' : 'left'; x.textBaseline = 'middle'; x.font = phongDau(110);
        x.fillText(xuongDong(x, ten, RONG - LE * 2)[0], giua ? RONG / 2 : LE, 125);
      }
      // các cột món, dư chỗ thì giãn đều dòng
      const caoCho = CAO - dau - chan, cot = kq.cots.slice(t * kq.cot, (t + 1) * kq.cot), gian = Math.min(1.5, caoCho / Math.max(...cot.map(q => q.h), 1));
      x.textBaseline = 'alphabetic';
      cot.forEach((q, k) => {
        const x0 = LE + k * (kq.rong + 150), x1 = x0 + kq.rong; let y = dau;
        for (const d of q.dong) {
          const cao = d.cao * gian, c = kq.c;
          if (d.loai === 'nhom') {
            x.fillStyle = m.nhan; x.font = phongDau(c * 1.45); x.textAlign = 'left';
            const nen = y + cao - c * .75 - (d.chu.length - 1) * c * 1.7;
            d.chu.forEach((s, i) => x.fillText(s, x0, nen + i * c * 1.7));
            x.fillRect(x0, y + cao - c * .42, kq.rong, 7);
          } else {
            const nen = y + (cao - 1.25 * c * d.chu.length) / 2 + c;
            x.fillStyle = m.chu; x.font = f(600, c); x.textAlign = 'left';
            d.chu.forEach((s, i) => x.fillText(s, x0, nen + i * c * 1.25));
            if (d.gia) {
              const cuoi = nen + (d.chu.length - 1) * c * 1.25, a = x0 + x.measureText(d.chu.at(-1)).width + c * .4, b = x1 - d.wGia - c * .4;
              x.globalAlpha = .45; for (let p = b; p > a; p -= c * .42) { x.beginPath(); x.arc(p, cuoi - c * .06, c * .055, 0, 7); x.fill(); } x.globalAlpha = 1;
              x.fillStyle = m.nhan; x.font = f(800, c); x.textAlign = 'right'; x.fillText(d.gia, x1, cuoi);
            }
          }
          y += cao;
        }
      });
      if (loi) {
        x.fillStyle = m.dau; x.fillRect(0, CAO - 170, RONG, 170);
        let c = 66; do { x.font = f(600, c); c -= 2; } while (x.measureText(loi).width > RONG - LE * 2 && c > 30);
        x.fillStyle = m.sang; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(loi, RONG / 2, CAO - 82);
      }
      trang.push(cv);
    }
    return trang;
  }
  return { NGANH, MAU, docChu, ve, hinhNganh };
})();
