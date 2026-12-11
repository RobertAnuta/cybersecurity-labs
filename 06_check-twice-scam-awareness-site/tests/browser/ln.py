import asyncio, glob
from playwright.async_api import async_playwright
async def run_module(pg, wrong_first=False):
    n = await pg.locator('.ln-step').count()
    for i in range(n):
        step = pg.locator('.ln-step:not([hidden])')
        if await step.locator('.ln-choice').count():
            await step.locator('.ln-choice [data-opt]').nth(0 if wrong_first else int(await step.locator('.ln-choice').get_attribute('data-correct'))).click()
        if await step.locator('.ln-quiz').count():
            qs = step.locator('.ln-q')
            for k in range(await qs.count()):
                q = qs.nth(k); a = await q.get_attribute('data-answer')
                await q.locator(f'input[value="{a}"]').check()
            await step.locator('button[type=submit]').click()
            res = await step.locator('.ln-result').inner_text()
        if await step.locator('.cert-panel').count():
            await pg.fill('#cert-name-in', 'Alex Morgan')
            return res, await pg.inner_text('.cert-name'), n
        await pg.click('.ln-next')
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        for w,scheme in [(1280,'light'),(390,'dark')]:
            for f in ['learn']+[x.split('/')[-1][:-5] for x in sorted(glob.glob('/home/claude/preview/learn-0*.html'))]:
                pg=await b.new_page(viewport={'width':w,'height':900},color_scheme=scheme)
                pg.on('pageerror',lambda e,f=f: errs.append((f,str(e))))
                await pg.goto(f'file:///home/claude/preview/{f}.html')
                if await pg.evaluate('document.documentElement.scrollWidth>innerWidth'): errs.append((f,w,'overflow'))
                if f=='learn':
                    await pg.screenshot(path=f'/home/claude/shots/learn_{w}.png',full_page=True)
                else:
                    if f.startswith('learn-01'):
                        await pg.screenshot(path=f'/home/claude/shots/l01_step1_{w}.png',full_page=False)
                    r=await run_module(pg)
                    print(w,f,r)
                    if f.startswith('learn-01'):
                        await pg.screenshot(path=f'/home/claude/shots/l01_cert_{w}.png',full_page=True)
                        if w==1280:
                            await pg.emulate_media(media='print')
                            await pg.pdf(path='/home/claude/shots/cert.pdf',format='A4',landscape=True,print_background=True,prefer_css_page_size=True)
                await pg.close()
        print(errs); await b.close()
asyncio.run(m())
