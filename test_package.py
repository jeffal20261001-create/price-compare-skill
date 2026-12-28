"""Run after build.py. Test both distributions without network or installation."""
from pathlib import Path
import subprocess
import tempfile
import zipfile
import sys

root = Path(__file__).resolve().parent
with zipfile.ZipFile(root / 'price-compare.zip') as z:
    assert sorted(z.namelist()) == ['SETUP.md', 'SKILL.md', 'scripts/setup-mac.command', 'scripts/setup-windows.ps1']
    for name in z.namelist():
        assert z.read(name) == (root / 'price-compare' / name).read_bytes()
    assert z.read('SETUP.md') == (root / 'SETUP.md').read_bytes()
    with tempfile.TemporaryDirectory() as work:
        z.extractall(work)
        if sys.platform == 'darwin':
            script = ['bash', 'scripts/setup-mac.command']
            subprocess.run(['bash', '-n', script[1]], cwd=work, check=True)
            assert subprocess.run(script + ['--invalid'], cwd=work, capture_output=True).returncode == 1
        if sys.platform == 'win32':
            cmd = ['powershell.exe', '-NoProfile', '-File', 'scripts/setup-windows.ps1', '-Mode', 'Check']
            assert subprocess.run(cmd, cwd=work).returncode in (0, 3)
with zipfile.ZipFile(root / 'price-compare-lite.zip') as z:
    assert z.namelist() == ['SKILL.md']
    lite = z.read('SKILL.md').decode()
    assert 'scripts/' not in lite and 'SETUP.md' not in lite
    assert (root / 'doubao.txt').read_text(encoding='utf-8').endswith(lite.split('---\n', 2)[2].strip() + '\n')
print('OK: desktop, lite and chat distributions')
