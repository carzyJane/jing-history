"""Build a dependency-free static GitHub Pages site into dist/."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
if DIST.exists():
    shutil.rmtree(DIST)
DIST.mkdir()
for name in ('index.html', 'style.css', 'history.js', 'app.js'):
    shutil.copy2(ROOT / name, DIST / name)
# Pages cannot host the optional Python API. Avoid an unnecessary API request.
html = (DIST / 'index.html').read_text(encoding='utf-8')
html = html.replace('<script src="history.js"></script>', '<script>window.JING_STATIC_HOST=true;</script><script src="history.js"></script>')
(DIST / 'index.html').write_text(html, encoding='utf-8')
if (ROOT / 'assets').exists():
    shutil.copytree(ROOT / 'assets', DIST / 'assets')
(DIST / '.nojekyll').touch()
print('Built dist/index.html (static site)')
