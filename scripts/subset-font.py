"""화면에 쓰는 글자만 담은 글꼴을 만든다. 원고를 고친 뒤 다시 실행한다.
필요: pip install fonttools brotli

원본의 라이선스(OFL 1.1)는 수정본에 원래 이름을 쓰지 못하게 하므로 이름을 바꾼다.
여기에 없는 글자는 원본 PretendardVariable.woff2로 표시된다."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent
chars = {chr(c) for c in range(32, 127)} | set("·→’‘“”")
for f in (root / "app").rglob("*"):
    if f.suffix in {".ts", ".tsx", ".json"}:
        chars |= set(f.read_text("utf-8"))
font = TTFont(root / "public/fonts/PretendardVariable.woff2")
opts = subset.Options(layout_features=["*"], flavor="woff2")
s = subset.Subsetter(opts)
s.populate(text="".join(chars))
s.subset(font)
for rec in font["name"].names:
    if rec.nameID in (1, 3, 4, 6, 16, 25):
        rec.string = "PortfolioSans" if rec.nameID in (3, 6, 25) else "Portfolio Sans"
out = root / "public/fonts/portfolio-subset.woff2"
font.flavor = "woff2"
font.save(out)
print(out.name, out.stat().st_size, "bytes", len(chars), "chars")
