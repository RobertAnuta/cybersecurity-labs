import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w,h in [(1280,900),(390,844)]:
            pg=await b.new_page(viewport={'width':w,'height':h})
            errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto('file:///home/claude/preview/index.html')
            await pg.click('[data-open-game]')
            for i in range(8):
                await pg.click('.g-options button >> nth=1')
                if i==2: await pg.screenshot(path=f'/home/claude/shots/genuine_{w}.png',full_page=False)
                await pg.click('.g-next')
            print(w, await pg.inner_text('.g-end h3'), errs)
        await b.close()
asyncio.run(main())
