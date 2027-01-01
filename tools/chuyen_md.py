"""Chuyển file giáo trình .md (chép từ ảnh) thành .tex và dữ liệu từng trang cho bản web chạy trên máy.

Dùng:  python tools/chuyen_md.py <số chương> "<thư mục chương>"
Ví dụ: python tools/chuyen_md.py 1 "../Chương I"

Thư mục chương cần có Chuong<N>.md và ảnh trang <số trang>.png/.jpg.
Quy ước trong .md:  [[tr.12]] = chỗ bắt đầu trang 12 của giáo trình;  [^12-1] = chú thích 1 ở trang 12.
Sinh ra:  <thư mục chương>/Chuong<N>.tex ;  local/cN.js ;  local/img/cN/<trang>.jpg   (local/ KHÔNG đưa lên GitHub)
"""
import html, json, re, sys
from pathlib import Path
from PIL import Image

n, src = int(sys.argv[1]), Path(sys.argv[2]).resolve()
web = Path(__file__).resolve().parent.parent
md = (src / f"Chuong{n}.md").read_text(encoding="utf-8")
notes = dict(re.findall(r"^\[\^([\d-]+)\]: (.+)$", md, re.M))
body = re.sub(r"^\[\^[\d-]+\]: .+$", "", md, flags=re.M)
blocks = [b.strip() for b in re.split(r"\n\s*\n", body) if b.strip()]
pages = [int(x) for x in re.findall(r"\[\[tr\.(\d+)\]\]", body)]
assert pages == list(range(pages[0], pages[-1] + 1)), f"Số trang không liên tục: {pages}"
used = re.findall(r"\[\^([\d-]+)\]", body)
assert sorted(used) == sorted(notes), f"Chú thích lệch: {set(used) ^ set(notes)}"

# ---------- LaTeX ----------
def tex_inline(s):
    for a, b in (("\\", r"\textbackslash "), ("&", r"\&"), ("%", r"\%"), ("#", r"\#"), ("_", r"\_"), ("$", r"\$")):
        s = s.replace(a, b)
    s = re.sub(r"(https?://[^\s]+?)(\.?)(?=\s|$)", r"\\url{\1}\2", s)
    s = re.sub(r"\*\*(.+?)\*\*", r"\\textbf{\1}", s)
    s = re.sub(r"\*(.+?)\*", r"\\textit{\1}", s)
    s = re.sub(r"\[\[tr\.(\d+)\]\]\s*", r"\\trang{\1}", s)
    return re.sub(r"\[\^([\d-]+)\]", lambda m: r"\footnote{" + tex_inline(notes[m[1]]) + "}", s)

out = []
for b in blocks:
    m = re.match(r"(#+) (.+)", b)
    if m:
        k, t = len(m[1]), tex_inline(m[2])
        out.append({1: r"\tenchuong{%s}", 2: r"\mucA{%s}", 3: r"\mucB{%s}", 4: r"\mucC{%s}", 5: r"\mucD{%s}"}[k] % t)
    else:
        out.append(tex_inline(b))
head = r"""% Giáo trình CNXHKH, Chương @N@ -- chép từ ảnh chụp. Sinh tự động từ Chuong@N@.md bằng web/tools/chuyen_md.py
% Biên dịch: xelatex -interaction=nonstopmode Chuong@N@.tex   (chạy 2 lần)
\documentclass[12pt,a4paper]{article}
\usepackage{fontspec}
\setmainfont{Times New Roman}
\usepackage[a4paper,top=2.2cm,bottom=2.2cm,left=2.2cm,right=3cm,marginparwidth=1.7cm,marginparsep=0.35cm]{geometry}
\usepackage{xcolor}
\usepackage[unicode,colorlinks=true,linkcolor=blue!50!black,urlcolor=blue!50!black]{hyperref}
\hypersetup{pdftitle={Chủ nghĩa xã hội khoa học - Chương @N@}}
\setlength{\parindent}{1cm}\setlength{\parskip}{4pt}
\linespread{1.12}\emergencystretch=3em
\renewcommand{\contentsname}{Mục lục}
% \trang{12}: chỗ bắt đầu trang 12 của giáo trình in (ghi ở lề, có bookmark và liên kết)
\newcommand{\trang}[1]{\leavevmode\phantomsection\hypertarget{tr#1}{}\pdfbookmark[4]{Trang #1}{bm#1}%
  {\color{red!70!black}\textbar}\marginpar{\raggedright\small\bfseries\color{red!70!black}tr.\,#1}\ignorespaces}
\newcommand{\tenchuong}[1]{\begin{center}\Large\bfseries #1\end{center}}
\newcommand{\mucA}[1]{\par\bigskip\phantomsection\addcontentsline{toc}{section}{#1}\begin{center}\large\bfseries #1\end{center}\nopagebreak}
\newcommand{\mucB}[1]{\par\medskip\phantomsection\addcontentsline{toc}{subsection}{#1}\textbf{#1}\par\nopagebreak}
\newcommand{\mucC}[1]{\par\smallskip\phantomsection\addcontentsline{toc}{subsubsection}{#1}\textbf{\textit{#1}}\par\nopagebreak}
\newcommand{\mucD}[1]{\par\textit{#1}\par\nopagebreak}
\begin{document}
""".replace("@N@", str(n))
jump = " \\ ".join(r"\hyperlink{tr%d}{%d}" % (p, p) for p in pages)
tex = (head + out[0] + "\n\n" + r"\noindent\textbf{Mở nhanh theo số trang giáo trình:} " + jump
       + "\n\n{\\small\\tableofcontents}\n\\newpage\n\n" + "\n\n".join(out[1:]) + "\n\n\\end{document}\n")
(src / f"Chuong{n}.tex").write_text(tex, encoding="utf-8")

# ---------- Dữ liệu từng trang cho bản web trên máy ----------
def web_inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"\*(.+?)\*", r"<i>\1</i>", s)
    return re.sub(r"\[\^\d+-(\d+)\]", r"<sup>\1</sup>", s)

by, cur = {p: [] for p in pages}, pages[0]
for b in blocks[1:]:
    m = re.match(r"(#+) (.+)", b)
    if m:
        by[cur].append(f"<h4>{web_inline(m[2])}</h4>"); continue
    parts = re.split(r"\[\[tr\.(\d+)\]\]", b)
    for i in range(0, len(parts), 2):
        if i: cur = int(parts[i - 1])
        t = parts[i].strip()
        if t and t != "-": by[cur].append(f"<p>{web_inline(t)}</p>")
for k, v in notes.items():
    p, i = k.split("-")
    by[int(p)].append(f'<p class="fn"><sup>{i}</sup> {web_inline(v)}</p>')
loc = web / "local"; (loc / "img" / f"c{n}").mkdir(parents=True, exist_ok=True)
imgs = []
for p in pages:
    f = next((src / f"{p}{e}" for e in (".png", ".jpg", ".jpeg") if (src / f"{p}{e}").exists()), None)
    if not f: print("Thiếu ảnh trang", p); continue
    im = Image.open(f).convert("RGB"); im.thumbnail((1000, 1600)); im.save(loc / "img" / f"c{n}" / f"{p}.jpg", quality=78); imgs.append(p)
data = {"pages": {p: "".join(v) for p, v in by.items()}, "img": imgs}
(loc / f"c{n}.js").write_text(f"CN.local('c{n}', {json.dumps(data, ensure_ascii=False)});\n", encoding="utf-8")
print(f"Chương {n}: trang {pages[0]}–{pages[-1]}, {len(blocks)} khối, {len(notes)} chú thích, {len(imgs)} ảnh")
