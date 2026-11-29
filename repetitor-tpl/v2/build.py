#!/usr/bin/env python3
"""Страница репетитора по новой схеме (человек, цифры, истории, страхи, пробное, пакеты, отзывы, запись).

python3 repetitor-tpl/v2/build.py repetitor-tpl/v2/samples/<slug>.json [...]

JSON: slug, subject (english), name, person, sample, photo (имя файла в v2/img или путь), tg, wa, vk, map,
необязательно поля, которые заменяют тексты из content.py: h1, lead, trust, stats, about, stories, packs.
Результат: <repo>/<slug>/index.html и photo.*"""
import json, os, re, shutil, sys
from jinja2 import Environment, FileSystemLoader

HERE = os.path.dirname(os.path.abspath(__file__))
TPL = os.path.dirname(HERE)
REPO = os.path.dirname(TPL)
sys.path.insert(0, HERE)
sys.path.insert(0, TPL)
from content import EN
from themes import font_css

CONTENT = {'english': EN}
env = Environment(loader=FileSystemLoader(HERE), autoescape=True)


def nb(s):
    # короткие слова не висят в конце строки
    return re.sub(r'(?<=[\s(])([А-Яа-яЁёA-Za-z0-9]{1,2}) (?=\S)', '\\1\u00a0', s)


def plural(n, one, few, many):
    m10, m100 = n % 10, n % 100
    w = one if m10 == 1 and m100 != 11 else few if 2 <= m10 <= 4 and not 12 <= m100 <= 14 else many
    return f'{n}\u00a0{w}'


def deep_nb(x):
    if isinstance(x, str): return nb(x)
    if isinstance(x, list): return [deep_nb(i) for i in x]
    if isinstance(x, tuple): return tuple(deep_nb(i) for i in x)
    if isinstance(x, dict): return {k: (v if k in ('color', 'color_dark', 'mode', 'photo') else deep_nb(v)) for k, v in x.items()}
    return x


def build(cfg):
    c = dict(CONTENT[cfg.get('subject', 'english')])
    for k in ('h1', 'lead', 'trust', 'stats', 'about', 'stories', 'packs', 'fears'):
        if cfg.get(k): c[k] = cfg[k]
    c['role_cap'] = c['role'][0].upper() + c['role'][1:]
    for p in c['packs']:
        p['n_s'] = plural(p['n'], 'занятие', 'занятия', 'занятий')
        p['price_s'] = f"{p['price']:,}".replace(',', '\u00a0')
    c = deep_nb(c)
    name = (cfg.get('person') or cfg['name']).strip()
    t = {'name': name, 'initial': name[0].upper(), 'sample': bool(cfg.get('sample'))}
    for k in ('tg', 'wa', 'vk'):
        t[k] = (cfg.get(k) or '').replace('https://', '').replace('http://', '')
    m = cfg.get('map') or ''
    t['map'] = ('https://' + m) if m and not m.startswith('http') else m
    t['rev_line'] = cfg.get('rev_line') or ''
    out = os.path.join(REPO, cfg['slug'])
    os.makedirs(out, exist_ok=True)
    src = cfg.get('photo') or c['photo']
    src = src if os.path.isabs(src) else os.path.join(HERE, 'img', src)
    ext = os.path.splitext(src)[1].lower()
    shutil.copy(src, os.path.join(out, 'photo' + ext))
    t['photo'] = 'photo' + ext
    css = open(os.path.join(HERE, 'site.css')).read()
    site = {'call': name, 'sample': t['sample'], 'tg': t['tg'], 'wa': t['wa'], 'vk': t['vk'], 'signup': c['signup']}
    title = f"{name}, {c['role']}"
    html = env.get_template('page.j2').render(c=c, t=t, title=title, description=nb(c['lead']), css=css,
                                              fonts=font_css(['Onest']), site_json=json.dumps(site, ensure_ascii=False))
    open(os.path.join(out, 'index.html'), 'w').write(html)
    return out


if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(build(json.load(open(p))))
