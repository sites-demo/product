#!/usr/bin/env python3
"""Сайт репетитора из шаблона: python3 repetitor-tpl/build.py repetitor-tpl/tutors/<slug>.json [...]

JSON: slug, name (как подписан на карте), person (имя для «Меня зовут»), subject, city,
price (число или пусто), rating, reviews, source (yandex/2gis), map, tg, wa, vk, photo (путь к файлу или пусто),
about (список абзацев, необязательно).
Результат: папка <repo>/<slug>/index.html (+ photo.webp)."""
import json, os, re, shutil, sys
from jinja2 import Environment, FileSystemLoader
sys.path.insert(0, os.path.dirname(__file__))
from subjects import MODES, mode_for, C
from themes import THEMES, PICS, font_css

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
env = Environment(loader=FileSystemLoader(HERE), autoescape=False)
SVG = json.load(open(os.path.join(HERE, 'svg.json')))

def nb(s):
    # короткие слова не висят в конце строки
    return re.sub(r'(?<=[\s>])([А-Яа-яЁёA-Za-z0-9]{1,2}) (?=\S)', '\\1&nbsp;', s)

def plural(n, one, few, many):
    n = int(n); m10, m100 = n % 10, n % 100
    w = one if m10 == 1 and m100 != 11 else few if 2 <= m10 <= 4 and not 12 <= m100 <= 14 else many
    return f'{n}&nbsp;{w}'

CITY_IN = {'Москва': 'в Москве', 'Санкт-Петербург': 'в Петербурге', 'Нижний Новгород': 'в Нижнем Новгороде',
           'Ростов-на-Дону': 'в Ростове‑на‑Дону', 'Набережные Челны': 'в Набережных Челнах', 'Тверь': 'в Твери',
           'Пермь': 'в Перми', 'Казань': 'в Казани', 'Уфа': 'в Уфе', 'Сочи': 'в Сочи'}

def city_in(c):
    if not c: return ''
    if c in CITY_IN: return CITY_IN[c]
    if c.endswith('ь'): return 'в ' + c[:-1] + 'и'
    if c.endswith('а'): return 'в ' + c[:-1] + 'е'
    if c.endswith('ск') or c.endswith('рг') or c[-1] in 'бвгджзклмнпрстфхцчшщ': return 'в ' + c + 'е'
    return 'в ' + c

FONT_FILE = {'Rubik': 'rubik-cyr', 'Lora': 'lora-cyr', 'Spectral': 'spectral-cyr', 'Oswald': 'oswald-cyr', 'Geologica': 'geologica-cyr',
             'Literata': 'literata-cyr', 'Cormorant': 'cormorant-cyr', 'Nunito': 'nunito-cyr', 'Golos': 'golos-cyr'}

def build(cfg):
    mode = cfg.get('mode') or mode_for(cfg.get('subject'))
    s = dict(MODES[mode])
    th = THEMES[mode]
    s['theme'] = mode
    s['pawn'] = th.get('pawn', False)
    s['desks'] = th.get('desks', False)
    toys = dict(s['toys'])
    toys['colors'] = th['colors']
    if th.get('pics'):
        toys['svg'] = {k: PICS[k] for k in th['pics']}
    for k in ('sup', 'label'):
        if th.get(k):
            toys[k] = th[k]
    s['toys'] = toys
    tc = th.get('tcolors') or th['colors']
    s['topics'] = [dict(tp, c=tc[i % len(tc)][0], d=tc[i % len(tc)][1]) for i, tp in enumerate(s['topics'])]
    s['h1'] = re.sub(r'<span class="l2">(.*?)</span>', r'<span class="l2"><em>\1</em></span>', s['h1'])
    families = [th['head']] + ([th['script']] if th['script'] != 'Shantell' else [])
    css_parts = ['_common.css'] + (['_script.css'] if th['script'] == 'Caveat' else []) + [mode + '.css']
    theme_css = '\n'.join(open(os.path.join(HERE, 'themes', f)).read() for f in css_parts)
    preload = [FONT_FILE[th['head']]]
    person = (cfg.get('person') or '').strip()
    name = person or cfg['name']
    first = name.split()[0]
    t = {'name': name, 'first': first, 'initial': first[0].upper()}
    rating = cfg.get('rating')
    reviews = int(cfg.get('reviews') or 0)
    t['reviews'] = reviews if reviews >= 3 else 0
    t['rating_s'] = (f'{float(rating):.1f}'.replace('.', ',')) if rating else '5,0'
    t['reviews_s'] = plural(reviews, 'отзыв', 'отзыва', 'отзывов')
    t['src_where'] = 'в&nbsp;2ГИС' if cfg.get('source') == '2gis' else 'на&nbsp;Яндекс Картах'
    m = cfg.get('map') or ''
    t['map'] = ('https://' + m) if m and not m.startswith('http') else m
    for k in ('tg', 'wa', 'vk'):
        v = (cfg.get(k) or '').replace('https://', '').replace('http://', '')
        t[k] = v
    price = cfg.get('price')
    t['price'] = f'{int(price):,}'.replace(',', '&nbsp;') if price else ''
    t['price_unit'] = cfg.get('price_unit') or 'за занятие 60 минут'
    cin = city_in(cfg.get('city'))
    t['city_line'] = nb(f'{cfg.get("city")} и&nbsp;онлайн') if cfg.get('city') else 'онлайн'
    t['where'] = nb(f'<b>{cfg.get("city")}</b> и&nbsp;онлайн. Время занятий подбираем вместе.') if cfg.get('city') else '<b>Онлайн</b>, время подбираем вместе.'
    about = cfg.get('about') or s['about']
    t['about'] = [nb(p.format(full=name, city_in=(' ' + cin) if cin else '')) for p in about]
    out = os.path.join(REPO, cfg['slug'])
    os.makedirs(out, exist_ok=True)
    t['sample'] = bool(cfg.get('sample'))
    t['photo'] = ''
    if cfg.get('photo'):
        src = cfg['photo'] if os.path.isabs(cfg['photo']) else os.path.join(HERE, cfg['photo'])
        ext = os.path.splitext(src)[1].lower()
        shutil.copy(src, os.path.join(out, 'photo' + ext))
        t['photo'] = 'photo' + ext
    for k in ('h1', 'lead', 'board_sub', 'contact', 'sched'):
        s[k] = nb(s[k])
    s['ways'] = [(a, nb(b)) for a, b in s['ways']]
    s['steps'] = [(a, nb(b)) for a, b in s['steps']]
    subj = s['role'].replace('репетитор ', '')
    title = f'{name}, {s["role"]}' + (f', {cfg["city"]}' if cfg.get('city') else '')
    desc = re.sub(r'<[^>]+>|&nbsp;', ' ', s['lead']).strip()
    board = {'lang': 'en' if mode == 'english' else 'ru', 'reveal': s['reveal'], 'topics': s['topics']}
    html = env.get_template('head.j2').render(title=title, description=desc, fav_bg=s['fav'], fav_letter=s['letter'],
                                              theme_color=th['bg'], preload=preload, theme_fonts=font_css(families), theme_css=theme_css) + '\n' + \
        env.get_template('body.j2').render(t=t, s=s, svg=SVG, colors=th['colors'],
                                           toys_json=json.dumps(s['toys'], ensure_ascii=False),
                                           board_json=json.dumps(board, ensure_ascii=False))
    open(os.path.join(out, 'index.html'), 'w').write(html)
    return out, mode

if __name__ == '__main__':
    for p in sys.argv[1:]:
        cfg = json.load(open(p))
        print(*build(cfg))
