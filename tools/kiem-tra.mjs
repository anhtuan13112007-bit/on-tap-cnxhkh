// Kiểm tra dữ liệu (không cần trình duyệt):  node tools/kiem-tra.mjs
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url";
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."); process.chdir(goc);
const loi = [], doc = (f) => fs.readFileSync(f, "utf8");
const ctx = { document: { addEventListener() { }, dispatchEvent() { }, getElementById() { } }, location: { hostname: "x" }, localStorage: { getItem() { return null; } }, Event: class { }, console };
ctx.window = ctx; vm.createContext(ctx);
const scripts = [...doc("index.html").matchAll(/src="([^"?]+)/g)].map((m) => m[1]);
for (const f of scripts) { if (!fs.existsSync(f)) { loi.push("index.html gọi file không có: " + f); continue; } if (!/player|app\.js/.test(f)) vm.runInContext(doc(f), ctx, { filename: f }); }
const C = ctx.CN;
for (const ch of C.ds.filter((x) => x.co)) {
  const k = C.kho[ch.id], [a, b] = ch.trang, ids = new Set(k.video.map((v) => v.id));
  const tr = (p, o) => C.mang(p).forEach((x) => { if (!(x >= a && x <= b)) loi.push(`${o}: trang ${x} ngoài ${a}–${b}`); });
  const bai = (v, o) => { if (!ids.has(v)) loi.push(`${o}: không có bài ${v}`); };
  for (let p = a; p <= b; p++) { if (!k.tra.trang[p]) loi.push("Thiếu mô tả trang " + p); if (!k.tra.chuDe.some((x) => x.p.includes(p))) loi.push("Không chủ đề nào dẫn tới trang " + p); if (!k.video.some((v) => v.id !== "v0" && v.canh.some((c) => c.b.some((x) => C.mang(x.p).includes(p))))) loi.push("Không bài giảng nào dạy trang " + p); }
  k.tra.chuDe.forEach((x) => { tr(x.p, x.t); bai(x.v, x.t); });
  k.video.forEach((v) => { let n = 0; v.canh.forEach((c) => c.b.forEach((x) => { tr(x.p, v.id); if (x.hoi && !x.hoi.o[x.hoi.d]) loi.push(v.id + ": đáp án câu hỏi sai vị trí"); if (!k.am[v.id]?.[n] || !fs.existsSync(`audio/${ch.id}/${v.id}-${n}.mp3`)) loi.push(`Thiếu giọng ${v.id}-${n}`); n++; })); if (k.am[v.id]?.length !== n) loi.push(v.id + ": số đoạn giọng khác số bước"); for (const z of ["doi-song", "ly-thuyet", "van-dung", "hoi"]) if (!v.canh.some((c) => c.k === z)) loi.push(`${v.id}: thiếu phần ${z}`); });
  k.tn.cau.forEach((x, i) => { tr(x.p, "TN " + (i + 1)); bai(x.v, "TN " + (i + 1)); if (x.o.length !== 4 || new Set(x.o).size !== 4) loi.push(`TN ${i + 1}: cần 4 đáp án khác nhau`); });
  // Video giải đề: mỗi ý một video, đủ phần, tổng các nhãn +điểm bằng điểm của ý
  const yTL = k.tl.cau.flatMap((c) => c.y);
  for (const y of yTL) if (k.giai.filter((g) => g.y === y.id).length !== 1) loi.push(`Ý ${y.id}: cần đúng một video giải`);
  k.giai.forEach((v) => {
    const y = yTL.find((z) => z.id === v.y); if (!y) return loi.push(v.id + ": không có ý " + v.y); let n = 0, d = 0;
    if (ids.has(v.id)) loi.push(v.id + ": trùng mã với bài giảng");
    v.canh.forEach((c) => c.b.forEach((x) => { tr(x.p, v.id); if (x.hoi && !x.hoi.o[x.hoi.d]) loi.push(v.id + ": đáp án câu hỏi sai vị trí"); for (const m of (x.h || "").matchAll(/class="cong">\+([\d,]+)/g)) d += +m[1].replace(",", "."); if (!k.am[v.id]?.[n] || !fs.existsSync(`audio/${ch.id}/${v.id}-${n}.mp3`)) loi.push(`Thiếu giọng ${v.id}-${n}`); n++; }));
    if (k.am[v.id]?.length !== n) loi.push(v.id + ": số đoạn giọng khác số bước");
    if (Math.abs(d - y.d) > 1e-9) loi.push(`${v.id}: nhãn điểm cộng lại ${d}, đề cho ${y.d}`);
    for (const z of ["doc-de", "hoi", "mo-trang", "viet-bai", "soat"]) if (!v.canh.some((c) => c.k === z)) loi.push(`${v.id}: thiếu phần ${z}`);
  });
  const muc = { 1: 0, 2: 0, 3: 0 }; let t = 0;
  k.tl.cau.forEach((c) => { let s = 0; c.y.forEach((y) => { s += y.d; muc[y.m] += y.d; tr(y.p, y.id); bai(y.v, y.id); if (Math.abs(y.thang.reduce((m, x) => m + x[1], 0) - y.d) > 1e-9) loi.push(y.id + ": thang điểm lệch"); }); t += s; if (s !== c.d) loi.push("Câu " + c.so + " lệch điểm"); });
  if (t !== 10 || muc[1] !== 2 || muc[2] !== 6 || muc[3] !== 2) loi.push("Đề không khớp ma trận 2–6–2");
  console.log(`${ch.id}: ${k.video.length} bài giảng, ${k.giai.length} video giải đề, ${k.tra.chuDe.length} chủ đề tra cứu, ${k.tn.cau.length} câu trắc nghiệm, đề ${t} điểm`);
  // Thử tra cứu bằng câu hỏi thật: [câu hỏi, trang phải có trong kết quả đầu]
  const thu = `data/${ch.id}/thu-tra-cuu.json`;
  if (fs.existsSync(thu)) { const ds = JSON.parse(doc(thu)); let ok = 0; for (const [q, p] of ds) { const r = C.tim(q)[0], co = r ? (r.loai === "trang" ? [r.p] : r.x.p) : []; if (co.includes(p)) ok++; else loi.push(`Tra cứu sai: “${q}” cần tr. ${p}, ra ${r ? r.x.t : "trống"}`); } console.log(`  tra cứu đúng ${ok}/${ds.length}`); }
}
console.log(loi.length ? "LỖI:\n- " + loi.join("\n- ") : "Dữ liệu ổn."); process.exit(loi.length ? 1 : 0);
