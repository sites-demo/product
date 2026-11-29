# Оформление по предметам: шрифты, цвета фигурок на первом экране, картинки-фигурки.
# CSS каждой темы лежит в themes/<тема>.css, общее в themes/_common.css и themes/_script.css.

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

INK = '#221D3D'
PICS = {
    'tri': '<svg viewBox="0 0 100 100"><path d="M10 90 L10 10 L90 90 Z" fill="#FFE24D" stroke="#16233F" stroke-width="4" stroke-linejoin="round"/><path d="M25 75 L25 45 L55 75 Z" fill="#F6F8FC" stroke="#16233F" stroke-width="3.5" stroke-linejoin="round"/><path d="M10 26h7M10 42h7M10 58h7M10 74h7M26 90v-7M42 90v-7M58 90v-7M74 90v-7" stroke="#16233F" stroke-width="3" stroke-linecap="round"/></svg>',
    'book': '<svg viewBox="0 0 100 100"><path d="M4 26 L4 86 C 20 82 38 84 50 92 C 62 84 80 82 96 86 L96 26 Z" fill="#D7263D" stroke="#1D2540" stroke-width="4" stroke-linejoin="round"/><path d="M50 28 C 38 18 22 16 10 20 L10 78 C 24 75 38 77 50 85 C 62 77 76 75 90 78 L90 20 C 78 16 62 18 50 28 Z" fill="#fff" stroke="#1D2540" stroke-width="4" stroke-linejoin="round"/><path d="M50 28 V85" stroke="#1D2540" stroke-width="3.5"/><path d="M18 34 C 26 32 34 33 42 37 M18 46 C 26 44 34 45 42 49 M18 58 C 26 56 34 57 42 61 M58 37 C 66 33 74 32 82 34 M58 49 C 66 45 74 44 82 46 M58 61 C 66 57 74 56 82 58" fill="none" stroke="#2347A8" stroke-width="3" stroke-linecap="round" opacity=".55"/></svg>',
    'tea': '<svg viewBox="0 0 100 100"><ellipse cx="46" cy="86" rx="40" ry="8" fill="#FFFDF8" stroke="#14213D" stroke-width="4"/><path d="M78 46 C 96 44 96 68 76 68" fill="none" stroke="#14213D" stroke-width="5" stroke-linecap="round"/><path d="M12 40 H80 V54 C80 74 66 84 46 84 C26 84 12 74 12 54 Z" fill="#C8102E" stroke="#14213D" stroke-width="4" stroke-linejoin="round"/><ellipse cx="46" cy="40" rx="34" ry="7" fill="#B5652B" stroke="#14213D" stroke-width="4"/><path d="M24 60 H68" stroke="#FFFDF8" stroke-width="4" stroke-linecap="round"/><path d="M34 28 C 30 22 38 18 34 10 M52 28 C 48 22 56 18 52 10" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" opacity=".45"/></svg>',
    'magnet': '<svg viewBox="0 0 100 100"><path d="M14 12 H40 V54 C40 66 60 66 60 54 V12 H86 V54 C86 84 14 84 14 54 Z" fill="#E8590C" stroke="#102A43" stroke-width="4" stroke-linejoin="round"/><path d="M14 12 H40 V28 H14 Z M60 12 H86 V28 H60 Z" fill="#E9EEF3" stroke="#102A43" stroke-width="4" stroke-linejoin="round"/><path d="M24 44 C 24 62 30 70 40 72" fill="none" stroke="#FFB38A" stroke-width="4" stroke-linecap="round"/></svg>',
    'flask': '<svg viewBox="0 0 100 100"><path d="M42 8 V36 L16 82 C 12 90 16 94 24 94 H76 C 84 94 88 90 84 82 L58 36 V8 Z" fill="#fff"/><path d="M28 62 H72 L84 82 C 87 89 83 92 76 92 H24 C 17 92 13 89 16 82 Z" fill="#0FA3B1"/><circle cx="42" cy="80" r="4" fill="#fff"/><circle cx="58" cy="72" r="3" fill="#fff"/><path d="M36 8 H64 M42 8 V36 L16 82 C 12 90 16 94 24 94 H76 C 84 94 88 90 84 82 L58 36 V8" fill="none" stroke="#13293D" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    'leaf': '<svg viewBox="0 0 100 100"><path d="M12 88 C 8 42 40 10 90 10 C 90 62 58 92 12 88 Z" fill="#6A994E" stroke="#1F2A24" stroke-width="4" stroke-linejoin="round"/><path d="M12 88 C 34 66 56 44 80 20 M38 64 C 38 54 40 46 42 40 M38 64 C 48 64 56 62 64 58 M56 46 C 56 38 58 32 60 28 M56 46 C 64 46 70 44 76 40" fill="none" stroke="#1F2A24" stroke-width="3" stroke-linecap="round"/></svg>',
    'bug': '<svg viewBox="0 0 100 100"><path d="M42 14 C 38 6 32 6 29 8 M58 14 C 62 6 68 6 71 8" fill="none" stroke="#1F2A24" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="24" r="13" fill="#1F2A24"/><path d="M50 24 C 20 24 10 50 14 66 C 20 88 40 94 50 94 C 60 94 80 88 86 66 C 90 50 80 24 50 24 Z" fill="#E4572E" stroke="#1F2A24" stroke-width="4" stroke-linejoin="round"/><path d="M50 26 V94" stroke="#1F2A24" stroke-width="4"/><circle cx="32" cy="50" r="7" fill="#1F2A24"/><circle cx="68" cy="50" r="7" fill="#1F2A24"/><circle cx="31" cy="73" r="6" fill="#1F2A24"/><circle cx="69" cy="73" r="6" fill="#1F2A24"/><circle cx="45" cy="19" r="3" fill="#fff"/><circle cx="55" cy="19" r="3" fill="#fff"/></svg>',
    'coin': '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#E3B23C" stroke="#33241A" stroke-width="4"/><circle cx="50" cy="50" r="34" fill="none" stroke="#33241A" stroke-width="2.5" stroke-dasharray="3 4"/><path d="M34 68 C 24 58 24 42 34 32 M66 68 C 76 58 76 42 66 32" fill="none" stroke="#33241A" stroke-width="3" stroke-linecap="round"/><path d="M29 40 l-5 -3 M28 50 l-6 0 M30 60 l-5 3 M71 40 l5 -3 M72 50 l6 0 M70 60 l5 3" stroke="#33241A" stroke-width="3" stroke-linecap="round"/><text x="50" y="61" font-family="Georgia,serif" font-size="32" font-weight="700" text-anchor="middle" fill="#33241A">1</text></svg>',
    'clock': '<svg viewBox="0 0 100 100"><path d="M13 30 A16 16 0 0 1 36 10 Z M87 30 A16 16 0 0 0 64 10 Z" fill="#E5484D" stroke="#152238" stroke-width="4" stroke-linejoin="round"/><path d="M28 88 L21 96 M72 88 L79 96" stroke="#152238" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="56" r="38" fill="#E5484D" stroke="#152238" stroke-width="4"/><circle cx="50" cy="56" r="29" fill="#fff" stroke="#152238" stroke-width="3"/><path d="M50 31v6M50 75v6M25 56h6M69 56h6" stroke="#152238" stroke-width="3" stroke-linecap="round"/><path d="M50 56 V40 M50 56 L62 63" stroke="#152238" stroke-width="4" stroke-linecap="round"/></svg>',
}

