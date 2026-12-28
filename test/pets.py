"""Pet memories: every way to start one, old saves, and the hello each one writes."""
import asyncio, os
from play import U, ok, phone, until, shot, async_playwright
async def main():
  async with async_playwright() as pw:
    b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], **({'proxy': {'server': os.environ['HTTPS_PROXY']}} if U.startswith('https') and os.environ.get('HTTPS_PROXY') else {}))
    J = await phone(b, 'James'); await J.goto(U); await until(J, "document.querySelector('#mn')"); await J.fill('#mn', 'James'); await J.tap('dialog [data-a=meok]'); await J.fill('#nm', 'Rae'); await J.tap('[data-a=make]'); await until(J, "D.open&&document.querySelector('[data-a=first]')")
    label = "document.querySelector('#fill').previousElementSibling.textContent"
    await J.evaluate("shut();A.mem()"); fun = await J.evaluate(label); ok('other kinds have no extra buttons', await J.locator('[data-a=petstart]').count() == 0, fun)
    await J.tap('[data-ty=pet]'); await J.fill('#fill', 'steals my seat'); ok('a new one starts loose', 'took care' not in await J.evaluate(label), await J.evaluate(label)); await shot(J, 'pet-1')
    seen = []
    for _ in range(6): seen.append(await J.evaluate(label)); await J.tap('[data-a=petstart]')
    ok('six different starts, then round again', len(set(seen)) == 6 and await J.evaluate(label) == seen[0], seen); ok('typed words survive', await J.input_value('#fill') == 'steals my seat')
    await J.tap('[data-a=petown]'); await J.fill('#fill', 'Biscuit ate the whole cake.'); await shot(J, 'pet-own'); await J.tap('dialog [data-a=place]'); await until(J, "mode==='place'"); await J.tap('[data-a=keep]')
    ok('its star is placed in your own words', await J.evaluate("F().stars.length===1&&say(F().stars[0],'Rae')") == 'Biscuit ate the whole cake')
    await J.reload(); await until(J, "typeof S==='object'&&S&&S.f.length"); ok('it survives a reload', await J.evaluate("say(S.f[0].stars[0],'Rae')") == 'Biscuit ate the whole cake')
    ok('an old one reads as before', await J.evaluate("say({ty:'pet',x:'the cat'},'Rae')") == 'The time Rae and I took care of the cat')
    await J.evaluate("cur=S.f[0].id;A.edit({dataset:{id:F().stars[0].id}})"); ok('changing it keeps its start', await J.evaluate('draft.v') == 6); await J.tap('[data-a=petstart]'); await J.fill('#fill', 'the cat'); await J.tap('[data-a=savemem]'); ok('and can move to another', await J.evaluate("say(F().stars[0],'Rae')") != 'the cat', await J.evaluate("say(F().stars[0],'Rae')"))
    for i, h in enumerate(await J.evaluate("PETS.map((p,v)=>say({ty:'pet',v,x:p[1]},'Rae')+'  |  '+HELLO.pet(p[1],v))")): print('  ', i, h)
    ok('no page errors', not J.er, J.er)
    await b.close()
asyncio.run(main())
