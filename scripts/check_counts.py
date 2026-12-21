#!/usr/bin/env python3
"""시공사례 건수 표기 검증/갱신.
사용: python3 scripts/check_counts.py        # 검사만 (불일치 시 종료코드 1)
      python3 scripts/check_counts.py --fix  # 정적 숫자를 실제 카드 수로 갱신

카드(portfolio.html 의 <article class="pf" data-cat="...">)를 추가·삭제한 뒤 반드시 실행.
자동(assets/site.js): 페이지 로드 시 전체·탭 숫자를 카드 수로 다시 계산.
정적(이 스크립트가 검사·갱신): portfolio.html 탭 숫자(JS 꺼짐·크롤러용),
  portfolio.html 메타 description/og:description 의 "N건", index.html "시공사례 N건 모두 보기".
"""
import re, sys
from collections import Counter

P, I = 'portfolio.html', 'index.html'
rd = lambda f: open(f, encoding='utf-8').read()
s, i = rd(P), rd(I)
c = Counter(re.findall(r'<article class="pf(?: wide)?" data-cat="(\w+)"', s))
n = sum(c.values())
fix = '--fix' in sys.argv
bad = []

def tab(m):
    k, pressed, label, num = m.groups(); want = n if k == 'all' else c[k]
    if int(num) != want: bad.append(f'탭 {label}: {num} → {want}')
    return f'data-filter="{k}" aria-pressed="{pressed}">{label} {want}<'
s2 = re.sub(r'data-filter="(\w+)" aria-pressed="(\w+)">([^<]*?) (\d+)<', tab, s)
def meta(m):
    if int(m.group(1)) != n: bad.append(f'메타 설명 사진 {m.group(1)}건 → {n}')
    return f'사진 {n}건'
s2 = re.sub(r'사진 (\d+)건', meta, s2)
def more(m):
    if int(m.group(1)) != n: bad.append(f'index.html 시공사례 {m.group(1)}건 → {n}')
    return f'시공사례 {n}건'
i2 = re.sub(r'시공사례 (\d+)건', more, i)
print(f'실제 카드 {n}장', dict(c))
if bad:
    print('불일치:'); [print(' -', b) for b in bad]
    if fix:
        open(P, 'w', encoding='utf-8').write(s2); open(I, 'w', encoding='utf-8').write(i2); print('갱신 완료')
    else:
        sys.exit(1)
else:
    print('정상: 모든 표기가 실제 카드 수와 일치')
