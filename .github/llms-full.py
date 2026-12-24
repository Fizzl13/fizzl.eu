#!/usr/bin/env python3
# llms-full.txt: llms.txt followed by the full text of every research article and guide, as Markdown, so an AI tool
# gets all of fizzl.eu's content from one URL. Run by deploy.yml into the staged site; every page under research/
# and guides/ is picked up by itself.
#
#   python3 .github/llms-full.py > _site/llms-full.txt
import glob
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BLOCK = {'p', 'div', 'h1', 'h2', 'h3', 'ul', 'ol', 'table', 'pre', 'section', 'figcaption'}


class Markdown(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.href, self.stack = [], [], []
        self.rows = self.row = self.cell = None
        self.pre = False

    def emit(self, text):
        (self.cell if self.cell is not None else self.out).append(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        item = tag == 'li' or (tag == 'div' and 'kpi' in (a.get('class') or '').split())
        if tag not in ('br',):
            self.stack.append('item' if item else tag)
        if item:
            self.emit('\n- ')
        elif tag in ('h1', 'h2', 'h3'):
            self.emit('\n\n' + '#' * int(tag[1]) + ' ')
        elif tag == 'pre':
            self.pre = True
            self.emit('\n\n```\n')
        elif tag == 'code' and not self.pre:
            self.emit('`')
        elif tag in ('b', 'strong'):
            self.emit('**')
        elif tag == 'em':
            self.emit('*')
        elif tag == 'br':
            self.emit('\n')
        elif tag == 'span':
            self.emit(' ')
        elif tag == 'a':
            self.href.append(a.get('href') or '')
            self.emit('[')
        elif tag == 'table':
            self.rows = []
        elif tag == 'tr':
            self.row = []
        elif tag in ('td', 'th'):
            self.cell = []
        elif tag in BLOCK:
            self.emit('\n\n')

    def handle_endtag(self, tag):
        kind = self.stack.pop() if self.stack else tag
        if kind == 'item':
            return
        if tag == 'pre':
            self.pre = False
            self.emit('\n```\n\n')
        elif tag == 'code' and not self.pre:
            self.emit('`')
        elif tag in ('b', 'strong'):
            self.emit('**')
        elif tag == 'em':
            self.emit('*')
        elif tag == 'a':
            href = self.href.pop() if self.href else ''
            self.emit(f']({href})' if href else ']')
        elif tag in ('td', 'th'):
            if self.row is not None:
                self.row.append(re.sub(r'\s+', ' ', ''.join(self.cell or [])).strip().replace('|', '\\|'))
            self.cell = None
        elif tag == 'tr':
            if self.rows is not None and self.row:
                self.rows.append(self.row)
            self.row = None
        elif tag == 'table':
            rows, self.rows = self.rows or [], None
            if rows:
                lines = ['| ' + ' | '.join(rows[0]) + ' |', '|' + '---|' * len(rows[0])] + ['| ' + ' | '.join(r) + ' |' for r in rows[1:]]
                self.emit('\n\n' + '\n'.join(lines) + '\n\n')
        elif tag in BLOCK:
            self.emit('\n')

    def handle_data(self, data):
        self.emit(data if self.pre else re.sub(r'\s+', ' ', data))

    def text(self):
        # Tidy the whitespace outside the code blocks (the odd parts of a split on the fences are code).
        parts = ''.join(self.out).split('```')
        for i in range(0, len(parts), 2):
            md = re.sub(r' {2,}', ' ', parts[i])
            md = re.sub(r' *\n *', '\n', md)
            md = re.sub(r'\[ ', '[', md)
            md = re.sub(r'\*\* ', '** ', md)
            md = re.sub(r' : ', ': ', md)
            parts[i] = re.sub(r'\n{3,}', '\n\n', md)
        return '```'.join(parts).strip()


def page(path):
    html = open(path, encoding='utf-8').read()
    main = re.search(r'<main[^>]*>(.*?)</main>', html, re.S)
    if not main:
        return None
    url = 'https://fizzl.eu/' + os.path.relpath(os.path.dirname(path), ROOT).replace(os.sep, '/') + '/'
    md = Markdown()
    md.feed(re.sub(r'<(script|style)\b.*?</\1>', '', main.group(1), flags=re.S))
    return url, md.text()


def main():
    parts = [open(os.path.join(ROOT, 'llms.txt'), encoding='utf-8').read().strip()]
    pages = sorted(glob.glob(os.path.join(ROOT, 'research', '*', 'index.html'))) + sorted(glob.glob(os.path.join(ROOT, 'guides', '*', 'index.html')))
    for path in pages:
        got = page(path)
        if got:
            url, text = got
            parts.append(f'---\n\nSource: {url}\n\n{text}')
    sys.stdout.write('\n\n'.join(parts) + '\n')


if __name__ == '__main__':
    main()
