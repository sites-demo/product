# Шаблон сайта репетитора

Вёрстка и интерактив взяты с сайта olga-english (буквы-игрушки, доска, путь занятий, парты, холодильник), но без её текстов, методики, отзывов и фото.

Предметы: math, russian, english, physics, chemistry, primary, exam (ЕГЭ/ОГЭ без предмета). Предмет выбирается по полю subject или задаётся полем mode.

Сделать копию под репетитора:

    python3 repetitor-tpl/build.py repetitor-tpl/tutors/<slug>.json

Поля JSON: slug, name, person, subject, mode, city, price, price_unit, rating, reviews, source (yandex/2gis), map, tg, wa, vk, photo, about.
Страница выходит в /<slug>/ с noindex, общие скрипты, шрифты и голос лежат здесь.
