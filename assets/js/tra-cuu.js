/* Tra cứu “đề hỏi gì → trang nào” + khung xem trang giáo trình */
(function () {
  const C = window.CN;
  const bo = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
  const TAT = { cnxhkh: "chu nghia xa hoi khoa hoc", cnxh: "chu nghia xa hoi", cntb: "chu nghia tu ban", gccn: "giai cap cong nhan", cncs: "chu nghia cong san", ktct: "kinh te chinh tri", cndv: "chu nghia duy vat", xhcn: "xa hoi chu nghia", tbcn: "tu ban chu nghia", llsx: "luc luong san xuat", qhsx: "quan he san xuat", engels: "angghen", marx: "mac", lenin: "lenin", logic: "logic" };
  const BO_QUA = new Set("neu trinh bay giai thich lam ro phan tich hay cua va la ve theo cho cac nhung mot trong voi the nao gi vi sao tai cau anh chi em ban duoc co khi den doi su viec nay do tu hoc mon".split(" "));
  const mo = (s) => bo(s).replace(/\b(vi|tai) sao\b/g, "visao").split(" ") // “vì sao” giữ lại thành một từ: đề hỏi lý do khác đề hỏi khái niệm
    .map((w) => TAT[w] || w).join(" ");
  // “chủ nghĩa xã hội khoa học” có ở hầu hết chủ đề nên không giúp phân biệt: bỏ khỏi câu hỏi khi còn từ khác
  const CHUNG = /\bchu nghia xa hoi khoa hoc\b/g;
  let kho = null;
  function lap() {
    kho = [];
    C.ds.forEach((ch) => {
      const d = (C.kho[ch.id] || {}).tra; if (!d) return;
      d.chuDe.forEach((x) => kho.push({ c: ch.id, loai: "chude", x, t: " " + mo(x.t) + " ", k: " " + mo(x.k) + " ", y: " " + mo(x.y) + " " }));
      Object.entries(d.trang).forEach(([p, x]) => {
        const tv = C.cucBo[ch.id] ? C.cucBo[ch.id].pages[p].replace(/<[^>]+>/g, " ") : "";
        kho.push({ c: ch.id, loai: "trang", p: +p, x, t: " " + mo(x.t) + " ", k: " " + mo(x.y.join(" ")) + " ", y: " " + mo(tv + " " + (x.q || "")) + " " });
      });
    });
    const df = {};
    kho.forEach((e) => new Set((e.t + e.k).trim().split(/\s+/)).forEach((w) => { df[w] = (df[w] || 0) + 1; }));
    kho.idf = (w) => Math.log(1 + kho.length / (1 + (df[w] || 0)));
  }
  document.addEventListener("cn-local", () => { kho = null; });
  C.tim = function (q, n = 8) {
    if (!kho) lap();
    let s = mo(q); const rieng = s.replace(CHUNG, " ").replace(/\s+/g, " ").trim();
    const loc = (t) => t.split(" ").filter((w) => w && !BO_QUA.has(w));
    let tu = loc(rieng); if (!tu.length) tu = loc(s);
    if (!tu.length) return [];
    const cap = tu.slice(1).map((w, i) => tu[i] + " " + w);
    const r = kho.map((e) => {
      let d = 0, trung = 0;
      new Set(tu).forEach((w) => {
        const i = kho.idf(w), a = e.t.includes(" " + w + " "), b = e.k.includes(" " + w + " "), c = e.y.includes(" " + w + " ");
        if (a || b || c) trung++;
        d += i * (a ? 4 : 0) + i * (b ? 3 : 0) + i * (c ? 1 : 0);
      });
      new Set(cap).forEach((w) => { const i = w.split(" ").reduce((m, z) => m + kho.idf(z), 0) / 2; if (e.t.includes(" " + w + " ")) d += 6 * i; else if (e.k.includes(" " + w + " ")) d += 4 * i; else if (e.y.includes(" " + w + " ")) d += 1.5 * i; });
      d *= 0.4 + 0.6 * trung / new Set(tu).size;
      d /= 1 + Math.log(1 + (e.t.split(" ").length + e.k.split(" ").length) / 30); // không ưu ái chủ đề có quá nhiều từ khóa
      if (e.loai === "trang") d *= 0.55;
      return { ...e, d };
    }).filter((e) => e.d > 0).sort((a, b) => b.d - a.d);
    return r.length ? r.filter((e) => e.d > r[0].d * 0.25).slice(0, n) : [];
  };
  const MUC = {
    1: "Mức 1 – Nhớ: viết ngắn, đúng, đủ các vế; không phân tích thêm.",
    2: "Mức 2 – Hiểu: mỗi luận điểm một đoạn, nêu xong phải diễn giải; chỉ nêu ý thì được nửa điểm.",
    3: "Mức 3 – Vận dụng: cơ sở lý luận → đối chiếu, kết luận rõ → giải pháp hoặc trách nhiệm cụ thể."
  };
  C.MUC = MUC;
  C.doanMuc = (q) => {
    const s = " " + bo(q) + " ";
    if (/ (van dung|lien he|tinh huong|dung hay sai|dung sai|y kien|trach nhiem|phan bac) /.test(s)) return 3;
    if (/ (giai thich|lam ro|phan tich|vi sao|tai sao|chung minh|dien giai|lam sang to|so sanh) /.test(s)) return 2;
    if (/ (neu|trinh bay|liet ke|khai niem|dinh nghia|ke ten|xac dinh) /.test(s)) return 1;
    return 0;
  };
  function dong(e, mo1) {
    if (e.loai === "trang") return `<div class="kq"><div class="kq-t"><b>${C.esc(e.x.t)}</b></div><div class="kq-p">${C.nutTrang(e.c, e.p)}</div></div>`;
    const x = e.x, v = (C.kho[e.c].video.find((z) => z.id === x.v) || {}).t;
    return `<div class="kq ${mo1 ? "dau" : ""}"><div class="kq-t"><b>${C.esc(x.t)}</b><span class="the">Ch. ${C.ch(e.c).so}</span></div><div class="kq-p"><span>Mở giáo trình:</span>${C.nutTrang(e.c, x.p)}</div>
      <p>${C.esc(x.y)}</p>${v ? `<a href="#/${e.c}/bai/${x.v}" data-dong>▶ Nghe giảng: ${C.esc(v)}</a>` : ""}</div>`;
  }
  // gợi ý lấy từ goiY của từng chương, càng nhiều chương thì mỗi chương góp càng ít
  const goiY = () => { const a = C.ds.filter((x) => x.co).map((x) => C.kho[x.id].tra.goiY || []), n = Math.max(1, Math.ceil(5 / a.length)); return a.flatMap((x) => x.slice(0, n)); };
  C.gan = function (hop, tuDong) { // gắn ô tra cứu vào một khung
    hop.innerHTML = `<div class="o-tim"><input type="search" placeholder="Dán câu hỏi trong đề, gõ từ khóa hoặc số trang…" aria-label="Nội dung cần tra" autocomplete="off"></div>
      <div class="goi-y">${goiY().map((g) => `<button type="button" data-g="${g}">${g}</button>`).join("")}</div><div class="kq-ds" aria-live="polite"></div>`;
    const o = hop.querySelector("input"), ds = hop.querySelector(".kq-ds");
    const ve = () => {
      const q = o.value.trim(); hop.classList.toggle("co-kq", !!q);
      if (!q) { ds.innerHTML = ""; return; }
      const so = q.match(/^(?:tr\.?|trang)?\s*(\d{1,3})$/i);
      if (so) {
        const c = C.ds.find((x) => x.co && +so[1] >= x.trang[0] && +so[1] <= x.trang[1]);
        ds.innerHTML = c ? dong({ loai: "trang", c: c.id, p: +so[1], x: C.kho[c.id].tra.trang[so[1]] }) : `<p class="nhe">Trang ${so[1]} không thuộc chương nào đã có trên web.</p>`; return;
      }
      const r = C.tim(q), m = C.doanMuc(q);
      ds.innerHTML = (m ? `<div class="muc m${m}">${MUC[m]}</div>` : "") + (r.length ? r.map((e, i) => dong(e, i === 0)).join("") : `<p class="nhe">Chưa thấy nội dung khớp. Thử vài từ khóa ngắn hơn.</p>`);
    };
    o.addEventListener("input", ve);
    o.addEventListener("keydown", (e) => { if (e.key === "Enter") ds.querySelector("[data-trang]")?.click(); });
    hop.querySelector(".goi-y").addEventListener("click", (e) => { const g = e.target.dataset.g; if (g) { o.value = g; ve(); o.focus(); } });
    if (tuDong) setTimeout(() => o.focus(), 30);
  };
  /* ---------- Khung xem trang giáo trình ---------- */
  C.veTrang = function (c, p) {
    const d = C.kho[c].tra.trang, x = d[p], lo = C.cucBo[c], ch = C.ch(c);
    if (!x) return "";
    const cd = C.kho[c].tra.chuDe.filter((z) => z.p.includes(p)), vs = C.kho[c].video.filter((v) => v.id !== "v0" && p >= v.p[0] && p <= v.p[1]);
    return `<div class="tg-dau"><button type="button" class="icon-btn" data-trang="${c}:${p - 1}" ${d[p - 1] ? "" : "disabled"} aria-label="Trang trước">‹</button><div><small>Giáo trình · Chương ${ch.so}</small><b>Trang ${p}</b></div><button type="button" class="icon-btn" data-trang="${c}:${p + 1}" ${d[p + 1] ? "" : "disabled"} aria-label="Trang sau">›</button></div>
      <h3>${C.esc(x.t)}</h3><p class="nhan">Trên trang này, từ trên xuống:</p><ol>${x.y.map((y) => `<li>${C.esc(y)}</li>`).join("")}</ol>
      ${x.q ? `<blockquote>${C.esc(x.q)}</blockquote>` : ""}
      ${lo ? `<details class="tv" open><summary>Toàn văn trang ${p}</summary><div>${lo.pages[p]}</div></details>${lo.img.includes(p) ? `<details class="tv"><summary>Ảnh chụp trang ${p}</summary><a href="local/img/${c}/${p}.jpg" target="_blank"><img loading="lazy" src="local/img/${c}/${p}.jpg" alt="Ảnh trang ${p}"></a></details>` : ""}` : `<p class="mo-sach">📖 Mở giáo trình giấy trang <b>${p}</b> để đọc nguyên văn.</p>`}
      ${cd.length ? `<p class="nhan">Đề có thể hỏi:</p><ul class="hoi-ds">${cd.slice(0, 5).map((z) => `<li>${C.esc(z.t)} <i>(tr. ${C.gonTrang(z.p)})</i></li>`).join("")}</ul>` : ""}
      ${vs.map((v) => `<a class="nghe" href="#/${c}/bai/${v.id}" data-dong>▶ ${C.esc(v.t)}</a>`).join("")}`;
  };
  const tim = () => document.getElementById("tim"), ngan = () => document.getElementById("ngan");
  let truoc = null;
  C.moTim = () => { truoc = document.activeElement; tim().hidden = false; C.gan(tim().firstElementChild, true); };
  C.dong = () => { const mo = !tim().hidden || !ngan().hidden; if (!ngan().hidden) ngan().hidden = true; else tim().hidden = true; if (mo && truoc && document.contains(truoc)) truoc.focus(); };
  C.dongHet = () => { tim().hidden = ngan().hidden = true; };
  C.moTrang = (c, p) => {
    const canh = document.querySelector(".canh-trang");
    if (canh && canh.offsetParent && tim().hidden && ngan().hidden && innerWidth >= 1080) { canh.innerHTML = C.veTrang(c, p); canh.scrollTop = 0; return; }
    if (ngan().hidden) truoc = document.activeElement;
    ngan().hidden = false; const h = ngan().firstElementChild;
    h.innerHTML = `<button type="button" class="icon-btn x" data-x aria-label="Đóng">✕</button>` + C.veTrang(c, p); h.scrollTop = 0; h.querySelector("[data-x]").focus();
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-trang]");
    if (t) { e.preventDefault(); const [c, p] = t.dataset.trang.split(":"); C.moTrang(c, +p); return; }
    if (e.target.closest("[data-x]") || e.target.classList.contains("lop")) C.dong();
    if (e.target.closest("[data-dong]")) C.dongHet();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") C.dong();
    if ((e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) || (e.ctrlKey && e.key.toLowerCase() === "k")) { e.preventDefault(); C.moTim(); }
  });
})();
