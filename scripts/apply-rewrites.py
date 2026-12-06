"""Applies question rewrites to data/bank/*.json.

Usage: python scripts/apply-rewrites.py PATCH.py [PATCH.py ...]

Each patch file defines a dict P keyed by question id. Short keys, all optional:
  q / qp      question (English / Portuguese)
  o / op      options, every letter
  w / wp      explanation_wrong, only the letters whose explanation changes
  c / cp      explanation_correct
  scenario, difficulty, case
The right letters never change, so answers already given keep their meaning.
"""
import json
import pathlib
import runpy
import sys

BANK = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'bank'

files = {p: json.loads(p.read_text(encoding='utf8')) for p in sorted(BANK.glob('domain*.json'))}
by_id = {q['id']: q for questions in files.values() for q in questions}

changed = 0
for patch in sys.argv[1:]:
    for qid, e in runpy.run_path(patch)['P'].items():
        q = by_id[qid]
        if 'o' in e:
            assert sorted(e['o']) == sorted(q['options']) and sorted(e['op']) == sorted(q['options']), qid + ': option letters'
            q['options'], q['pt']['options'] = e['o'], e['op']
        if 'q' in e:
            q['question'], q['pt']['question'] = e['q'], e['qp']
        for key, field in (('w', 'explanation_wrong'), ('c', 'explanation_correct')):
            if key in e:
                if key == 'w':
                    assert set(e['w']) <= set(q['explanation_wrong']) and set(e['wp']) == set(e['w']), qid + ': wrong letters'
                    q[field].update(e['w']); q['pt'][field].update(e['wp'])
                else:
                    q[field], q['pt'][field] = e['c'], e['cp']
        for field in ('scenario', 'difficulty', 'case'):
            if field in e:
                q[field] = e[field]
        changed += 1

for path, questions in files.items():
    path.write_text(json.dumps(questions, ensure_ascii=False, indent=2) + '\n', encoding='utf8', newline='\n')
print(f'{changed} questions updated')
