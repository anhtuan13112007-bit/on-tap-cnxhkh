/* Lõi: kho dữ liệu + hàm dùng chung. Các file trong data/ gọi CN.video / CN.traCuu / CN.tracNghiem / CN.tuLuan / CN.giaiDe / CN.amThanh */
window.CN = (function () {
  const C = { ds: [], kho: {}, cucBo: {} };
  const k = (c) => (C.kho[c] = C.kho[c] || { video: [], giai: [], am: {} });
  C.khoaHoc = (a) => { C.ds = a; };
  C.video = (c, a) => k(c).video.push(...a);
  C.amThanh = (c, o) => { k(c).am = o; };
  C.traCuu = (c, o) => { k(c).tra = o; };
  C.tracNghiem = (c, o) => { k(c).tn = o; };
  C.tuLuan = (c, o) => { k(c).tl = o; };
  C.giaiDe = (c, a) => { k(c).giai = a; };
  C.local = (c, o) => { C.cucBo[c] = o; document.dispatchEvent(new Event("cn-local")); };
  C.ch = (c) => C.ds.find((x) => x.id === c);
  C.esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  C.h = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstElementChild; };
  C.doc = (key, d) => { try { return JSON.parse(localStorage.getItem("cn-" + key)) ?? d; } catch (e) { return d; } };
  C.ghi = (key, v) => { try { localStorage.setItem("cn-" + key, JSON.stringify(v)); } catch (e) { } };
  C.phut = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  C.so = (d) => String(d).replace(".", ",");
  C.mang = (p) => (Array.isArray(p) ? p : [p]);
  /* [17,18,19,34] -> "17–19, 34" */
  C.gonTrang = (p) => {
    const a = [...new Set(C.mang(p))].sort((x, y) => x - y), r = [];
    for (let i = 0; i < a.length; i++) { let j = i; while (a[j + 1] === a[j] + 1) j++; r.push(i === j ? a[i] : a[i] + "–" + a[j]); i = j; }
    return r.join(", ");
  };
  C.nutTrang = (c, p) => C.mang(p).map((x) => `<button type="button" class="trang" data-trang="${c}:${x}">tr. ${x}</button>`).join("");
  C.toanVan = ["localhost", "127.0.0.1", ""].includes(location.hostname); // bản chạy trên máy mới có toàn văn + ảnh
  return C;
})();
