import os
import sys, asyncio
from playwright.async_api import async_playwright
async def main(f, w, h, tiempos):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width':w,'height':h})
        html=open(f).read().replace('<script src="./support.js"></script>','')
        await pg.set_content(html); await pg.wait_for_timeout(800)
        base = f.split('/')[-1].replace('.dc.html','')
        for t in tiempos:
            await pg.evaluate(f"document.getAnimations().forEach(a=>{{a.pause();a.currentTime={t*1000}}})")
            await pg.wait_for_timeout(100)
            await pg.screenshot(path=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida', f'{base}-{t}.png'))
        await b.close()
a=sys.argv
asyncio.run(main(a[1], int(a[2]), int(a[3]), [float(x) for x in a[4:]]))
