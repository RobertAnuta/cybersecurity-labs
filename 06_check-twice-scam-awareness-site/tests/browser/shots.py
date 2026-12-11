import asyncio, glob, os
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        errs=[]
        for w,scheme in [(1280,'light'),(390,'dark')]:
            for f in sorted(glob.glob('/home/claude/preview/library*.html')):
                pg=await b.new_page(viewport={'width':w,'height':900},color_scheme=scheme)
                pg.on('pageerror',lambda e,f=f: errs.append((f,str(e))))
                await pg.goto('file://'+f)
                ow=await pg.evaluate('document.documentElement.scrollWidth>innerWidth')
                if ow: errs.append((f,w,'horizontal overflow'))
                n=os.path.basename(f)[:-5]
                if n in ('library','library-qr-codes','library-boss-deepfakes'):
                    await pg.screenshot(path=f'/home/claude/shots/{n}_{w}_{scheme}.png',full_page=True)
                await pg.close()
        # deep link
        pg=await b.new_page(viewport={'width':1280,'height':900})
        await pg.goto('file:///home/claude/preview/index.html#unhookable-video')
        print('deeplink title:', await pg.inner_text('#g-title'))
        await pg.click('.g-options button >> nth=1')
        print('guide link:', await pg.get_attribute('.g-guide a','href'))
        print(errs)
        await b.close()
asyncio.run(m())
