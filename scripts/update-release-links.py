"""Moves everything that names the latest release on to a new one.

Run by .github/workflows/android-apk.yml after it publishes a tag:

    python3 scripts/update-release-links.py 1.1.0 108737000 "O que mudou."

The second argument is the APK's size in bytes, shown on the landing page. The
third is what installed apps show with the update notice; without it the notes
in release.json stay as they are.
"""

import json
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


def edit_json(path, change):
    file = ROOT / path
    data = json.loads(file.read_text(encoding='utf-8'))
    change(data)
    file.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def parts(version):
    return [int(part) for part in version.split('.')]


def main(version, size, notes=''):
    # Two tags can be building at once, and the older one may finish last.
    page = (ROOT / 'site/index.html').read_text(encoding='utf-8')
    published = re.search(r'<dt>Versão</dt><dd>([\d.]+)</dd>', page)
    if published and parts(version) < parts(published[1]):
        print(f'{published[1]} is already published, {version} changes nothing')
        return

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

    edit_json('app.json', lambda data: data['expo'].update(version=version))
    edit_json('package.json', lambda data: data.update(version=version))

    def lock(data):
        data['version'] = data['packages']['']['version'] = version

    edit_json('package-lock.json', lock)

    # Installed apps read this one: from here on they announce the new version.
    def announce(data):
        data['version'] = version
        if notes:
            data['notes'] = notes

    edit_json('release.json', announce)


if __name__ == '__main__':
    main(sys.argv[1], int(sys.argv[2]), *sys.argv[3:4])
