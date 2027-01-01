"""So bản chép (local/cN.js) với bản OCR không dấu để tìm đoạn chép sót hoặc thừa.

Dùng:  python tools/doi-chieu-ocr.py <số chương> "<thư mục .txt của ocr.ps1>"
OCR tiếng Việt bằng bộ tiếng Anh sai nhiều chữ, nên khớp khoảng 90% là bình thường. Chỉ xem các dòng lệch dài:
  OCR CÓ, CHÉP THIẾU -> mở ảnh trang đó xem có bỏ sót câu không.     CHÉP CÓ, OCR THIẾU -> thường do mép trang cong; liếc lại ảnh.
Không phát hiện được lỗi dấu thanh: phần đó phải đọc lại bằng mắt.
"""
import difflib, html, json, re, sys, unicodedata
from pathlib import Path

web, n, o = Path(__file__).resolve().parent.parent, sys.argv[1], Path(sys.argv[2])
trang = json.loads(re.search(r"\{.*\}", (web / "local" / f"c{n}.js").read_text(encoding="utf-8"), re.S)[0])["pages"]
def chu(s):
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    return "".join(re.findall(r"[a-z0-9]", "".join(c for c in s if not unicodedata.combining(c))))
tong = khop = 0; thap = []
for p, t in trang.items():
    f = o / f"{p}.txt"
    if not f.exists(): print(f"tr. {p}: chưa có bản OCR"); continue
    a, b = chu(html.unescape(re.sub(r"<[^>]+>", " ", t))), chu(f.read_text(encoding="utf-8-sig"))
    m = difflib.SequenceMatcher(None, a, b, autojunk=False); k = sum(x.size for x in m.get_matching_blocks()); tong += len(a); khop += k
    if k < 0.8 * len(a): thap.append(p)
    for g, i1, i2, j1, j2 in m.get_opcodes():
        d = (j2 - j1) - (i2 - i1)
        if g != "equal" and abs(d) >= 18: print(f"tr. {p}: {'OCR CÓ, CHÉP THIẾU' if d > 0 else 'CHÉP CÓ, OCR THIẾU'} {abs(d)} chữ | chép: …{a[max(0, i1-15):i2+10][:80]} | ocr: …{b[max(0, j1-15):j2+10][:80]}")
print(f"Khớp {100 * khop / max(1, tong):.1f}% ký tự." + (f" Khớp dưới 80%, cần mở ảnh: trang {', '.join(thap)}" if thap else ""))
