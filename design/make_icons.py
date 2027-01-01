# Draws the icon options and the comparison page. 108 x 108 is Android's icon
# canvas; everything important stays inside the middle 66 (radius 33).
CORNER = '#2A3044'

def album_corners(x, y, w, h, out=1.8, size=11.5):
    l, t, r, b = x-out, y-out, x+w+out, y+h+out
    return ''.join(f'<path fill="{CORNER}" d="M{a} {c}h{dx*size}L{a} {c+dy*size}z"/>' for a, c, dx, dy in
                   [(l, t, 1, 1), (r, t, -1, 1), (l, b, 1, -1), (r, b, -1, -1)])

def print_(picture, tilt):
    x, y, w, h = 33.5, 32, 41, 44
    return (f'<g transform="rotate({tilt} 54 54)"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#fff" stroke="#DEDBD3" stroke-width=".5"/>'
            f'<svg x="{x+3.5}" y="{y+3.5}" width="{w-7}" height="{h-7}" viewBox="0 0 34 37">{picture}</svg>{album_corners(x, y, w, h)}</g>')

WINDOW = ('<rect width="34" height="37" fill="#43352E"/><rect x="7" y="6" width="20" height="21" rx=".8" fill="#E9B97F"/>'
          '<rect x="7" y="16.5" width="20" height="10.5" fill="#CF8C66"/><path d="M17 6v21M7 16.5h20" stroke="#43352E" stroke-width="1.7"/>'
          '<rect x="4.5" y="27" width="25" height="2.6" fill="#7A5B47"/>'
          '<path d="M12 27c-2.6-3.6-1.6-6.600.6-8.800 1.700 3 2 5.800.6 8.800zM12.600 27c.4-3.400 2.200-5.200 5-5.800-.2 3-1.800 5-4 5.800z" fill="#4F6242"/>')
SEA = ('<rect width="34" height="37" fill="#E6CFA9"/><rect width="34" height="9" fill="#B9C4CF"/><rect y="9" width="34" height="5" fill="#D3CBB9"/>'
       '<circle cx="17" cy="20" r="6.200" fill="#FBE9C6"/><rect y="20" width="34" height="17" fill="#4F6B80"/>'
       '<path d="M12 24.500h10M14 28.500h6M15.500 32.500h3" stroke="#FBE9C6" stroke-width="1.300" stroke-linecap="round"/>')
CARD = ('<g transform="rotate(-4 54 54)"><rect x="29" y="35" width="50" height="38" fill="#fff" stroke="#DEDBD3" stroke-width=".5"/>'
        '<path d="M29 44.500h50" stroke="#C4605A" stroke-width="1.200"/>'
        '<path d="M34 66.500h40M52 59h22M52 51.500h22" stroke="#C3CBDD" stroke-width="1.200"/>'
        '<path fill="#3E5384" d="M35 57.500c0-5 2.300-8.200 6-9.400l.7 1.500c-1.900.9-2.900 2.300-3 4 2.200-.1 3.700 1.300 3.700 3.400 0 2.200-1.600 3.700-3.700 3.700-2.300 0-3.700-1.400-3.700-3.200z'
        'M43.500 57.500c0-5 2.300-8.200 6-9.400l.7 1.500c-1.900.9-2.900 2.300-3 4 2.200-.1 3.700 1.300 3.700 3.400 0 2.200-1.600 3.700-3.700 3.700-2.300 0-3.700-1.400-3.700-3.200z"/></g>')

TOGETHER = print_('<rect width="34" height="37" fill="#D9C7A6"/><circle cx="12.500" cy="14.500" r="4.600" fill="#5B5248"/><circle cx="22" cy="17.500" r="3.900" fill="#8A7A68"/>'
                  '<path d="M4 37c0-10 3.500-16 8.500-16s8.500 6 8.500 16z" fill="#5B5248"/><path d="M15.500 37c0-8.500 2.700-13.500 6.700-13.500s7 5 7 13.500z" fill="#8A7A68"/>', -4)

