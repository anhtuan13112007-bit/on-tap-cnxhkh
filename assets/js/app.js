/* Các trang: trang chủ, bài giảng, trắc nghiệm, đề tự luận, bảng tra để in. Địa chỉ dạng #/c1/bai/v3, #/c1/giai/1b, #/c1/tu-luan/1b */
(function () {
  const C = window.CN, app = document.getElementById("app"); let may = null, dongHo = null;
  const V = (c) => C.kho[c].video, tongPhut = (c) => Math.round(V(c).reduce((a, v) => a + C.phang(c, v).tong, 0) / 60);

  C.yDe = (c, id) => C.kho[c].tl.cau.flatMap((k) => k.y).find((y) => y.id === id);
  const giaiCua = (c, y) => C.kho[c].giai.find((g) => g.y === y);

  function trangChu() {
    const c = C.ds.find((x) => x.co).id;
    app.innerHTML = `<section class="hero"><h1>Đề hỏi gì, mở đúng trang đó</h1><p>Dán câu hỏi vào đây. Web chỉ ra số trang giáo trình, ý phải có và mức độ cần viết.</p><div class="tim-nha"></div></section>
      ${C.ds.filter((x) => x.co).map((ch) => { const da = C.doc("da-xem", {}), n = V(ch.id).filter((v) => da[ch.id + ":" + v.id]).length; return `<section class="khoi"><h2>Chương ${ch.so}. ${ch.ten}</h2><p class="nhe">Giáo trình trang ${ch.trang[0]}–${ch.trang[1]} · <a href="#/${ch.id}/in">Bảng tra trang để in, mang vào phòng thi</a></p>
      <div class="ba"><a class="o" href="#/${ch.id}/bai"><span>1</span><h3>Bài giảng</h3><p>${V(ch.id).length} bài, khoảng ${tongPhut(ch.id)} phút. Từ ví dụ đời sống đến lý thuyết và cách vận dụng.</p><em>Đã nghe ${n}/${V(ch.id).length}</em></a>
      <a class="o" href="#/${ch.id}/trac-nghiem"><span>2</span><h3>Trắc nghiệm</h3><p>${C.kho[ch.id].tn.cau.length} câu, có lời giải và số trang để đối chiếu.</p></a>
      <a class="o" href="#/${ch.id}/tu-luan"><span>3</span><h3>Đề tự luận</h3><p>3 câu, 7 ý, 90 phút, đúng form của Khoa. Có thang điểm, bài viết mẫu${C.kho[ch.id].giai.length ? " và video giải từng ý" : ""}.</p></a></div></section>`; }).join("")}
      <section class="khoi"><h2>Các chương tiếp theo</h2><ul class="sap">${C.ds.filter((x) => !x.co).map((x) => `<li><b>Chương ${x.so}</b> ${x.ten}</li>`).join("")}</ul></section>`;
    C.gan(app.querySelector(".tim-nha"));
  }

  function trangBai(c, id, giai) {
    const G = C.kho[c].giai, v = giai ? giaiCua(c, id) || G[0] : V(c).find((x) => x.id === id) || V(c).find((x) => !C.doc("da-xem", {})[c + ":" + x.id]) || V(c)[0], f = C.phang(c, v), da = C.doc("da-xem", {});
    app.innerHTML = `<div class="bai"><div class="cot"><h1>${C.esc(v.t)}</h1>${giai ? dauGiai(c, v, f) : `<p class="nhe">Chương ${C.ch(c).so} · giáo trình trang ${v.p[0]}–${v.p[1]} · ${C.phut(f.tong)}</p>`}<div class="cho-may"></div>
      <details class="muc-luc" open><summary>Mục lục ${giai ? "video" : "bài"} này</summary>${v.canh.map((k, ki) => { const n = f.b.findIndex((z) => z.ki === ki), ps = C.gonTrang(k.b.flatMap((x) => C.mang(x.p))); return `<button type="button" data-i="${n}"><span class="loai l-${k.k}">${C.LOAI[k.k]}</span><b>${C.esc(k.t)}</b><i>tr. ${ps} · ${C.phut(f.b[n].t)}</i></button>`; }).join("")}</details></div>
      <aside class="canh-trang" aria-label="Trang giáo trình đang giảng"></aside></div>
      ${giai ? `<section class="khoi"><h2>Video giải cả đề</h2>${dsGiai(c, v)}</section>` : `<section class="khoi"><h2>Tất cả bài giảng chương ${C.ch(c).so}</h2><div class="ds-bai">${V(c).map((x, n) => `<a href="#/${c}/bai/${x.id}" class="${x === v ? "dang" : ""}"><span>${n + 1}</span><b>${C.esc(x.t)}</b><i>tr. ${x.p[0]}–${x.p[1]} · ${C.phut(C.phang(c, x).tong)}${da[c + ":" + x.id] ? " · đã nghe" : ""}</i></a>`).join("")}</div></section>`}`;
    may = C.phatBai(app.querySelector(".cho-may"), c, v);
    app.querySelector(".muc-luc").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) may.den(+b.dataset.i); });
  }

  const dauGiai = (c, v, f) => { const y = C.yDe(c, v.y); return `<p class="nhe">${C.esc(C.kho[c].tl.ten)} · ${C.so(y.d.toFixed(1))} điểm · Mức ${y.m} · nên viết trong ${y.phut} phút · video ${C.phut(f.tong)} · <a href="#/${c}/tu-luan/${v.y}">Về đề tự luận</a></p>`; };
  const dsGiai = (c, v) => `<div class="ds-bai khong-in">${C.kho[c].giai.map((x) => { const y = C.yDe(c, x.y); return `<a href="#/${c}/giai/${x.y}" class="${x === v ? "dang" : ""}"><span>${x.y}</span><b>${C.esc(x.t.replace(/^Giải ý \w+: /, "").replace(/^./, (m) => m.toUpperCase()))}</b><i>${C.so(y.d.toFixed(1))} điểm · ${C.phut(C.phang(c, x).tong)}${C.doc("da-xem", {})[c + ":" + x.id] ? " · đã xem" : ""}</i></a>`; }).join("")}</div>`;

  const xao = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function trangTN(c) {
    const d = C.kho[c].tn; let bo, i, kq;
    app.innerHTML = `<h1>Trắc nghiệm chương ${C.ch(c).so}</h1><p class="nhe">Chọn đáp án để xem lời giải ngay. Bấm số trang để đối chiếu giáo trình.</p><div class="loc"></div><div class="cho"></div>`;
    const loc = app.querySelector(".loc"), cho = app.querySelector(".cho");
    const sai = () => C.doc("sai-" + c, []);
    function bat(m) {
      const all = d.cau.map((q, n) => ({ q, n })); bo = m === "sai" ? all.filter((x) => sai().includes(x.n)) : m ? all.filter((x) => x.q.m === +m) : all;
      bo = bo.map((x) => ({ ...x, o: xao(x.q.o.map((t, k) => ({ t, d: k === 0 }))) })); i = 0; kq = [];
      loc.innerHTML = [["", `Tất cả (${d.cau.length})`], ...Object.entries(d.muc).map(([k, t]) => [k, `${t} (${d.cau.filter((q) => q.m === +k).length})`]), ["sai", `Câu từng sai (${sai().length})`]].map(([k, t]) => `<button type="button" data-m="${k}" aria-pressed="${k === (m || "")}">${t}</button>`).join(""); ve();
    }
    function ve() {
      if (!bo.length) { cho.innerHTML = `<p class="trong">Chưa có câu nào trong nhóm này.</p>`; return; }
      if (i >= bo.length) { const n = kq.filter(Boolean).length; cho.innerHTML = `<div class="cau-tn"><h2>Đúng ${n}/${bo.length} câu</h2><p>${n === bo.length ? "Bạn đã nắm chắc phần này. Thử sang đề tự luận." : "Các câu sai đã được lưu ở nhóm “Câu từng sai”. Mở lại đúng trang giáo trình rồi làm lại."}</p><p><button type="button" class="chinh" data-lai>Làm lại nhóm này</button> <a class="phu" href="#/${c}/tu-luan">Sang đề tự luận</a></p></div>`; return; }
      const x = bo[i], r = kq[i] !== undefined;
      cho.innerHTML = `<div class="cau-tn"><div class="tien"><i style="width:${i / bo.length * 100}%"></i></div><p class="nhe">Câu ${i + 1}/${bo.length} · ${C.esc(d.muc[x.q.m])}</p><h2>${C.esc(x.q.q)}</h2><div class="lc">${x.o.map((o, k) => `<button type="button" data-k="${k}" ${r ? "disabled" : ""} class="${r && o.d ? "dung" : ""}"><b>${"ABCD"[k]}</b>${C.esc(o.t)}</button>`).join("")}</div><div class="gt" hidden></div></div>`;
    }
    loc.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) bat(b.dataset.m); });
    cho.addEventListener("click", (e) => {
      if (e.target.closest("[data-lai]")) return bat(loc.querySelector('[aria-pressed="true"]').dataset.m);
      if (e.target.closest("[data-sau]")) { i++; return ve(); }
      const b = e.target.closest("[data-k]"); if (!b || kq[i] !== undefined) return;
      const x = bo[i], dung = x.o[+b.dataset.k].d; kq[i] = dung; let s = sai().filter((n) => n !== x.n); if (!dung) s.push(x.n); C.ghi("sai-" + c, s);
      cho.querySelectorAll("[data-k]").forEach((m, k) => { m.disabled = true; if (x.o[k].d) m.classList.add("dung"); }); if (!dung) b.classList.add("sai");
      const v = V(c).find((z) => z.id === x.q.v), g = cho.querySelector(".gt"); g.hidden = false;
      g.innerHTML = `<b>${dung ? "Đúng." : "Chưa đúng. Đáp án: " + "ABCD"[x.o.findIndex((o) => o.d)] + "."}</b> ${C.esc(x.q.g)}<p class="kq-p"><span>Đối chiếu:</span>${C.nutTrang(c, x.q.p)} ${v ? `<a href="#/${c}/bai/${v.id}">▶ ${C.esc(v.t)}</a>` : ""}</p><button type="button" class="chinh" data-sau>${i + 1 < bo.length ? "Câu tiếp theo" : "Xem kết quả"} ▶</button>`; g.querySelector("[data-sau]").focus({ preventScroll: true }); g.scrollIntoView({ block: "nearest" });
    });
    bat("");
  }

  function trangTL(c, moY) {
    const d = C.kho[c].tl, kb = "tl-" + c; let s = C.doc(kb, { bai: {}, cham: {}, het: 0 });
    const luu = () => C.ghi(kb, s);
    app.innerHTML = `<div class="de"><header class="de-dau"><p>ĐỀ LUYỆN TẬP – HỌC PHẦN CHỦ NGHĨA XÃ HỘI KHOA HỌC</p><h1>${C.esc(d.ten)}</h1><p class="nhe">Thời gian làm bài: ${d.phut} phút. Sinh viên được sử dụng tài liệu giấy. Đề tự soạn theo ma trận 7 ý trong hướng dẫn ôn tập K49, chỉ hỏi nội dung Chương ${C.ch(c).so}; không phải đề thi chính thức.</p>
      <div class="gio"><b class="dh">${d.phut}:00</b><button type="button" class="chinh" data-gio></button><button type="button" class="phu" data-mo>Hiện mọi lời giải</button><button type="button" class="phu" onclick="print()">In đề</button><span class="diem"></span></div>${C.kho[c].giai.length ? `<details class="ds-giai khong-in"><summary>Video giải từng ý (${C.kho[c].giai.length} video, ${Math.round(C.kho[c].giai.reduce((a, g) => a + C.phang(c, g).tong, 0) / 60)} phút)</summary>${dsGiai(c)}</details>` : ""}</header>
      ${d.cau.map((k) => `<section class="cau"><h2>Câu ${k.so} <small>(${C.so(k.d.toFixed(1))} điểm)</small></h2>${k.y.map((y) => `<article id="y${y.id}"><p class="hoi-tl"><b>${y.id.slice(1)})</b> ${C.esc(y.q)} <i>(${C.so(y.d.toFixed(1))} điểm – Mức ${y.m} – ${y.clo})</i></p>
        <textarea data-y="${y.id}" rows="4" placeholder="Viết dàn ý hoặc bài làm ý ${y.id}… (tự lưu trên máy này)" aria-label="Bài làm ý ${y.id}">${C.esc(s.bai[y.id] || "")}</textarea>
        ${giaiCua(c, y.id) ? `<p class="khong-in xem-giai"><a href="#/${c}/giai/${y.id}">▶ Video giải ý ${y.id} (${C.phut(C.phang(c, giaiCua(c, y.id)).tong)})</a> <span class="nhe">Nên tự viết trước khi xem.</span></p>` : ""}
        <details class="goi"><summary>Gợi ý: nghĩ thế nào, mở trang nào, viết mấy phút</summary><p class="muc m${y.m}">${C.MUC[y.m]}</p><p>${C.esc(y.nghi)}</p><p class="kq-p"><span>Khoảng ${y.phut} phút · Mở:</span>${C.nutTrang(c, y.p)}</p></details>
        <details class="giai"><summary>Lời giải và thang điểm ý ${y.id}</summary><table><thead><tr><th>Ý ${y.id}: nội dung chấm</th><th>Điểm</th><th>Tự chấm</th></tr></thead><tbody>${y.thang.map((t, n) => `<tr><td>${C.esc(t[0])}</td><td>${C.so(t[1])}</td><td><select data-c="${y.id}-${n}" aria-label="Điểm tự chấm">${[...new Set([0, t[1] / 2, t[1]])].map((z) => `<option value="${z}" ${+(s.cham[y.id + "-" + n] ?? -1) === z ? "selected" : ""}>${C.so(z)}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table>
          <h4>Bài viết mẫu</h4><div class="mau">${y.bai}</div><p class="loi"><b>Lỗi hay mất điểm:</b> ${C.esc(y.loi)}</p><p class="kq-p"><a href="#/${c}/bai/${y.v}">▶ Nghe lại: ${C.esc(V(c).find((z) => z.id === y.v).t)}</a></p></details></article>`).join("")}</section>`).join("")}<p class="het-de">– Hết –</p></div>`;
    const dh = app.querySelector(".dh"), ng = app.querySelector("[data-gio]"), di = app.querySelector(".diem");
    const tong = () => { const t = Object.values(s.cham).reduce((a, x) => a + +x, 0); di.textContent = Object.keys(s.cham).length ? `Tự chấm: ${C.so(+t.toFixed(3))}/10` : ""; };
    const tick = () => { const con = s.het ? Math.round((s.het - Date.now()) / 1000) : d.phut * 60; dh.textContent = C.phut(Math.max(0, con)); dh.classList.toggle("gap", !!s.het && con < 600); ng.textContent = s.het ? (con > 0 ? "Nộp bài" : "Hết giờ. Xem lời giải") : "Bắt đầu tính giờ"; if (s.het && con <= 0) clearInterval(dongHo); };
    const moHet = () => app.querySelectorAll("details.giai").forEach((x) => { x.open = true; });
    ng.addEventListener("click", () => { clearInterval(dongHo); if (!s.het) { s.het = Date.now() + d.phut * 60000; luu(); dongHo = setInterval(tick, 1000); } else { s.het = 0; luu(); moHet(); app.querySelector("details.giai").scrollIntoView({ block: "start" }); } tick(); });
    app.querySelector("[data-mo]").addEventListener("click", moHet);
    app.querySelector(".de").addEventListener("input", (e) => { const t = e.target; if (t.dataset.y) { s.bai[t.dataset.y] = t.value; luu(); } if (t.dataset.c) { s.cham[t.dataset.c] = +t.value; luu(); tong(); } });
    tong(); tick(); if (s.het) dongHo = setInterval(tick, 1000);
    const oY = moY && document.getElementById("y" + moY); if (oY) { oY.querySelector(".giai").open = true; setTimeout(() => oY.scrollIntoView({ block: "start" }), 0); }
  }

  function trangIn(c) {
    const t = C.kho[c].tra, ch = C.ch(c);
    app.innerHTML = `<div class="in-tra"><p class="khong-in"><button type="button" class="chinh" onclick="print()">In bảng này</button> <span class="nhe">In ra giấy A4 và kẹp vào giáo trình. Đề cho dùng tài liệu giấy.</span></p><h1>Chương ${ch.so}: đề hỏi gì, mở trang nào</h1><table><thead><tr><th>Đề hỏi về</th><th>Trang</th><th>Ý phải có</th></tr></thead><tbody>${t.chuDe.map((x) => `<tr><td><b>${C.esc(x.t)}</b></td><td class="so">${C.gonTrang(x.p)}</td><td>${C.esc(x.y)}</td></tr>`).join("")}</tbody></table></div>`;
  }

  function di() {
    if (may) { may.dung(); may = null; } clearInterval(dongHo); C.dongHet();
    const [, a, b, x] = (location.hash || "#/").split("/"), c = C.kho[a] && C.ch(a) ? a : null;
    const cc = c || C.ds.find((z) => z.co).id;
    document.getElementById("nav").innerHTML = [["bai", "Bài giảng"], ["trac-nghiem", "Trắc nghiệm"], ["tu-luan", "Đề tự luận"]].map(([k, t]) => `<a href="#/${cc}/${k}" ${c && (b === k || (b === "giai" && k === "tu-luan")) ? 'aria-current="page"' : ""}>${t}</a>`).join("");
    if (!c) trangChu(); else if (b === "trac-nghiem") trangTN(c); else if (b === "tu-luan") trangTL(c, x); else if (b === "giai" && C.kho[c].giai.length) trangBai(c, x, true); else if (b === "in") trangIn(c); else trangBai(c, x);
    scrollTo(0, 0);
  }
  document.getElementById("btn-tim").addEventListener("click", C.moTim);
  document.getElementById("btn-theme").addEventListener("click", () => { const r = document.documentElement, t = r.dataset.theme === "dark" ? "light" : "dark"; r.dataset.theme = t; try { localStorage.setItem("cn-theme", t); } catch (e) { } });
  addEventListener("hashchange", di);
  if (C.toanVan) C.ds.filter((x) => x.co).forEach((x) => { const s = document.createElement("script"); s.src = `local/${x.id}.js`; document.head.appendChild(s); });
  document.addEventListener("cn-local", () => { const k = document.querySelector(".canh-trang [data-trang]"), t = document.querySelector(".canh-trang .tg-dau b"); if (k && t) document.querySelector(".canh-trang").innerHTML = C.veTrang(k.dataset.trang.split(":")[0], +t.textContent.replace(/\D/g, "")); });
  di();
})();
