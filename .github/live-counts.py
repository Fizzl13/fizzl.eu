#!/usr/bin/env python3
"""Put the latest Trust Index count into the staged site (_site), so the pages don't go stale.

x402 Doctor's daily scan checks every paid x402 and MPP endpoint it can find; the count moves between about 30,000
and 70,000 a day (one seller can list tens of thousands). The pages below say how many in the present tense; this sets
those numbers from GET https://x402-doctor.fizzl.eu/api/trust/summary at deploy time (every push, and daily after the
scan). Research articles keep the numbers of their day. When the summary can't be read, the files stay as they are.

Usage: python3 .github/live-counts.py _site
"""
import json
import re
import sys
import urllib.request

SUMMARY = 'https://x402-doctor.fizzl.eu/api/trust/summary'
NUM = r'(\d{1,3}(?:,\d{3})+)'
# (files, pattern with the number as group "n", how to round): "about"/"~" round to the thousand, "over"/"K+" round down.
RULES = [
    (['index.html'], r'<strong>(?P<n>\d+)K\+</strong>(?=<small>x402 endpoints checked daily)', 'k'),
    (['llms.txt', 'llms-full.txt'], r'Checks over (?P<n>' + NUM[1:-1] + r') paid endpoints every day', 'floor'),
    (['llms.txt', 'llms-full.txt'], r'in the latest scan, about (?P<n>' + NUM[1:-1] + r'),', 'round'),
    (['agents/index.html'], r'checks about <b class="sum">(?P<n>' + NUM[1:-1] + r')</b> paid APIs', 'round'),
    (['sanctions/index.html'], r'the ~(?P<n>' + NUM[1:-1] + r') x402 and MPP endpoints', 'round'),
    (['guides/x402-endpoint-checkers/index.html'], r'daily scan of about (?P<n>' + NUM[1:-1] + r') paid endpoints', 'round'),
    (['research/index.html'], r'about <span class="sum">(?P<n>' + NUM[1:-1] + r')</span> paid x402 endpoints', 'round'),
]


def latest_count():
    req = urllib.request.Request(SUMMARY, headers={'user-agent': 'fizzl.eu deploy'})
    with urllib.request.urlopen(req, timeout=30) as res:
        latest = json.load(res)['latest']
    return sum(int(latest[k]) for k in ('go', 'caution', 'no_go', 'unreachable'))


def formatted(count, how):
    if how == 'k':
        return str(count // 1000)
    value = count // 1000 * 1000 if how == 'floor' else round(count / 1000) * 1000
    return f'{value:,}'


def apply(site, count):
    for files, pattern, how in RULES:
        new = formatted(count, how)
        for name in files:
            path = f'{site}/{name}'
            try:
                text = open(path, encoding='utf-8').read()
            except FileNotFoundError:
                print(f'live-counts: {name} not found, skipped')
                continue
            rx = re.compile(pattern)
            hits = len(rx.findall(text))
            if not hits:
                print(f'live-counts: no match in {name} for {pattern!r}: the wording changed, update RULES')
                continue
            text = rx.sub(lambda m: m.group(0).replace(m.group('n'), new, 1), text)
            open(path, 'w', encoding='utf-8').write(text)
            print(f'live-counts: {name}: {hits}x -> {new}')


def main():
    site = sys.argv[1] if len(sys.argv) > 1 else '_site'
    try:
        count = latest_count()
    except Exception as err:  # never break a deploy over this
        print(f'live-counts: summary not read ({err}); counts left as they are')
        return
    if not 10_000 <= count <= 500_000:
        print(f'live-counts: implausible count {count}; counts left as they are')
        return
    print(f'live-counts: latest scan {count:,} endpoints')
    apply(site, count)


if __name__ == '__main__':
    main()
