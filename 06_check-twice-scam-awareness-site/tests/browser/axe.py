import asyncio, glob, json, collections
from playwright.async_api import async_playwright
AXE=open('/tmp/axe/package/axe.min.js').read()
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); agg=collections.defaultdict(list)
        for scheme in ['light','dark']:
            for f in sorted(glob.glob('/home/claude/preview/*.html')):
                pg=await b.new_page(viewport={'width':1280,'height':900},color_scheme=scheme)
                await pg.goto('file://'+f); await pg.add_script_tag(content=AXE)
                r=await pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,2).map(n=>n.target.join(' ')+' :: '+(n.failureSummary||'').slice(0,160))})))")
                for v in r: agg[(v['id'],v['impact'])].append((f.split('/')[-1],scheme,v['n'],v['ex']))
                await pg.close()
        for k,v in agg.items():
            print(k, len(v),'pages'); 
            for x in v[:3]: print('   ',x)
        await b.close()
asyncio.run(m())
