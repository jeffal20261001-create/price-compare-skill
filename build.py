"""Package the desktop skill, instructions-only skill and plain chat version."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent
skill = root / "price-compare"
src = (skill / "SKILL.md").read_text(encoding="utf-8")
prefix, rest = src.split("<!-- desktop-start -->")
lite = prefix + rest.split("<!-- desktop-end -->")[1].lstrip()
prompt = "请按以下规则帮我比价。没有商品名且无需初始化时，只问我要查什么商品。\n\n" + lite.split("---\n", 2)[2].strip() + "\n"
(root / "doubao.txt").write_text(prompt, encoding="utf-8")
with ZipFile(root / "price-compare-lite.zip", "w", ZIP_DEFLATED) as z:
    z.writestr("SKILL.md", lite)
(skill / "SETUP.md").write_bytes((root / "SETUP.md").read_bytes())
with ZipFile(root / "price-compare.zip", "w", ZIP_DEFLATED) as z:
    for name in ("SKILL.md", "scripts/setup-mac.command", "scripts/setup-windows.ps1"):
        z.write(skill / name, name)
    z.write(root / "SETUP.md", "SETUP.md")
