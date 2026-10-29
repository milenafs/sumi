"""Writes the little file the app checks before downloading the catalogue.

Run it whenever assets/data/subjects-catalog.json changes:

    python3 scripts/catalog-version.py

Then commit both files. Installed apps notice within a day.
"""
import hashlib
import json
from datetime import date
from pathlib import Path

root = Path(__file__).resolve().parent.parent
catalog_path = root / 'assets/data/subjects-catalog.json'
raw = catalog_path.read_bytes()
catalog = json.loads(raw)

version = {
    'semester': catalog['semester'],
    'count': len(catalog['subjects']),
    'fingerprint': hashlib.sha256(raw).hexdigest()[:16],
    'generatedAt': date.today().isoformat(),
}
out = root / 'assets/data/catalog-version.json'
out.write_text(json.dumps(version, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(version, ensure_ascii=False))