# theme: файл CSS; head/script: шрифт заголовков и рукописный; colors: цвета фигурок (основной, тень)
THEMES = {
    'math': dict(head='Rubik', script='Caveat', bg='#F6F8FC', pics=['tri'],
                 tcolors=[['#2F5BEA', '#1C3FB8'], ['#E5484D', '#B8343A'], ['#14A06F', '#0B7A53'], ['#7A5CFA', '#5A3ED6']],
                 colors=[['#2F5BEA', '#1C3FB8'], ['#FF6B6B', '#D94848'], ['#14A06F', '#0B7A53'], ['#F5A700', '#C28400'], ['#7A5CFA', '#5A3ED6'], ['#16233F', '#0C1529']]),
    'russian': dict(head='Lora', script='Caveat', bg='#FCFBF7', pics=['book'],
                    tcolors=[['#D7263D', '#A81B2E'], ['#2347A8', '#173480'], ['#2E8B57', '#1F6B41'], ['#6D5BD0', '#4E3DB0']],
                    colors=[['#D7263D', '#A81B2E'], ['#2347A8', '#173480'], ['#2E8B57', '#1F6B41'], ['#1D2540', '#0F1426'], ['#6D5BD0', '#4E3DB0'], ['#C77700', '#9A5C00']]),
    'english': dict(head='Spectral', script='Caveat', bg='#F7F2E7', pics=['tea'],
                    tcolors=[['#C8102E', '#9A0C23'], ['#14213D', '#0B1426'], ['#1E7469', '#155A51'], ['#5E60CE', '#4446A8']],
                    colors=[['#C8102E', '#9A0C23'], ['#14213D', '#0B1426'], ['#2A9D8F', '#1E7469'], ['#D08F12', '#A36F00'], ['#5E60CE', '#4446A8'], ['#E76F51', '#C2512F']]),
    'physics': dict(head='Oswald', script='Caveat', bg='#FFFCF5', pics=['magnet'],
                    tcolors=[['#E8590C', '#B8460A'], ['#0B7D7D', '#085E5E'], ['#1D4E89', '#133763'], ['#E5484D', '#B8343A']],
                    colors=[['#E8590C', '#B8460A'], ['#12A4A4', '#0B7D7D'], ['#102A43', '#081B2E'], ['#E0A800', '#B88A00'], ['#E5484D', '#B8343A'], ['#5F6CAF', '#46528F']]),
    'chemistry': dict(head='Geologica', script='Caveat', bg='#F4FAF9', pics=['flask'],
                      tcolors=[['#0B7F8A', '#086570'], ['#6C4AB6', '#523596'], ['#D9452F', '#B03522']],
                      colors=[['#0FA3B1', '#0B7F8A'], ['#6C4AB6', '#523596'], ['#F2A541', '#D08A1E'], ['#EF6F6C', '#CC4E4B'], ['#3BB273', '#2A8A57'], ['#13293D', '#0A1826']],
                      sup={'H': 1, 'O': 8, 'C': 6, 'N': 7, 'S': 16, 'K': 19, 'P': 15, 'F': 9, 'B': 5, 'I': 53, 'U': 92, 'V': 23},
                      label={'2': 'H₂O'}),
    'biology': dict(head='Literata', script='Caveat', bg='#F6F4EA', pics=['leaf', 'bug'],
                    tcolors=[['#3A7D44', '#2A5E32'], ['#BE4122', '#9A3218'], ['#7B5EA7', '#5E4585']],
                    colors=[['#3A7D44', '#2A5E32'], ['#E4572E', '#BE4122'], ['#C98F1F', '#A07016'], ['#7B5EA7', '#5E4585'], ['#2A9D8F', '#1E7469'], ['#6A994E', '#4F7639']]),
    'history': dict(head='Cormorant', script='Caveat', bg='#F3EAD6', pics=['coin'],
                    tcolors=[['#8C2F39', '#6E222B'], ['#3E5C76', '#2C4459'], ['#5B7553', '#445A3E'], ['#A4502E', '#7E3A1F']],
                    colors=[['#8C2F39', '#6E222B'], ['#3E5C76', '#2C4459'], ['#5B7553', '#445A3E'], ['#33241A', '#1E140D'], ['#A9851A', '#806412'], ['#A4502E', '#7E3A1F']]),
    'primary': dict(head='Nunito', script='Shantell', bg='#FFFDF6', pics=[], pawn=True, desks=True,
                    tcolors=[['#E94F37', '#C23A24'], ['#3F88C5', '#2B6CA3'], ['#2F8A50', '#22693C'], ['#9B5DE5', '#7A3FC4']],
                    colors=[['#E94F37', '#C23A24'], ['#3F88C5', '#2B6CA3'], ['#44AF69', '#2F8A50'], ['#D48E0F', '#A86F06'], ['#9B5DE5', '#7A3FC4'], ['#E0507E', '#B93A62']]),
    'exam': dict(head='Golos', script='Caveat', bg='#F5F7FB', pics=['clock'],
                 tcolors=[['#1F4FB8', '#173D8F'], ['#E5484D', '#B8343A'], ['#1F9D55', '#167A41'], ['#6E56CF', '#5440A8']],
                 colors=[['#1F4FB8', '#173D8F'], ['#1F4FB8', '#173D8F'], ['#E5484D', '#B8343A'], ['#1F4FB8', '#173D8F'], ['#1F9D55', '#167A41'], ['#1F4FB8', '#173D8F']]),
}