def leaf(x, y, angle, size=1, fill='#5E7552'):
    return f'<path transform="translate({x} {y}) rotate({angle}) scale({size})" d="M0 0c-4.500-4-4.500-10 0-14.500 4.500 4.500 4.500 10.500 0 14.500z" fill="{fill}"/>'
FLOWER = ('<g transform="rotate(10 54 54)"><path d="M54 82c-1-12-.5-24 0-36" stroke="#5E7552" stroke-width="2" fill="none" stroke-linecap="round"/>'
          + leaf(54, 74, -52) + leaf(54, 67, 52) + leaf(54, 61, -48, .8)
          + ''.join(f'<ellipse transform="rotate({a} 54 40)" cx="54" cy="31.500" rx="5" ry="8.200" fill="{c}"/>' for a, c in
                    [(0, '#C98B7B'), (72, '#D39C8B'), (144, '#C07F70'), (216, '#D39C8B'), (288, '#C98B7B')])
          + '<circle cx="54" cy="40" r="4.200" fill="#E9C27F"/></g>')
LETTER = ('<g transform="rotate(-4 54 54)"><rect x="28.500" y="36" width="51" height="36" rx="1" fill="#FBFAF6" stroke="#CFCABD" stroke-width=".5"/>'
          '<path d="M29 71.500l19-17.500M79 71.500l-19-17.500" stroke="#CFCABD" stroke-width="1.300"/><path d="M28.500 36.500L54 59l25.500-22.500z" fill="#F0EDE4" stroke="#CFCABD" stroke-width="1.300" stroke-linejoin="round"/>'
          '<circle cx="54" cy="56.500" r="7.600" fill="#A3322D" stroke="#8A2823" stroke-width="1.800"/>'
          '<path d="M54 60.400c-3.600-2.400-4.600-4-4.600-5.500 0-2.600 3.400-3.200 4.600-.9 1.200-2.300 4.600-1.700 4.600.9 0 1.500-1 3.100-4.600 5.500z" fill="#F3D9D3"/></g>')
def light(corner):
    global CORNER
    CORNER, old = corner, CORNER
    art = album_corners(35, 35, 38, 38, 0, 13)
    CORNER = old
    return '<circle cx="54" cy="54" r="15" fill="#E9B97F" opacity=".28"/><circle cx="54" cy="54" r="10.500" fill="#E9B97F"/>' + art
CUP = ('<path d="M47 42c-3-3.500 3-5.500 0-10M55 42c-3-3.500 3-5.500 0-10" stroke="{s}" stroke-width="2.200" fill="none" stroke-linecap="round"/>'
       '<path d="M67 51h4.500c7 0 7 11.500-1 11.500h-5" stroke="#fff" stroke-width="3.600" fill="none"/><path d="M34.500 47h33v11c0 8-5.500 13-12 13h-9c-6.500 0-12-5-12-13z" fill="#fff"/>'
       '<path d="M34.500 53h33" stroke="#3E5384" stroke-width="2"/><ellipse cx="51" cy="47" rx="16.500" ry="3.400" fill="#B4744A"/><rect x="31" y="73" width="40" height="3.400" rx="1.700" fill="#fff"/>')
DOOR = ('<path d="M41 76V46c0-17 26-17 26 0v30z" fill="#F0C88E"/><path d="M41 76V46c0-5.500 2.700-9.200 6.500-11.200L55 41v39z" fill="#6B4A3A"/><circle cx="51.800" cy="60" r="1.300" fill="#F0C88E"/>'
        '<path d="M55 80l12-4h9.500L66 84z" fill="#F0C88E" opacity=".45"/>')

