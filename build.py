"""Build local, dependency-free distribution files from one skill."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent
src = root / "price-compare" / "SKILL.md"
body = src.read_text(encoding="utf-8").split("---\n", 2)[2].strip()
prompt = "请在这次对话中按下面的规则帮我比价。如果还没给商品名，只问我要查什么商品。\n\n" + body + "\n"
(root / "doubao.txt").write_text(prompt, encoding="utf-8")
with ZipFile(root / "price-compare.zip", "w", ZIP_DEFLATED) as z:
    z.write(src, "SKILL.md")
with ZipFile(root / "price-compare.zip") as z:
    assert z.namelist() == ["SKILL.md"] and z.read("SKILL.md") == src.read_bytes()
