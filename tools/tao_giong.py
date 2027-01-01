"""Thu giọng đọc tiếng Việt cho bài giảng (edge-tts, giọng HoaiMy). Cần: pip install edge-tts ; Node.js
Dùng:  python tools/tao_giong.py 1      (số chương) — chỉ thu lại những bước có lời giảng thay đổi.
Sinh:  audio/cN/<bài>-<bước>.mp3  và  data/cN/am-thanh.js (thời lượng + mã phiên bản)
Lưu ý: lời giảng được gửi tới dịch vụ đọc của Microsoft Edge, nên đừng đặt thông tin cá nhân vào lời giảng."""
import asyncio, hashlib, json, re, subprocess, sys
from pathlib import Path
import edge_tts

n = int(sys.argv[1]); web = Path(__file__).resolve().parent.parent; c = f"c{n}"
GIONG, TOC_DO = "vi-VN-HoaiMyNeural", "-2%"
DOC = {"Ăngghen": "Ăng-ghen", "Lênin": "Lê-nin", "Hêghen": "Hê-ghen", "Phoiơbắc": "Phoi-ơ-bắc", "Phuriê": "Phu-ri-ê", "Ximông": "Xi-mông",
       "Xilêdi": "Xi-lê-di", "Đuyrinh": "Đuy-rinh", "mácxít": "mác-xít", "lôgíc": "lô-gích", "Lôgíc": "Lô-gích", "Xôviết": "Xô-viết",
       "Bônsêvích": "Bôn-sê-vích", "Mátxcơva": "Mát-xcơ-va", "Xtalin": "Xta-lin", "Mác - Lê": "Mác Lê"}
js = "global.CN={video:(c,a)=>A.push(...a)};const A=[];for(const f of process.argv.slice(1))require(f);process.stdout.write(JSON.stringify(A.map(v=>[v.id,v.canh.flatMap(k=>k.b.map(b=>b.s))])))"
files = [str(f) for f in sorted((web / "data" / c).glob("video-*.js"))]
bai = json.loads(subprocess.run(["node", "-e", js, *files], capture_output=True, check=True).stdout.decode("utf-8"))
out = web / "audio" / c; out.mkdir(parents=True, exist_ok=True)
info = web / "data" / c / "am-thanh.js"
cu = json.loads(re.search(r"\{.*\}", info.read_text(encoding="utf-8"), re.S)[0]) if info.exists() else {}

def chuan(s):
    for a, b in DOC.items(): s = s.replace(a, b)
    return s

async def main():
    sem, moi, loi, dem = asyncio.Semaphore(8), {}, [], [0]
    async def mot(v, i, s):
        ma = hashlib.md5((GIONG + TOC_DO + chuan(s)).encode()).hexdigest()[:8]
        f = out / f"{v}-{i}.mp3"; old = (cu.get(v) or [])[i:i + 1]
        if not (f.exists() and old and old[0][1] == ma):
            async with sem:
                for lan in range(4):
                    try:
                        await edge_tts.Communicate(chuan(s), GIONG, rate=TOC_DO).save(str(f)); dem[0] += 1; break
                    except Exception as e:
                        if lan == 3: loi.append((v, i, repr(e))); return
                        await asyncio.sleep(2 * (lan + 1))
        moi.setdefault(v, {})[i] = [round(f.stat().st_size / 6000, 1), ma]   # mp3 48 kbps cố định
    await asyncio.gather(*(mot(v, i, s) for v, ss in bai for i, s in enumerate(ss)))
    if loi: print("LỖI:", loi); sys.exit(1)
    data = {v: [moi[v][i] for i in range(len(ss))] for v, ss in bai}
    info.write_text(f'CN.amThanh("{c}", {json.dumps(data)});\n', encoding="utf-8")
    giu = {f"{v}-{i}.mp3" for v, ss in bai for i in range(len(ss))}
    for f in out.glob("*.mp3"):
        if f.name not in giu: f.unlink()
    tong = sum(d for v in data.values() for d, _ in v)
    print(f"{c}: {len(giu)} đoạn, thu mới {dem[0]}, tổng {tong/60:.1f} phút, {sum(f.stat().st_size for f in out.glob('*.mp3'))/1e6:.1f} MB")
asyncio.run(main())
