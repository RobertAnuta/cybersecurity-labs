import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        for w,scheme in [(1280,'light'),(390,'dark')]:
            for n in ['toolkit','toolkit-safe-card','toolkit-checklist','toolkit-tracker']:
                pg=await b.new_page(viewport={'width':w,'height':900},color_scheme=scheme)
                pg.on('pageerror',lambda e: errs.append(str(e)))
                await pg.goto(f'file:///home/claude/preview/{n}.html')
                if await pg.evaluate('document.documentElement.scrollWidth>innerWidth'): errs.append((n,w,'overflow'))
                if n=='toolkit-checklist':
                    await pg.click('.ck-list label >> nth=0'); await pg.click('.ck-list label >> nth=3')
                    print('count', await pg.inner_text('.ck-count'))
                await pg.screenshot(path=f'/home/claude/shots/{n}_{w}_{scheme}.png',full_page=True)
                if w==1280 and n in('toolkit-safe-card','toolkit-tracker','toolkit-checklist'):
                    await pg.emulate_media(media='print')
                    await pg.pdf(path=f'/home/claude/shots/{n}.pdf',format='A4',print_background=True,prefer_css_page_size=True)
                await pg.close()
        print(errs); await b.close()
asyncio.run(m())
