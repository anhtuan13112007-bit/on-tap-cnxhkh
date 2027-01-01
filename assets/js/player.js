/* Trình phát bài giảng: slide + giọng thu sẵn (mp3 từng bước) + phụ đề + khung trang giáo trình chạy theo */
(function () {
  const C = window.CN;
  const LOAI = { "doi-song": "Ví dụ đời sống", "ly-thuyet": "Lý thuyết giáo trình", "van-dung": "Cách vận dụng khi thi", hoi: "Câu hỏi dừng hình", "doc-de": "Đọc đề", "mo-trang": "Mở trang", "viet-bai": "Viết bài", soat: "Soát lỗi" };
  C.LOAI = LOAI;
  C.phang = function (c, v) {
    if (v._f) return v._f;
    const am = (C.kho[c].am || {})[v.id] || []; let t = 0; const b = [];
    v.canh.forEach((k, ki) => k.b.forEach((x, j) => { const a = am[b.length], d = a ? a[0] : Math.max(3, x.s.length / 14); b.push({ k, ki, j, x, t, d, src: a ? `audio/${c}/${v.id}-${b.length}.mp3?${a[1]}` : null }); t += d; }));
    return (v._f = { b, tong: t });
  };
  C.phatBai = function (host, c, v, batDau) {
    const { b, tong } = C.phang(c, v), khoa = `vt-${c}-${v.id}`;
    const el = C.h(`<section class="may" tabindex="-1" aria-label="Bài giảng ${C.esc(v.t)}">
      <div class="san"><div class="san-dau"><span class="loai"></span><b class="ten-canh"></b><span class="san-p"></span></div><div class="slide"></div><button type="button" class="to" data-a="phat" aria-label="Phát bài giảng">▶</button></div>
      <div class="phu-de" aria-live="off"></div>
      <div class="thanh" role="slider" tabindex="0" aria-label="Vị trí" aria-valuemin="0" aria-valuemax="${Math.round(tong)}"><i></i>${v.canh.map((k, i) => { const f = b.find((z) => z.ki === i); return i ? `<s style="left:${f.t / tong * 100}%"></s>` : ""; }).join("")}</div>
      <div class="dk"><button type="button" data-a="lui" aria-label="Bước trước">⏮</button><button type="button" data-a="phat" class="chinh">▶ Phát</button><button type="button" data-a="toi" aria-label="Bước sau">⏭</button><span class="tg"></span><span class="cach"></span>
        <select aria-label="Tốc độ">${[0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75].map((r) => `<option value="${r}">${C.so(r)}×</option>`).join("")}</select><button type="button" data-a="full" aria-label="Toàn màn hình">⛶</button></div></section>`);
    host.appendChild(el);
    const $ = (s) => el.querySelector(s), au = new Audio(), slide = $(".slide"), pd = $(".phu-de"), fill = $(".thanh i");
    let i = -1, phat = false, toc = C.doc("toc", 1), cau = [], cho = false, hetGio = null, t0 = 0, xong = false;
    $("select").value = toc; au.preload = "auto";
    const song = () => document.contains(el);
    const nut = () => { el.classList.toggle("dang", phat); el.querySelector(".chinh").textContent = phat ? "⏸ Dừng" : xong ? "↻ Nghe lại" : "▶ Phát"; };
    const viTri = () => (i < 0 ? 0 : b[i].t + (b[i].src ? Math.min(au.currentTime || 0, b[i].d) : 0));
    function capNhat() {
      if (!song()) { au.pause(); return; }
      const t = xong ? tong : viTri(); fill.style.width = t / tong * 100 + "%"; $(".tg").textContent = C.phut(t) + " / " + C.phut(tong); $(".thanh").setAttribute("aria-valuenow", Math.round(t));
      if (i >= 0 && cau.length) { const r = b[i].src ? (au.currentTime || 0) / b[i].d : 0, k = cau.findIndex((z) => r < z[1]); const z = cau[k < 0 ? cau.length - 1 : k][0]; if (pd.textContent !== z) pd.textContent = z; }
    }
    function ve(n) {
      const z = b[n]; i = n; xong = false;
      const cs = z.x.s.match(/[^.!?]+[.!?]+/g) || [z.x.s], L = cs.reduce((a, s) => a + s.length, 0); let tich = 0; cau = cs.map((s) => [s.trim(), (tich += s.length / L)]);
      $(".loai").textContent = LOAI[z.k.k]; $(".loai").className = "loai l-" + z.k.k; $(".ten-canh").textContent = z.k.t; $(".san-p").innerHTML = C.nutTrang(c, z.x.p);
      if (z.x.hoi) veHoi(z.x.hoi); else slide.innerHTML = `<div class="nd">${z.x.h}</div>`;
      slide.scrollTop = 0; cho = false;
      const canh = document.querySelector(".canh-trang"); if (canh) { canh.innerHTML = C.veTrang(c, C.mang(z.x.p)[0]); canh.scrollTop = 0; }
      document.querySelectorAll(".muc-luc [data-i]").forEach((m) => m.classList.toggle("dang", +m.dataset.i === b.findIndex((q) => q.ki === z.ki)));
      C.ghi(khoa, n); if (b[n + 1] && b[n + 1].src) { const pre = new Audio(); pre.preload = "auto"; pre.src = b[n + 1].src; }
      pd.textContent = cau[0][0];
    }
    function veHoi(h) {
      slide.innerHTML = `<div class="nd hoi"><h3>${h.q}</h3><div class="lc">${h.o.map((o, k) => `<button type="button" data-k="${k}"><b>${"ABCD"[k]}</b>${o}</button>`).join("")}</div><div class="gt" hidden></div></div>`;
      slide.querySelector(".lc").addEventListener("click", (e) => {
        const n = e.target.closest("[data-k]"); if (!n || n.disabled) return;
        slide.querySelectorAll("[data-k]").forEach((m) => { m.disabled = true; if (+m.dataset.k === h.d) m.classList.add("dung"); }); if (+n.dataset.k !== h.d) n.classList.add("sai");
        const g = slide.querySelector(".gt"); g.hidden = false; g.innerHTML = `<b>${+n.dataset.k === h.d ? "Đúng rồi." : "Chưa đúng."}</b> ${h.g} <button type="button" class="chinh" data-a="tiep">Tiếp tục ▶</button>`; g.scrollIntoView({ block: "nearest" });
      });
    }
    function nap(off) { clearTimeout(hetGio); const z = b[i]; if (z.src) { au.src = z.src; au.playbackRate = toc; au.defaultPlaybackRate = toc; if (off) au.currentTime = off; } else au.removeAttribute("src"); }
    function chay() {
      phat = true; nut();
      if (b[i].src) au.play().catch((e) => { if (e.name !== "AbortError") { phat = false; nut(); pd.textContent = "Chưa phát được âm thanh. Hãy kiểm tra mạng rồi bấm Phát lại."; } });
      else hetGio = setTimeout(het, b[i].d * 1000 / toc);
    }
    function den(n, off, tiep) { au.pause(); if (n >= b.length) return ketThuc(); ve(Math.max(0, n)); nap(off); nut(); if (tiep) chay(); else { phat = false; nut(); } capNhat(); }
    function het() { if (!song()) return; if (b[i].x.hoi) { const g = slide.querySelector(".gt"); cho = true; phat = false; nut(); pd.textContent = g.hidden ? "Chọn một đáp án để xem giải thích." : ""; return; } den(i + 1, 0, true); }
    function ketThuc() {
      phat = false; xong = true; cho = false; au.pause(); nut(); capNhat(); const da = C.doc("da-xem", {}); da[c + ":" + v.id] = 1; C.ghi("da-xem", da); C.ghi(khoa, null);
      if (v.y) { const ds = C.kho[c].giai, sau = ds[ds.indexOf(v) + 1], y = C.yDe(c, v.y);
        slide.innerHTML = `<div class="nd het"><h3>Giờ đến lượt bạn</h3><p>Đóng video, tự viết lại ý ${v.y} trong ${y.phut} phút rồi chấm theo thang điểm.</p><p><a class="chinh" href="#/${c}/tu-luan/${v.y}">Viết và tự chấm ý ${v.y}</a>${sau ? ` <a class="phu" href="#/${c}/giai/${sau.y}">Video ý ${sau.y} ▶</a>` : ""}</p></div>`; pd.textContent = ""; return; }
      const ds = C.kho[c].video, sau = ds[ds.indexOf(v) + 1];
      slide.innerHTML = `<div class="nd het"><h3>Xong bài: ${C.esc(v.t)}</h3><p>Trước khi đi tiếp, hãy thử nói lại ba ý chính mà không nhìn màn hình.</p><p>${sau ? `<a class="chinh" href="#/${c}/bai/${sau.id}">Bài tiếp theo: ${C.esc(sau.t)} ▶</a>` : `<a class="chinh" href="#/${c}/trac-nghiem">Làm trắc nghiệm cả chương ▶</a>`}</p></div>`; pd.textContent = "";
    }
    const bam = () => { if (phat) { phat = false; au.pause(); clearTimeout(hetGio); nut(); } else if (xong) den(0, 0, true); else if (cho) den(i + 1, 0, true); else { if (i < 0) den(0, 0, true); else chay(); } };
    const tuaDen = (t) => { let n = b.findIndex((z) => t < z.t + z.d); if (n < 0) n = b.length - 1; den(n, Math.max(0, t - b[n].t), phat); };
    au.addEventListener("ended", het); au.addEventListener("timeupdate", capNhat);
    el.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a; if (!a) return;
      if (a === "phat") bam(); if (a === "toi") den(i + 1, 0, phat); if (a === "lui") den(au.currentTime > 3 ? i : i - 1, 0, phat); if (a === "tiep") den(i + 1, 0, true);
      if (a === "full") document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen && el.requestFullscreen();
    });
    $(".thanh").addEventListener("click", (e) => { const r = $(".thanh").getBoundingClientRect(); tuaDen((e.clientX - r.left) / r.width * tong); });
    $(".thanh").addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); tuaDen(Math.min(tong - 1, Math.max(0, viTri() + (e.key === "ArrowRight" ? 5 : -5)))); } });
    $("select").addEventListener("change", (e) => { toc = +e.target.value; au.playbackRate = au.defaultPlaybackRate = toc; C.ghi("toc", toc); });
    const phim = (e) => {
      if (!song()) { document.removeEventListener("keydown", phim); au.pause(); return; }
      if (/INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY/.test(e.target.tagName) || !document.getElementById("tim").hidden) return;
      if (e.code === "Space") { e.preventDefault(); bam(); } if (e.key === "ArrowRight") den(i + 1, 0, phat); if (e.key === "ArrowLeft") den(i - 1, 0, phat);
    };
    document.addEventListener("keydown", phim);
    const cu = C.doc(khoa, 0); den(batDau != null ? batDau : cu && cu < b.length ? cu : 0, 0, false);
    return { den: (n) => { den(n, 0, phat || true); el.scrollIntoView({ block: "start", behavior: "smooth" }); }, dung: () => { au.pause(); clearTimeout(hetGio); phat = false; } };
  };
})();
