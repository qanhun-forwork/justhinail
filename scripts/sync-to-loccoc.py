#!/usr/bin/env python3
"""Chép bản demo Just.hi nail sang thư mục demo/ của repo loccoc (loccoc.com.vn/demo/).

Cách dùng:  python3 scripts/sync-to-loccoc.py /đường/dẫn/tới/loccoc
Sau đó vào repo loccoc: git add demo && git commit && git push (Vercel tự deploy nhánh master).

Script tự thêm <meta name="robots" content="noindex, nofollow"> vào mọi trang và đoạn
script thêm dấu "/" khi mở /demo (thiếu "/" thì đường dẫn tương đối assets/... trỏ nhầm về gốc).
"""
import shutil, sys, pathlib, re

SRC = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) != 2:
    sys.exit(__doc__)
DEST = pathlib.Path(sys.argv[1]).resolve() / "demo"
if not (DEST.parent / ".git").exists():
    sys.exit(f"{DEST.parent} không phải repo git loccoc")

ROBOTS = '<meta name="robots" content="noindex, nofollow">'
SLASH = '<script>if(!/\\/$|\\.html$/.test(location.pathname))location.replace(location.pathname+"/"+location.search+location.hash)</script>'

if DEST.exists():
    shutil.rmtree(DEST / "assets", ignore_errors=True)
    shutil.rmtree(DEST / "admin", ignore_errors=True)
    for f in DEST.glob("*.html"):
        f.unlink()
DEST.mkdir(exist_ok=True)
shutil.copytree(SRC / "assets", DEST / "assets")
shutil.copytree(SRC / "admin", DEST / "admin")
for f in SRC.glob("*.html"):
    shutil.copy2(f, DEST / f.name)

for f in list(DEST.glob("*.html")) + [DEST / "admin" / "index.html"]:
    s = f.read_text(encoding="utf-8")
    if 'name="robots"' not in s:
        s = s.replace("<head>", "<head>\n" + ROBOTS, 1)
    if f.name == "index.html" and f.parent == DEST and "location.pathname+" not in s:
        s = s.replace("<head>", "<head>\n" + SLASH, 1)
    f.write_text(s, encoding="utf-8")

n = sum(1 for _ in DEST.rglob("*") if _.is_file())
print(f"Đã chép {n} file vào {DEST}")
