"""Points the README and the landing page at a new release.

Run by .github/workflows/android-apk.yml after it publishes a tag:

    python3 scripts/update-release-links.py 1.1.0 108737000

The second argument is the APK's size in bytes, shown on the landing page.
"""

import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MONTHS = (
    'janeiro fevereiro março abril maio junho '
    'julho agosto setembro outubro novembro dezembro'
).split()


def replace(path, pattern, new):
    """Replaces every match, and fails loudly if the file no longer has one."""
    file = ROOT / path
    text, found = re.subn(pattern, lambda match: new, file.read_text(encoding='utf-8'))
    if not found:
        sys.exit(f'{path}: nothing matches {pattern!r}')
    file.write_text(text, encoding='utf-8')


def main(version, size):
    link = f'releases/download/v{version}/sumi-{version}.apk'
    today = datetime.now(timezone(timedelta(hours=-3)))  # Brasília
    date = f'{today.day} de {MONTHS[today.month - 1]} de {today.year}'
    megabytes = f'{size / 1_000_000:.1f}'.replace('.', ',')

    for path in ('README.md', 'site/index.html'):
        replace(path, r'releases/download/v[\d.]+/sumi-[\d.]+\.apk', link)

    for label, value in (('Versão', version), ('Atualizado', date), ('Tamanho', f'{megabytes} MB')):
        replace(
            'site/index.html',
            rf'<dt>{label}</dt><dd>[^<]*</dd>',
            f'<dt>{label}</dt><dd>{value}</dd>',
        )


if __name__ == '__main__':
    main(sys.argv[1], int(sys.argv[2]))
