"""Allowlisted tools. No generated SQL, shell, or arbitrary Python execution."""
import csv
import io
import re
import sqlite3

SAMPLE_CSV = 'period,reason,count\nprevious,Delivery delays,18\ncurrent,Delivery delays,42\nprevious,Product quality,12\ncurrent,Product quality,17\nprevious,Wrong item,8\ncurrent,Wrong item,9\nprevious,Changed mind,7\ncurrent,Changed mind,8\nprevious,Billing issues,5\ncurrent,Billing issues,6\nprevious,Other,4\ncurrent,Other,6'

def aggregate_refunds(documents):
    source = next((d for d in documents if d['kind'] == 'CSV' and d['content'].startswith('period,reason,count')), None)
    content = source['content'] if source else SAMPLE_CSV
    records = []
    for row in csv.DictReader(io.StringIO(content)):
        if len(records) >= 10000:
            raise ValueError('CSV exceeds 10,000 rows')
        if row.get('period') not in ('previous', 'current'):
            raise ValueError('CSV period must be previous or current')
        count = float(row['count'])
        if not (0 <= count <= 1_000_000_000) or not count.is_integer():
            raise ValueError('Refund count must be a nonnegative integer')
        if not row.get('reason', '').strip():
            raise ValueError('Every row needs a reason')
        records.append((row['period'], row['reason'], int(count)))
    if not records:
        raise ValueError('CSV must contain data')
    # Isolated in-memory database; user data is bound, never interpolated.
    with sqlite3.connect(':memory:') as db:
        db.execute('CREATE TABLE refunds(period TEXT, reason TEXT, count INTEGER)')
        db.executemany('INSERT INTO refunds VALUES(?,?,?)', records)
        db.execute('PRAGMA query_only=ON')
        rows = db.execute("SELECT reason, SUM(CASE WHEN period='previous' THEN count ELSE 0 END), SUM(CASE WHEN period='current' THEN count ELSE 0 END) FROM refunds GROUP BY reason").fetchall()
    reasons = sorted([dict(reason=r[0], previous=r[1], current=r[2]) for r in rows], key=lambda r:r['current']-r['previous'], reverse=True)
    previous, current = (sum(r[k] for r in reasons) for k in ('previous', 'current'))
    return dict(previous=previous, current=current, change=int((current-previous)/previous*100+0.5) if previous else None, reasons=reasons, source=source['id'] if source else 'DOC-001', sample=not source or source['id']=='DOC-001')

def retrieve_documents(prompt, documents):
    terms = set(re.findall(r'\w{3,}', prompt.lower()))
    ranked = sorted(documents, key=lambda d:len(terms & set(re.findall(r'\w{3,}', d['content'].lower()))), reverse=True)
    return [dict(id=d['id'], name=d['name'], excerpt=d['content'][:3500]) for d in ranked[:6]]

REGISTRY = {'refund.aggregate': aggregate_refunds, 'document.search': retrieve_documents}
