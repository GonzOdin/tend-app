"""Two simulated phones play a few rounds against the local server (npm run dev in another window)."""
import asyncio, os, sys
from playwright.async_api import async_playwright
U = os.environ.get('TEND_URL', 'http://127.0.0.1:8787/'); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/shots/'; bad = []; n = 0
def ok(what, v, got=''):
    global n; n += 1
    if not v: bad.append(what)
    print('ok  ' if v else 'BAD ', what, got if not v else '')
async def phone(b, name, **k):
    cx = await b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True, device_scale_factor=2, **k); await cx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=U[:-1])
    pg = await cx.new_page(); pg.er = []; pg.on('pageerror', lambda e: pg.er.append(str(e))); pg.on('console', lambda m: pg.er.append(m.text) if m.type == 'error' and 'status of 4' not in m.text and 'DISCONNECTED' not in m.text else 0); pg.name = name; return pg
async def shot(p, f): await p.wait_for_timeout(250); await p.screenshot(path=f'{OUT}{f}.png')
async def draw(p, strokes):
    r = await p.locator('#cvDraw').bounding_box(); c = r['width'] / await p.evaluate('side(G().px)')
    for ink, pts in strokes:
        await p.tap(f'[data-a=pink][data-k="{ink}"]'); x, y = pts[0]; await p.mouse.move(r['x'] + (x + .5) * c, r['y'] + (y + .5) * c); await p.mouse.down()
        for x, y in pts[1:]: await p.mouse.move(r['x'] + (x + .5) * c, r['y'] + (y + .5) * c, steps=4)
        await p.mouse.up()
