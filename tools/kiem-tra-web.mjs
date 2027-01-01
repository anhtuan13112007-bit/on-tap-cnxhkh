// Mở web bằng Chrome thật, đi qua mọi trang và mọi slide, báo lỗi JS / tràn khung, chụp ảnh.
// Dùng: node tools/kiem-tra-web.mjs <thư mục lưu ảnh> <may|dt> <slide|chucnang|slide:cN> [url]
//   may = máy tính 1280, dt = điện thoại 360; slide = đi qua mọi slide (slide:c2 = chỉ chương 2 và chụp TỪNG slide để xem bằng mắt), chucnang = các trang, phát giọng, tra cứu, chấm bài.
//   Bốn tổ hợp độc lập với nhau: chạy song song cả bốn cho nhanh.
import { spawn } from "node:child_process"; import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), out = path.resolve(process.argv[2]), dt = process.argv[3] === "dt", [phan, rieng] = (process.argv[4] || "slide").split(":"), ten = (dt ? "Điện thoại" : "Máy tính") + " · " + phan; fs.mkdirSync(out, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".jpg": "image/jpeg" };
const sv = http.createServer((q, r) => { const f = path.join(goc, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); if (!f.startsWith(goc) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } const b = fs.readFileSync(f), m = { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "Accept-Ranges": "bytes" }, g = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ""); if (g) { const a = +g[1], z = g[2] ? +g[2] : b.length - 1; r.writeHead(206, { ...m, "Content-Range": `bytes ${a}-${z}/${b.length}` }); return r.end(b.subarray(a, z + 1)); } r.writeHead(200, m); r.end(b); });
await new Promise((r) => sv.listen(0, "127.0.0.1", r)); const URL0 = process.argv[5] || `http://127.0.0.1:${sv.address().port}/`;
const CH = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find((f) => fs.existsSync(f));
const prof = path.join(out, "prof-" + (dt ? "dt-" : "may-") + phan + (rieng || "")), ch = spawn(CH, ["--headless=new", "--disable-gpu", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "--remote-debugging-port=0", "--user-data-dir=" + prof, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const cong = await new Promise((r, j) => { let s = ""; ch.stderr.on("data", (d) => { s += d; const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(s); if (m) r(m[1]); }); setTimeout(() => j(Error("Chrome không mở được")), 15000); });
const nghi = (t) => new Promise((r) => setTimeout(r, t)), tg = (await (await fetch(`http://127.0.0.1:${cong}/json`)).json()).find((t) => t.type === "page"), ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const cho = new Map(), loi = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)?.(d.result); cho.delete(d.id); } else if (d.method === "Runtime.exceptionThrown") loi.push("JS: " + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 200)); else if (d.method === "Network.responseReceived" && d.params.response.status >= 400 && !/\/local\//.test(d.params.response.url)) loi.push("HTTP " + d.params.response.status + " " + d.params.response.url); };
const gui = (method, params = {}) => new Promise((r) => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (e) => { const r = await gui("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) loi.push("JS: " + (r.exceptionDetails.exception?.description || "").slice(0, 200)); return r.result?.value; };
const anh = async (n) => { const s = await gui("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(out, `${dt ? "dt" : "may"}-${n}.png`), Buffer.from(s.data, "base64")); };
await gui("Runtime.enable"); await gui("Network.enable"); await gui("Page.enable"); await gui("Emulation.setDeviceMetricsOverride", { width: dt ? 360 : 1280, height: dt ? 780 : 860, deviceScaleFactor: 1, mobile: dt });
if (rieng) await gui("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }); // ảnh chụp không bị mờ giữa hiệu ứng
await gui("Page.navigate", { url: URL0 }); await nghi(1500);
const TRAN = `(()=>{const w=document.documentElement.clientWidth;return document.documentElement.scrollWidth>w+1?[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>w+1).slice(0,3).map(e=>e.tagName+'.'+e.className).join(' ')||'có':''})()`;
const chuong = JSON.parse(await js(`JSON.stringify(CN.ds.filter(x=>x.co).map(x=>[x.id,[...CN.kho[x.id].video,...CN.kho[x.id].giai].map(v=>[v.id,CN.phang(x.id,v).b.length,v.y?"giai/"+v.y:"bai/"+v.id])]))`)); let so = 0;
if (phan === "chucnang") for (const [n, h] of [["nha", "#/"], ...chuong.flatMap(([k]) => [[k + "-tn", `#/${k}/trac-nghiem`], [k + "-tl", `#/${k}/tu-luan`], [k + "-in", `#/${k}/in`]])]) { await js(`location.hash='${h}'`); await nghi(350); const t = await js(TRAN); if (t) loi.push(`Tràn ngang ở ${h}: ${t}`); await anh(n); }
if (phan === "slide") for (const [k, ds] of chuong.filter((x) => !rieng || x[0] === rieng)) for (const [v, n, duong] of ds) {
  await js(`localStorage.removeItem('cn-vt-${k}-${v}');location.hash='#/${k}/${duong}'`); await nghi(200);
  for (let i = 0; i < n; i++) { const r = JSON.parse(await js(`(async()=>{${i ? `document.querySelector('[data-a=toi]').click();` : ""}await new Promise(r=>setTimeout(r,25));const s=document.querySelector('.slide');return JSON.stringify({x:s.scrollWidth-s.clientWidth,y:s.scrollHeight-s.clientHeight,t:${TRAN},c:s.innerText.length})})()`)); so++; if (r.x > 1 || r.t) loi.push(`Tràn ngang slide ${k}/${v}-${i} ${r.t}`); if (!dt && r.y > 2) loi.push(`Slide cao quá khung ${k}/${v}-${i}: ${r.y}px`); if (!r.c) loi.push(`Slide trống ${v}-${i}`); if (rieng) await anh(v + "-" + i); }
}
if (phan === "slide") console.log(`${ten}: ${so} slide`);
else {
// Phát thật: âm thanh chạy, hết bước tự sang bước sau
await js(`localStorage.removeItem('cn-vt-c1-v1');location.hash='#/c1/bai/v1'`); await nghi(400); await js(`document.querySelector('.to').click()`); await nghi(3000);
const a = await js(`document.querySelector('.tg').textContent`), p1 = await js(`document.querySelector('.ten-canh').textContent`); await js(`(()=>{const t=document.querySelector('.thanh'),b=CN.phang('c1',CN.kho.c1.video[1]),r=t.getBoundingClientRect();t.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+r.width*(b.b[0].d-1.2)/b.tong}))})()`); await nghi(3500);
const p2 = await js(`document.querySelector('.ten-canh').textContent`); if (!/^0:0[1-4]/.test(a)) loi.push("Giọng không chạy: " + a); if (p1 === p2) loi.push("Không tự sang bước sau: " + p2);
console.log(`${ten}: phát ${a}, “${p1}” → “${p2}”`);
// Tra cứu, khung trang, trắc nghiệm, tự luận
await js(`document.querySelector('.chinh').click();CN.moTim();document.querySelector('#tim input').value='Giải thích ba phát kiến vĩ đại';document.querySelector('#tim input').dispatchEvent(new Event('input'))`); await nghi(300); await anh("tim");
await js(`document.querySelector('#tim .kq [data-trang]').click()`); await nghi(300); await anh("trang"); if (!/Trang 18/.test(await js(`document.querySelector('.ngan-hop').innerText`))) loi.push("Khung trang không mở đúng trang 18");
await js(`CN.dongHet();location.hash='#/c1/trac-nghiem'`); await nghi(300); await js(`document.querySelector('.cau-tn [data-k]').click()`); await nghi(200); await anh("tn-tra-loi"); if (!await js(`!!document.querySelector('.cau-tn .dung')`)) loi.push("Trắc nghiệm không chấm");
await js(`location.hash='#/c1/tu-luan'`); await nghi(300); await js(`document.querySelector('[data-mo]').click();document.querySelectorAll('.giai select').forEach(s=>{s.selectedIndex=s.options.length-1;s.dispatchEvent(new Event('input',{bubbles:true}))});document.querySelector('#y1b .giai').scrollIntoView()`); await nghi(300); const d = await js(`document.querySelector('.diem').textContent`); if (d !== "Tự chấm: 10/10") loi.push("Cộng điểm sai: " + d); const tt = await js(TRAN); if (tt) loi.push("Tràn ngang lời giải: " + tt); await anh("tl-giai");
// Video giải đề: mở từ đề, phát được, quay về đúng ý
await js(`document.querySelector('#y1b .xem-giai a').click()`); await nghi(400); if (!/Giải ý 1b/.test(await js(`document.querySelector('h1').textContent`))) loi.push("Không mở được video giải ý 1b");
await js(`document.querySelector('.to').click()`); await nghi(2500); const g = await js(`document.querySelector('.tg').textContent`); if (!/^0:0[1-3]/.test(g)) loi.push("Video giải không phát: " + g); await anh("giai");
await js(`document.querySelector('.cot a[href*="tu-luan"]').click()`); await nghi(400); const yt = await js(`document.querySelector('#y1b').getBoundingClientRect().top`); if (!(yt >= 0 && yt < 300)) loi.push("Không quay về đúng ý 1b: " + yt); await anh("ve-de");
await js(`document.getElementById('btn-theme').click();location.hash='#/c1/bai/v5'`); await nghi(400); await anh("sang");
}
ws.close(); ch.kill(); sv.close(); await nghi(300); try { fs.rmSync(prof, { recursive: true, force: true }); } catch { }
console.log(loi.length ? "LỖI:\n- " + [...new Set(loi)].join("\n- ") : "Không có lỗi."); process.exit(loi.length ? 1 : 0);
