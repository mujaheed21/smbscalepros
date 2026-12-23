"""Refresh asset URLs after edits so browsers fetch the matching release."""
import hashlib
from pathlib import Path
import re

root = Path(__file__).resolve().parent.parent
page = root / 'index.html'
html = page.read_text()
for name in ('styles.css', 'script.js', 'logo-mark.svg', 'logo.svg', 'logo-reverse.svg'):
    digest = hashlib.sha256((root / name).read_bytes()).hexdigest()[:12]
    html = re.sub(
        r'((?:href|src)=")' + re.escape(name) + r'(?:\?v=[^"\s]*)?"',
        lambda match: match[1] + name + '?v=' + digest + '"',
        html,
    )
page.write_text(html)
