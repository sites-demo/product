#!/usr/bin/env python3
"""Сайт-витрина репетитора: шапка, представление, цифры, обо мне, цитата, с чем помогаю,
как проходят занятия, результаты, отзывы, цены, вопросы, запись.

python3 repetitor-tpl/v4/build.py repetitor-tpl/v4/samples/<slug>.json [...]

JSON: slug, subject (math), sample, tg, wa, phone, map, year и любые поля из content.py для замены.
Фото берутся из v4/img (или из папки img_dir в JSON). Результат: <repo>/<slug>/index.html и img/."""
import json, os, re, shutil, sys
from urllib.parse import quote
from jinja2 import Environment, FileSystemLoader

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from content import MATH

CONTENT = {'math': MATH}
IMAGES = ['hero.webp', 'about.webp', 'board.webp', 'lesson.webp', 'face.webp', 'face-s.webp', 'og.jpg']
env = Environment(loader=FileSystemLoader(HERE), autoescape=True)


def nb(s):
    # короткие слова не остаются в конце строки
    return re.sub(r'(?<=[\s(«])([А-Яа-яЁёA-Za-z0-9]{1,2}) (?=\S)', '\\1\u00a0', s)


def deep_nb(x):
    if isinstance(x, str): return nb(x)
    if isinstance(x, (list, tuple)): return type(x)(deep_nb(i) for i in x)
    if isinstance(x, dict): return {k: deep_nb(v) for k, v in x.items()}
    return x


def attr(href, label, sample, text=False):
    # в образце кнопки ничего не открывают, а показывают подсказку
    if sample:
        return f'href="#zapis" data-msg="{label}"' + (' data-text="1"' if text else '')
    return f'href="{href}" target="_blank" rel="noopener"'


def build(cfg):
    c = dict(CONTENT[cfg.get('subject', 'math')])
    for k in c:
        if k in cfg: c[k] = cfg[k]
    c = deep_nb(c)
    sample = bool(cfg.get('sample'))
    tg = (cfg.get('tg') or '').replace('https://', '').replace('http://', '')
    wa = (cfg.get('wa') or '').replace('https://', '').replace('http://', '')
    mp = cfg.get('map') or ''
    if mp and not mp.startswith('http'): mp = 'https://' + mp
    t = {
        'sample': sample,
        'initial': c['h1'][0],
        'tg_attr': attr('https://' + tg, 'чат с вами в Telegram', sample) if (sample or tg) else 'href="#zapis"',
        'wa_attr': attr('https://' + wa + '?text=' + quote(c['signup'].replace('\u00a0', ' ')), 'чат с вами в WhatsApp', sample, text=True) if (sample or wa) else 'href="#zapis"',
        'map_attr': ('href="#reviews" data-msg="ваши отзывы на Яндекс Картах"' if sample else
                     (f'href="{mp}" target="_blank" rel="noopener"' if mp else 'href="#reviews"')),
        'phone': cfg.get('phone') or '',
        'phone_href': re.sub(r'[^\d+]', '', cfg.get('phone') or ''),
        'year': cfg.get('year') or '2026',
        'base': cfg.get('base') or f"https://www.studio-sait.ru/{cfg['slug']}/",
    }
    out = os.path.join(REPO, cfg['slug'])
    os.makedirs(os.path.join(out, 'img'), exist_ok=True)
    src = cfg.get('img_dir') or os.path.join(HERE, 'img')
    for f in IMAGES:
        shutil.copy(os.path.join(src, f), os.path.join(out, 'img', f))
    css = open(os.path.join(HERE, 'site.css')).read()
    title = f"{c['h1']}, {c['role']}"
    html = env.get_template('page.j2').render(c=c, t=t, title=title, description=nb(c['lead']), css=css,
                                              signup_json=json.dumps(c['signup'], ensure_ascii=False))
    open(os.path.join(out, 'index.html'), 'w').write(html)
    return out


if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(build(json.load(open(p))))