G = "JSON.stringify([F().game.who,F().game.ph])"
async def until(p, js, ms=6000):
    for _ in range(ms // 60):  # polled from outside, because the page's own rules forbid eval
        try:
            if await p.evaluate(f'!!({js})'): return True
        except Exception: pass
        await p.wait_for_timeout(60)
    return False
async def main():
  async with async_playwright() as pw:
    b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], **({'proxy': {'server': os.environ['HTTPS_PROXY']}} if U.startswith('https') and os.environ.get('HTTPS_PROXY') else {})); J = await phone(b, 'James'); R = await phone(b, 'Rae')
    await J.goto(U); await until(J, "document.querySelector('#mn')"); await J.fill('#mn', 'James'); await J.tap('[data-a=look][data-k=shirt] >> nth=2'); await shot(J, '1-welcome'); await J.tap('dialog [data-a=meok]')
    await J.fill('#nm', 'Rae'); await shot(J, '2-add'); await J.tap('[data-a=make]'); ok('camp made', await until(J, "S.f.length===1&&F()&&F().net&&view==='camp'")); await until(J, "D.open&&document.querySelector('[data-a=first]')"); await shot(J, '3-invite')
    await J.tap('[data-a=first]'); await until(J, "view==='draw'&&F().game.ph==='pick'"); await shot(J, '4-pick'); await J.fill('#ownW', 'Disco Ball'); await J.tap('[data-a=pown]'); ok('own word', await until(J, "F().game.word==='disco ball'"), await J.evaluate(G))
    await draw(J, [('2', [(8, 0), (8, 3)]), ('b', [(5, 5), (11, 5), (12, 8), (11, 11), (5, 11), (4, 8), (5, 5)]), ('7', [(6, 7), (10, 7), (10, 9), (6, 9)]), ('d', [(2, 13), (3, 14)])]); await shot(J, '5-draw')
    await J.tap('[data-a=psend]'); ok('sent', await until(J, "F().game.ph==='sent'")); await shot(J, '6-sent'); link = await J.evaluate('inviteURL(F())')
    ok('asks to send the invite', await J.locator('#pUI [data-a=invite]').count() == 1); await J.tap('#pUI [data-a=invite]'); await until(J, "D.open"); await J.tap('[data-a=copylink]'); await J.wait_for_timeout(200); ok('copy link', await J.evaluate('navigator.clipboard.readText()') == link); await J.tap('dialog [data-a=shut]')
    await R.goto(link); ok('join sheet', await until(R, "document.querySelector('[data-a=sit]')")); ok('secret gone from address bar', '#' not in R.url, R.url); ok('says who', 'James lit a fire' in await R.inner_text('#dT')); await R.fill('#mn', 'Rae'); await R.tap('[data-a=look][data-k=hair] >> nth=1'); await R.tap('[data-a=look][data-k=shirt] >> nth=1'); await shot(R, '7-join'); await R.tap('[data-a=sit]')
    ok('lands on the guess', await until(R, "view==='draw'&&F().game&&F().game.ph==='guess'")); ok('word never sent to the guesser', 'disco' not in await R.evaluate("JSON.stringify(S)+document.body.innerHTML")); await R.wait_for_timeout(300); await shot(R, '8-guess')
    ok('James hears she arrived', await until(J, "F().net.with==='Rae'")); ok('her look came across', await J.evaluate("F().hair") == '#6b2f2a')
    await R.fill('#gu', 'planet'); await R.tap('[data-a=pguess]'); ok('wrong guess shows', await until(R, "document.querySelectorAll('.tried span').length===1")); ok('box cleared', await R.input_value('#gu') == ''); ok('James sees the guess live', await until(J, "F().game.tries.length===1"))
    await R.fill('#gu', 'half typ'); await R.tap('[data-a=phint]'); ok('a letter', await until(R, "F().game.hint===1")); ok('typing survives an update', await R.input_value('#gu') == 'half typ'); await shot(R, '9-hint')
    await R.fill('#gu', 'a disko ball'); await R.press('#gu', 'Enter'); ok('typo still counts', await until(R, "F().game.ph==='done'&&F().game.ok")); ok('James gets the result', await until(J, "F().game.ph==='done'&&F().game.ok")); await shot(R, '10-done'); await shot(J, '11-done')
    ok('both earned it', await J.evaluate("S.mat.join()") == '4,4,2' and await R.evaluate("S.mat.join()") == '4,4,2', await J.evaluate("S.mat.join()") + ' ' + await R.evaluate("S.mat.join()")); ok('both fires lit', [await p.evaluate("[days(F()),lvl(F())].join()") for p in (J, R)] == ['0,3', '0,3'], [await p.evaluate("[days(F()),lvl(F())].join()") for p in (J, R)])
    await J.tap('[data-a=pnext]'); ok('James waits', await until(J, "F().game.who==='them'&&F().game.ph==='pick'")); await shot(J, '12-wait'); await R.tap('[data-a=pnext]'); ok('Rae draws next', await until(R, "F().game.who==='me'&&F().game.ph==='pick'")); await R.tap('[data-a=pw] >> nth=0'); await draw(R, [('5', [(2, 2), (13, 13)]), ('9', [(13, 2), (2, 13)])])
    # a drawing half done must survive a reload
    await R.reload(); await until(R, "S&&S.f.length===1&&view==='home'"); await R.wait_for_timeout(500); await shot(R, '13-home'); await R.evaluate("A.open({dataset:{id:S.f[0].id}});A.play()"); ok('half-done drawing kept', await until(R, "F().game.ph==='draw'&&[...F().game.px].filter(c=>c!=='0').length>15"), await R.evaluate(G))
    await J.tap('[data-a=camp] >> visible=true'); await J.wait_for_timeout(500); ok('friend sits by the fire', await J.evaluate("F().here")); await shot(J, '14-camp')
    await R.context.set_offline(True); await R.tap('[data-a=psend]'); await R.wait_for_timeout(400); ok('offline send keeps the drawing', await R.evaluate("F().game.ph") == 'draw' and 'safe' in await R.inner_text('#toast'), await R.inner_text('#toast')); await R.context.set_offline(False); await R.wait_for_timeout(300)
    await R.tap('[data-a=psend]'); ok('sent on the second try', await until(R, "F().game.ph==='sent'")); ok('easel says Guess', await until(J, "document.querySelector('#hEas b').textContent==='Guess'")); await J.evaluate('A.play()'); await until(J, "F().game.ph==='guess'"); await J.tap('[data-a=pshow]'); ok('just show me', await until(J, "F().game.ph==='done'&&!F().game.ok")); ok('Rae told', await until(R, "F().game.ph==='done'"))
    ok('one reward a day', await J.evaluate("S.mat.join()") == '4,4,2'); ok('two in the sketchbook', await J.evaluate("F().art.length") == 2 and await R.evaluate("F().art.length") == 2); await J.tap('#pBook'); await shot(J, '15-book'); await J.tap('dialog [data-a=shut]')
    # used invite
    X = await phone(b, 'X'); await X.goto(link); await X.wait_for_timeout(900); ok('used invite refused', 'already been used' in await X.inner_text('#toast'), await X.inner_text('#toast')); await X.context.close()
    # the page forgot everything, the cookie brings it back
    await R.evaluate("localStorage.clear()"); await R.goto('about:blank'); await R.goto(U); await R.wait_for_timeout(1200); ok('found the way back', await R.evaluate("S.f.length===1&&S.me.name==='Rae'&&S.f[0].art.length===2&&S.f[0].name==='James'"), await R.evaluate("JSON.stringify([S.f.length,S.me])"))
    # settings + moving to the Home Screen
    await J.evaluate("go('home')"); await J.tap('#home [data-a=settings]'); await until(J, 'D.open'); await shot(J, '16-settings'); await J.evaluate('homeSheet(1)'); ok('code made', await until(J, "document.querySelector('.steps')")); cd = await J.inner_text('.codebox:not([hidden])'); await shot(J, '17-move')
    H = await phone(b, 'HomeScreen'); await H.goto(U); await until(H, "document.querySelector('#mn')"); await H.tap('dialog [data-a=paste]'); await H.fill('#pc', cd); await shot(H, '18-code'); await H.tap('[data-a=open1]'); ok('everything moved', await until(H, "S.me&&S.me.name==='James'&&S.f.length===1&&S.f[0].art.length===2")); await H.wait_for_timeout(500)
    # a new link replaces her seat, and leaving tells the other side
    await J.evaluate("shut();A.open({dataset:{id:S.f[0].id}});A.invite()"); await until(J, "D.open&&F().net.invite"); l2 = await J.evaluate('inviteURL(F())'); N = await phone(b, 'Rae new phone'); await N.goto(l2); await until(N, "document.querySelector('[data-a=sit]')"); ok('remembers her name', await N.input_value('#mn') == 'Rae'); await N.tap('[data-a=sit]'); ok('back in with the drawings', await until(N, "F()&&F().art.length===2"))
    await R.evaluate("pullAll()"); ok('old phone steps back', await until(R, "!S.f[0].net")); await N.evaluate("A.camp();leave(F());S.f=[];save();go('home')"); await J.evaluate("shut()"); ok('leaving reaches James', await until(J, "!F().net")); ok('he keeps the drawings', await J.evaluate("F().art.length") == 2)
    for p in (J, R, H, N): ok(p.name + ': no page errors', not p.er, p.er)
    await b.close(); print(f'{n - len(bad)} of {n} passed'); print('FAILED:', bad) if bad else None
if __name__ == '__main__': asyncio.run(main())
