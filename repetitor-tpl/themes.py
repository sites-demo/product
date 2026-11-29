
CYR = 'U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'
LAT = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212, U+2215'

FONTS = {
    'Rubik': [('rubik-cyr', CYR, '300 900'), ('rubik-lat', LAT, '300 900')],
    'Lora': [('lora-cyr', CYR, '400 700'), ('lora-lat', LAT, '400 700')],
    'Caveat': [('caveat-cyr', CYR, '400 700'), ('caveat-lat', LAT, '400 700')],
    'Spectral': [('spectral-cyr', CYR, '500'), ('spectral-lat', LAT, '500'),
                 ('spectral-cyr-i', CYR, '400', 'italic'), ('spectral-lat-i', LAT, '400', 'italic')],
    'Oswald': [('oswald-cyr', CYR, '200 700'), ('oswald-lat', LAT, '200 700')],
    'Geologica': [('geologica-cyr', CYR, '100 900'), ('geologica-lat', LAT, '100 900')],
    'Literata': [('literata-cyr', CYR, '400 900'), ('literata-lat', LAT, '400 900')],
    'Cormorant': [('cormorant-cyr', CYR, '700'), ('cormorant-lat', LAT, '700')],
    'Nunito': [('nunito-cyr', CYR, '200 1000'), ('nunito-lat', LAT, '200 1000')],
    'Golos': [('golos-cyr', CYR, '400 900'), ('golos-lat', LAT, '400 900')],
    'Onest': [('onest-cyrillic-wght-normal', CYR, '100 900'), ('onest-latin-wght-normal', LAT, '100 900')],
    'Shantell': [('shantell-sans-cyrillic-wght-normal', CYR, '300 800'), ('shantell-sans-latin-wght-normal', LAT, '300 800')],
}

def font_css(families):
    out = []
    for fam in families:
        for item in FONTS[fam]:
            file, rng, wght = item[:3]
            style = item[3] if len(item) > 3 else 'normal'
            out.append(f"@font-face {{ font-family: '{fam}'; src: url('../repetitor-tpl/f/{file}.woff2') format('woff2'); "
                       f"font-weight: {wght}; font-style: {style}; font-display: swap; unicode-range: {rng}; }}")
    return '\n'.join(out)

# Оформление по предметам: шрифт заголовков, рукописный шрифт для пометок, цвет фона.
# CSS темы лежит в themes/<режим>.css, общее в site.css.
THEMES = {
    'math': dict(head='Rubik', hand='Caveat', bg='#F7F8FA'),
    'russian': dict(head='Lora', hand='Caveat', bg='#FBFAF6'),
    'english': dict(head='Spectral', hand='Caveat', bg='#F4EFE4'),
    'physics': dict(head='Oswald', hand='Caveat', bg='#FBF8F2'),
    'chemistry': dict(head='Geologica', hand='Caveat', bg='#F2F6F6'),
    'biology': dict(head='Literata', hand='Caveat', bg='#F2F0E6'),
    'history': dict(head='Cormorant', hand='Caveat', bg='#EFE7D6'),
    'primary': dict(head='Nunito', hand='Shantell', bg='#FFF8EC'),
    'exam': dict(head='Golos', hand='Caveat', bg='#F4F6FA'),
}