# letter, name, background, icon art, splash art, why
OPTIONS = [
    ('D', 'Together', '#3E5384', TOGETHER, None, 'Two people in an old print. The only one that shows who the app is for.'),
    ('E', 'The pressed flower', '#EFEBE1', FLOWER, None, 'A flower kept between the pages of an album. Gentle, and not tied to any religion.'),
    ('F', 'The sealed letter', '#3E5384', LETTER, None, 'A letter to them, closed with the red seal the app already uses for “private”.'),
    ('G', 'The light', '#2A3044', light('#F4F3EF'), light('#2A3044'), 'Album corners holding a small light. The simplest, and clearest when tiny.'),
    ('H', 'Their cup', '#7C8F7A', CUP.format(s='#fff'), CUP.format(s='#B9B4A8').replace('fill="#fff"', 'fill="#3E5384"').replace('stroke="#fff"', 'stroke="#3E5384"').replace('<path d="M34.500 53h33" stroke="#3E5384"', '<path d="M34.500 53h33" stroke="#fff"'), 'Tea still warm, as if they just made it. Everyday and homely.'),
    ('I', 'The open door', '#2A3044', DOOR, None, 'Light through a door left open. A place you can always come back to.'),
    ('A', 'The window', '#E3DFD5', print_(WINDOW, -4), None, 'From the first set.'),
    ('B', 'The sea', '#3E5384', print_(SEA, -4), None, 'From the first set.'),
    ('C', 'Their words', '#2A3044', CARD, None, 'From the first set.'),
]

def svg(art, bg=None, box='18 18 72 72'):
    return f'<svg viewBox="{box}">{f"<rect width=108 height=108 fill={bg} />" if bg else ""}{art}</svg>'

cols = ''
for letter, name, bg, art, splash, why in OPTIONS:
    icon = svg(art, bg)
    cols += f'''<section><h2>{letter}. {name}</h2><p>{why}</p>
<div class="row"><div class="i big sq">{icon}</div><div class="i big ci">{icon}</div></div>
<div class="home"><div><div class="i sm ci">{icon}</div>Forever…</div><div><div class="i sm sq">{icon}</div>Forever…</div><div><div class="i xs ci">{icon}</div>Settings</div></div>
<div class="phone">{svg(splash or art, None, '0 0 108 108')}</div><small>Opening the app</small></section>'''

open('icon-options.html', 'w', encoding='utf8').write(f'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Forever With Me: icon and splash options</title>
<style>@font-face{{font-family:Sp;src:url(../android/app/src/main/assets/fonts/Spectral-Regular.ttf)}}@font-face{{font-family:Sa;src:url(../android/app/src/main/assets/fonts/SourceSans3-Regular.ttf)}}
body{{margin:0;padding:34px;background:#fff;color:#1D2130;font:16px/1.45 Sa}}h1,h2{{font-family:Sp;font-weight:400;margin:0}}h1{{font-size:32px}}h2{{font-size:23px}}
main{{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:36px;margin-top:26px;max-width:1120px}}p{{color:#5A5F6C;margin:4px 0 16px;min-height:46px}}
.row{{display:flex;gap:18px}}.i{{overflow:hidden}}.i svg,.phone svg{{display:block;width:100%}}.big{{width:128px}}.sm{{width:56px;margin:0 auto 5px}}.xs{{width:30px;margin:13px auto 18px}}.sq{{border-radius:24%}}.ci{{border-radius:50%}}
.home{{display:flex;gap:26px;margin:20px 0;padding:16px 20px;background:linear-gradient(120deg,#6d7f92,#a3937f);color:#fff;font-size:12px;text-align:center;border-radius:12px}}
.phone{{width:150px;height:310px;border:5px solid #1D2130;border-radius:22px;background:#F4F3EF;display:flex;align-items:center}}.phone svg{{width:112px;margin:auto}}small{{color:#5A5F6C}}</style>
<h1>Icon and splash options</h1><div>Six new ones first, then the first three. Each is shown large, at real home-screen size, and as the app opens.</div><main>{cols}</main>''')
