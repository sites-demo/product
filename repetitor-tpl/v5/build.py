#!/usr/bin/env python3
"""Живой сайт репетитора в «игрушечном» стиле: падающие цифры на первом экране, обо мне, доска с решением
по шагам, путь занятий, бирка с ценой и парты, отзывы на холодильнике, вопросы, запись.

python3 repetitor-tpl/v5/build.py repetitor-tpl/v5/samples/<slug>.json [...]

JSON: slug, subject (math), sample, tg, wa, vk, map, year, standalone и любые поля из content.py для замены.
Без standalone шрифты и matter.min.js берутся из ../repetitor-tpl/v5/, со standalone копируются к сайту.
Фото берутся из v5/img (или из папки img_dir в JSON). Результат: <repo>/<slug>/index.html и img/."""
import json, os, re, shutil, sys
from urllib.parse import quote
from jinja2 import Environment, FileSystemLoader

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from content import MATH

CONTENT = {'math': MATH}
IMAGES = ['hero.webp', 'about.webp', 'board.webp', 'board-p.webp', 'lesson.webp', 'face.webp', 'og.jpg']
env = Environment(loader=FileSystemLoader(HERE), autoescape=True)

INK = '#221D3D'
ICONS = [
    # флажок старта
    f'<svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true"><path d="M14 50 V6" stroke="{INK}" stroke-width="3.5" stroke-linecap="round" /><path d="M15 8 C 24 4, 30 12, 42 8 V 28 C 30 32, 24 24, 15 28 Z" fill="#FFFBF3" stroke="{INK}" stroke-width="3" stroke-linejoin="round" /></svg>',
    # росток
    f'<svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true"><path d="M27 50 V22" stroke="{INK}" stroke-width="3.5" stroke-linecap="round" /><path d="M27 30 C 14 32, 8 22, 10 12 C 22 12, 28 20, 27 30 Z M27 24 C 32 14, 40 10, 46 12 C 46 22, 38 28, 27 26 Z" fill="#FFFBF3" stroke="{INK}" stroke-width="3" stroke-linejoin="round" /></svg>',
    # листок с оценкой
    f'<svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true"><rect x="10" y="6" width="34" height="42" rx="4" fill="#FFFBF3" stroke="{INK}" stroke-width="3" /><path d="M17 16 H33 M17 23 H37 M17 30 H28" stroke="{INK}" stroke-width="2.5" stroke-linecap="round" /><circle cx="35" cy="37" r="9" fill="#FF5A36" stroke="{INK}" stroke-width="2.5" /><path d="M32 33.5 H37.5 M32.5 33.5 L32 37.5 C 34 36.3, 38 36.8, 37.6 39.4 C 37.3 41.5, 34 42, 32 40.6" fill="none" stroke="#FFFBF3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>',
    # кубок
    f'<svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true"><path d="M17 13 H10 C 10 21, 13 25, 18 25 M37 13 H44 C 44 21, 41 25, 36 25" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" /><path d="M16 8 H38 V19 C 38 28, 33 33, 27 33 C 21 33, 16 28, 16 19 Z" fill="#FFFBF3" stroke="{INK}" stroke-width="3" stroke-linejoin="round" /><path d="M27 33 V40" stroke="{INK}" stroke-width="3" /><rect x="17" y="40" width="20" height="7" rx="2.5" fill="#FFFBF3" stroke="{INK}" stroke-width="3" /><path d="M27 13 L29.1 17.3 L33.8 17.9 L30.4 21.1 L31.2 25.8 L27 23.6 L22.8 25.8 L23.6 21.1 L20.2 17.9 L24.9 17.3 Z" fill="#FFC12E" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round" /></svg>',
]
DESK = f'<rect x="6" y="38" width="48" height="10" rx="3" fill="#FFC12E" stroke="{INK}" stroke-width="2.5" /><path d="M12 48 V66 M48 48 V66" stroke="{INK}" stroke-width="2.5" stroke-linecap="round" />'
KIDS = [
    f'<svg viewBox="0 0 60 70"><circle cx="30" cy="20" r="12" fill="#FFD9B8" stroke="{INK}" stroke-width="2.5" /><path d="M18 18 C 18 6, 42 6, 42 18 C 36 12, 24 12, 18 18 Z" fill="#8A5A3A" stroke="{INK}" stroke-width="2" />{DESK}</svg>',
    f'<svg viewBox="0 0 60 70"><circle cx="30" cy="20" r="12" fill="#F2C7A0" stroke="{INK}" stroke-width="2.5" /><path d="M17 20 C 14 4, 46 4, 43 20 C 40 10, 20 10, 17 20 Z M17 20 C 14 26, 14 30, 18 32 M43 20 C 46 26, 46 30, 42 32" fill="#F2B134" stroke="{INK}" stroke-width="2" />{DESK}</svg>',
]
FREE = (f'<svg viewBox="0 0 60 70"><circle cx="30" cy="20" r="12" fill="none" stroke="#1DB972" stroke-width="2.5" stroke-dasharray="4 4" />'
        f'<rect x="6" y="38" width="48" height="10" rx="3" fill="#FFFBF3" stroke="{INK}" stroke-width="2.5" /><path d="M12 48 V66 M48 48 V66" stroke="{INK}" stroke-width="2.5" stroke-linecap="round" /></svg>')
