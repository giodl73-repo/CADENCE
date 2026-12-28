from pathlib import Path
import re
import shutil
import subprocess

import markdown
from site_catalog import write_catalog

root = Path(__file__).resolve().parents[1]
subprocess.run(
    ["cargo", "build", "--locked", "--release", "--target", "wasm32-unknown-unknown",
     "--target-dir", str(root / "target")],
    cwd=root,
    check=True,
)
out = root / "dist"
shutil.copytree(root / "web", out, dirs_exist_ok=True)
(out / "guides").mkdir(exist_ok=True)
shutil.copy2(root / "target/wasm32-unknown-unknown/release/cadence.wasm", out)
shutil.copy2(root / "src/lib.rs", out / "model.rs")
(out / ".nojekyll").touch()
write_catalog(out)

for guide in sorted((root / "guides").glob("*.md")):
    source = guide.read_text(encoding="utf-8")
    html = markdown.markdown(source, extensions=["tables", "toc"])
    html = re.sub(r'href="([a-z-]+)\.md(?=[#"])', r'href="\1.html', html)
    (out / "guides" / guide.with_suffix(".html").name).write_text(
        '<!doctype html><html lang="en"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<title>CADENCE field guides</title><link rel="stylesheet" href="../style.css">'
        '<header><strong>CADENCE</strong><nav><a href="../">Explorer</a>'
        '<a href="../compare.html#historical-title">Climate comparison</a>'
        '<a href="./">Field guides</a></nav></header>'
        f'<main>{html}</main></html>',
        encoding="utf-8",
    )
