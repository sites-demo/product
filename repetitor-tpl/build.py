#!/usr/bin/env python3
"""Сайт репетитора из шаблона: python3 repetitor-tpl/build.py repetitor-tpl/tutors/<slug>.json [...]

JSON: slug, name (как подписан на карте), person (имя и отчество для обращения), subject, city, mode (необязательно),
price (число или пусто), price_unit, rating, reviews, source (yandex/2gis), map, tg, wa, vk, photo (путь к файлу или пусто),
about (список абзацев, необязательно), sample (true для образца: кнопки показывают, какое сообщение придёт).
Результат: папка <repo>/<slug>/index.html (+ photo.*)."""
import json, os, re, shutil, sys
from jinja2 import Environment, FileSystemLoader
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from subjects import MODES, mode_for
from themes import THEMES, font_css

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
env = Environment(loader=FileSystemLoader(HERE), autoescape=False)
FONT_FILE = {'Rubik': 'rubik-cyr', 'Lora': 'lora-cyr', 'Spectral': 'spectral-cyr', 'Oswald': 'oswald-cyr', 'Geologica': 'geologica-cyr',
             'Literata': 'literata-cyr', 'Cormorant': 'cormorant-cyr', 'Nunito': 'nunito-cyr', 'Golos': 'golos-cyr'}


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
    if c[-1] in 'бвгджзклмнпрстфхцчшщ': return 'в ' + c + 'е'
    return 'в ' + c


def build(cfg):
    mode = cfg.get('mode') or mode_for(cfg.get('subject'))
    s = dict(MODES[mode])
    th = THEMES[mode]
    name = (cfg.get('person') or '').strip() or cfg['name']
    words = name.split()
    t = {'name': name, 'initials': words[0][0].upper(), 'city': cfg.get('city') or ''}
    rating = cfg.get('rating')
    reviews = int(cfg.get('reviews') or 0)
    t['reviews'] = reviews if reviews >= 3 else 0
    t['rating_s'] = (f'{float(rating):.1f}'.replace('.', ',')) if rating else '5,0'
    t['reviews_s'] = plural(reviews, 'отзыв', 'отзыва', 'отзывов')
    t['src_where'] = 'в&nbsp;2ГИС' if cfg.get('source') == '2gis' else 'на&nbsp;Яндекс Картах'
    m = cfg.get('map') or ''
    t['map'] = ('https://' + m) if m and not m.startswith('http') else m
    for k in ('tg', 'wa', 'vk'):
        t[k] = (cfg.get(k) or '').replace('https://', '').replace('http://', '')
    price = cfg.get('price')
    t['price'] = f'{int(price):,}'.replace(',', '&nbsp;') if price else ''
    t['price_unit'] = cfg.get('price_unit') or '60 минут'
    cin = city_in(cfg.get('city'))
    t['city_line'] = nb(f'{cfg["city"]} и онлайн') if cfg.get('city') else 'Онлайн'
    t['where'] = nb(f'{cfg["city"]} и онлайн, время подбираем вместе') if cfg.get('city') else 'Онлайн, время подбираем вместе'
    about = cfg.get('about') or s['about']
    t['about'] = [nb(p.format(full=name, city_in=(' ' + cin) if cin else '')) for p in about]
    t['sample'] = bool(cfg.get('sample'))
    out = os.path.join(REPO, cfg['slug'])
    os.makedirs(out, exist_ok=True)
    t['photo'] = ''
    if cfg.get('photo'):
        src = cfg['photo'] if os.path.isabs(cfg['photo']) else os.path.join(HERE, cfg['photo'])
        ext = os.path.splitext(src)[1].lower()
        shutil.copy(src, os.path.join(out, 'photo' + ext))
        t['photo'] = 'photo' + ext
    for k in ('h1', 'lead', 'extra_sub'):
        s[k] = nb(s[k])
    families = ['Onest', th['head'], th['hand']]
    css = open(os.path.join(HERE, 'site.css')).read() + '\n' + open(os.path.join(HERE, 'themes', mode + '.css')).read()
    site = {'call': name, 'sample': t['sample'], 'tg': t['tg'], 'wa': t['wa'], 'vk': t['vk'], 'price': int(price) if price else 0,
            'signup': s['signup']}
    title = f'{name}, {s["role"]}' + (f', {cfg["city"]}' if cfg.get('city') else '')
    desc = re.sub(r'<[^>]+>|&nbsp;', ' ', s['lead']).strip()
    html = env.get_template('page.j2').render(title=title, description=desc, th=th, s=s, t=t, mode=mode,
                                              preload=[FONT_FILE[th['head']], 'onest-cyrillic-wght-normal'], fonts=font_css(families), css=css,
                                              site_json=json.dumps(site, ensure_ascii=False))
    open(os.path.join(out, 'index.html'), 'w').write(html)
    return out, mode


if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(*build(json.load(open(p))))