MAGS = [('5', '#FF5A36', '#C93A1B'), ('×', '#3366FF', '#1D44C2'), ('7', '#1DB972', '#0F8A51'),
        ('+', '#D99400', '#A36F00'), ('9', '#D24F86', '#B03A6C'), ('=', '#8D63FF', '#6338D9')]


def nb(s):
    # короткие слова не остаются в конце строки
    s = re.sub(r'(?<=[\s(«])([А-Яа-яЁёA-Za-z]{1,2}) (?=\S)', '\\1\u00a0', s)
    # число не отрывается от рубля, разряды не разрываются
    s = re.sub(r'(\d) (?=\d{3}\b)', '\\1\u00a0', s)
    return s.replace(' ₽', '\u00a0₽')


def deep_nb(x):
    if isinstance(x, str): return nb(x)
    if isinstance(x, (list, tuple)): return type(x)(deep_nb(i) for i in x)
    if isinstance(x, dict): return {k: deep_nb(v) for k, v in x.items()}
    return x


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def math_html(s):
    # {1/2} становится дробью в столбик, числа с пробелом не разрываются
    s = esc(s)
    s = re.sub(r'(\d) (\d{3})', '\\1\u00a0\\2', s)
    return re.sub(r'\{(\w+)/(\w+)\}', r'<span class="fr"><i>\1</i><i>\2</i></span>', s)


def attr(href, label, sample, text=False):
    # в образце кнопки ничего не открывают, а показывают подсказку
    if sample:
        return f'href="#contact" data-msg="{label}"' + (' data-text="1"' if text else '')
    return f'href="{href}" target="_blank" rel="noopener"'


def link(x):
    x = (x or '').strip()
    return x if not x or x.startswith('http') else 'https://' + x


def build(cfg):
    c = dict(CONTENT[cfg.get('subject', 'math')])
    for k in c:
        if k in cfg: c[k] = cfg[k]
    topics = c['topics']
    c = deep_nb({k: v for k, v in c.items() if k != 'topics'})
    c['topics'] = [{'name': n, 'grade': g, 'c': col, 'd': dark, 'q': math_html(nb(q)),
                    's': [(math_html(m), nb(n2)) for m, n2 in steps]} for n, g, col, dark, q, steps in topics]
    sample = bool(cfg.get('sample'))
    tg, wa, vk = link(cfg.get('tg')), link(cfg.get('wa')), link(cfg.get('vk'))
    signup = c['signup'].replace('\u00a0', ' ')
    standalone = bool(cfg.get('standalone'))
    t = {
        'sample': sample,
        'initial': c['name'][0],
        'f': '' if standalone else '../repetitor-tpl/v5/',
        'tg_attr': attr(tg, 'чат с вами в Telegram', sample) if (sample or tg) else 'href="#contact"',
        'wa_attr': attr(wa + '?text=' + quote(signup), 'чат с вами в WhatsApp', sample, text=True) if (sample or wa) else 'href="#contact"',
        'vk_attr': attr(vk, 'вашу страницу ВКонтакте', sample) if (sample or vk) else 'href="#contact"',
        'map': link(cfg.get('map')),
        'year': cfg.get('year') or '2026',
        'base': cfg.get('base') or f"https://www.studio-sait.ru/{cfg['slug']}/",
    }
    out = os.path.join(REPO, cfg['slug'])
    os.makedirs(os.path.join(out, 'img'), exist_ok=True)
    src = cfg.get('img_dir') or os.path.join(HERE, 'img')
    for f in IMAGES:
        shutil.copy(os.path.join(src, f), os.path.join(out, 'img', f))
    if standalone:
        shutil.copytree(os.path.join(HERE, 'f'), os.path.join(out, 'f'), dirs_exist_ok=True)
        shutil.copy(os.path.join(HERE, 'matter.min.js'), out)
    css = open(os.path.join(HERE, 'site.css')).read().replace("url('F/", f"url('{t['f']}f/")
    toys = open(os.path.join(HERE, 'toys.js')).read()
    title = f"{c['name']}, {c['role']}"
    description = nb(f"{c['h1']}, {c['h1_2']}. Первое занятие бесплатно, дальше от {c['price_from']}. {c['format'].capitalize()}.")
    topics_json = json.dumps([{'c': x['c'], 'd': x['d'], 'q': x['q'], 's': x['s']} for x in c['topics']],
                             ensure_ascii=False).replace('</', '<\\/')
    html = env.get_template('page.j2').render(
        c=c, t=t, title=title, description=description, css=css, toys=toys, icons=ICONS, kids=KIDS, free=FREE,
        mags=MAGS, topics_json=topics_json, signup_json=json.dumps(signup, ensure_ascii=False))
    open(os.path.join(out, 'index.html'), 'w').write(html)
    return out


if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(build(json.load(open(p))))
