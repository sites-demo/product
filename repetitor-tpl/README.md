# Шаблон сайта репетитора

Вёрстка и интерактив взяты с сайта olga-english (буквы-игрушки, доска, путь занятий, отзывы, блок записи), но без её текстов, методики, отзывов и фото.

Предметы: math, russian, english, physics, chemistry, biology, history (история и обществознание), primary, exam (ЕГЭ/ОГЭ без предмета). Предмет выбирается по полю subject или задаётся полем mode.

У каждого предмета своё оформление (themes.py и themes/<предмет>.css):

- math: тетрадь в клетку, цифры-клавиши, линейка, калькулятор, школьная доска (Rubik)
- russian: тетрадь в линейку с полями, разрезная азбука, карандаш, оценка красной ручкой (Lora + Caveat)
- english: открытка, буквы-марки, авиаконверт, посадочный талон (Spectral)
- physics: миллиметровка, буквы-приборы, стальная балка, схема как электрическая цепь (Oswald)
- chemistry: соты, плитки таблицы Менделеева, лабораторный стол (Geologica)
- biology: клетки, буквы ДНК-листочки, земля с травой, гербарий (Literata)
- history: пергамент, римские цифры на табличках, свиток, сургучная печать (Cormorant)
- primary: прописи с косой линейкой, деревянные кубики, парты, пробковая доска (Nunito + Shantell)
- exam: бланк ответов, цифры от руки в клетках, будильник, календарь (Golos)

Образцы на выдуманных именах: samples/*.json (поле sample: true, вместо отзывов заглушка, кнопки без ссылок).
Ссылки: /repetitor-matematika/, /repetitor-russkiy/, /repetitor-angliyskiy/, /repetitor-fizika/, /repetitor-himiya/, /repetitor-biologiya/, /repetitor-istoriya/, /repetitor-nachalka/, /repetitor-ege/.

Сделать копию под репетитора:

    python3 repetitor-tpl/build.py repetitor-tpl/tutors/<slug>.json

Поля JSON: slug, name, person, subject, mode, city, price, price_unit, rating, reviews, source (yandex/2gis), map, tg, wa, vk, photo, about, sample.
Страница выходит в /<slug>/ с noindex, общие скрипты, шрифты и голос лежат здесь.
