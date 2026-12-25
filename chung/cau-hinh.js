/* Bật chạy thật: dán địa chỉ web app (…/exec) của dự án Apps Script "innhanhPB don hang" vào API_CHUNG.
 * Để trống thì cả app là bản chạy thử, không gửi gì đi đâu.
 * Khi chạy thật: Photo và Ảnh thẻ mở đúng trang đang chạy của tiệm; mục nào chưa nối thì tự ẩn. */
const API_CHUNG = 'https://script.google.com/macros/s/AKfycbz-Bfv0r7V2HLx8YKVDpyScJd1SmiXOpfftjfN2PE3J5nNxmRsTSHBkluHaYUY2hgAj/exec';
// In hình và Menu chỉ hiện ở .../app/?thu cho tiệm in thử. Đạt rồi thì bỏ điều kiện này.
const TRANG_THAT = { ...(/[?&]thu\b/.test(location.search) ? { 'in-hinh': 'in-hinh/index.html#in-hinh', menu: 'in-hinh/index.html#menu' } : {}), photo: 'https://innhanhpb.github.io/photo/#photo', 'anh-the': 'https://innhanhpb.github.io/anh-the/', 'tem-dieu': 'tem-dieu/index.html' };
