"""Dependency-free checks: python tests/check.py."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import xml.etree.ElementTree as ET
ROOT = Path(__file__).resolve().parent.parent
class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []
        self.headings = 0
        self.cards = 0
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, 'Duplicate ID: '+attrs['id']
            self.ids.add(attrs['id'])
        if tag == 'h1':
            self.headings += 1
        if 'catalog-item' in attrs.get('class','').split():
            self.cards += 1
        for key in ['src','href','data-bs-target']:
            if key in attrs:
                self.links.append(attrs[key])
        if tag == 'img':
            assert 'alt' in attrs, 'Missing image alt'
documents = {}
for file in ROOT.glob('*.html'):
    text = file.read_text(encoding='utf-8')
    doc = Document()
    doc.feed(text)
    assert doc.headings == 1, file.name
    for token in ['bootstrap@5.3.3','skip-link','images/logo.svg','Все права защищены.','support@tihostore.ru']:
        assert token in text, (file.name, token)
    documents[file.name] = doc
for name, doc in documents.items():
    for link in doc.links:
        target = urlsplit(link)
        if target.scheme or target.netloc:
            continue
        filename = unquote(target.path)
        if filename:
            assert (ROOT/filename).is_file(), (name, filename)
        if target.fragment:
            other = documents.get(filename or name)
            if other:
                assert target.fragment in other.ids, (name, link)
assert documents['catalog.html'].cards == 12
for svg in (ROOT/'images').glob('*.svg'):
    ET.parse(svg)
products = json.loads((ROOT/'js/products.js').read_text(encoding='utf-8').split('const shopProducts = ',1)[1].rstrip(';\n'))
assert len(products) == len({p['id'] for p in products}) == 12
assert 'innerHTML' not in (ROOT/'js/main.js').read_text(encoding='utf-8')
print(f'PASS {len(documents)} pages, local links and anchors, unique IDs, image alternatives, SVG XML and 12 products')
