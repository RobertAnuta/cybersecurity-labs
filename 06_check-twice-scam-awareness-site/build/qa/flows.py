"""End-to-end flows in the preview build (the preview has the mock API for the final check and verify)."""
import pathlib, re
from playwright.sync_api import sync_playwright
P = pathlib.Path('/home/claude/preview')
MODS = ['learn-01-trust-no-shortcut', 'learn-02-follow-the-money', 'learn-03-lock-the-front-door', 'learn-04-safe-devices-safe-data', 'learn-05-ai-at-work', 'learn-06-when-it-goes-wrong']
res = []
def ok(name, cond, detail=''):
    res.append(('PASS' if cond else 'FAIL', name, detail))

def cur(pg): return pg.locator('.ln-step:not([hidden])')

def finish_lab(pg, kind):
    st = cur(pg).locator('.lab-stage')
    nx = lambda: st.locator('.st-next').click()
    if kind == 'passwords':
        nx()
        pg.fill('#gp-in', 'Biscuit2019!'); pg.click('[data-gp-try]'); nx()
        for k, v in enumerate(['Rex', 'Whitby', "St Anne's"]):
            pg.fill(f'#sq{k}', v); pg.locator('[data-sq-try]').nth(k).click()
        nx()
        for a in [2, 3, 3, 1, 2]:
            st.locator('.g-options button').nth(a).click(); nx()
    elif kind == 'attachment':
        for a in (2, 1, 0):
            st.locator('.g-options button').nth(a).click(); nx()
    elif kind == 'apps':
        st.locator('.g-options button').nth(1).click(); nx()
        for i, v in enumerate(['keep', 'remove', 'keep', 'remove', 'remove']):
            pg.check(f'input[name="app{i}"][value="{v}"]')
        pg.click('[data-apps-check]'); nx()
    return st.locator('.st-big').inner_text().replace('\n', ' ')

def do_quiz(pg, s, right):
    qs = s.locator('fieldset.ln-q'); n = qs.count()
    for i in range(n):
        q = qs.nth(i); a = q.get_attribute('data-answer')
        q.locator(f'input[value="{a if i < right else str((int(a) + 1) % 3)}"]').check()
        if i < n - 1: s.locator('[data-qz-next]').click()
    s.locator('[data-qz-submit]').click()

with sync_playwright() as p:
    br = p.chromium.launch()
    for w in (1280, 390):
        ctx = br.new_context(viewport={'width': w, 'height': 900}); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        pg.clock.install()
        # 1. every module start to finish
        for m in MODS:
            pg.goto((P / f'{m}.html').as_uri()); pg.clock.fast_forward(1000)
            steps = pg.locator('.ln-step').count(); seen = 0; labres = ''
            for _ in range(steps + 2):
                s = cur(pg); cls = s.get_attribute('class') or ''
                if 'cert-step' in cls: break
                ch = s.locator('.ln-choice:not(.answered)')
                if ch.count(): s.locator(f'[data-opt="{ch.first.get_attribute("data-correct")}"]').first.click()
                lab = s.locator('[data-lab]')
                if lab.count():
                    ok(f'{m} next locked during simulation @{w}', pg.locator('.ln-next').is_disabled())
                    labres = finish_lab(pg, lab.get_attribute('data-lab'))
                if 'quiz-step' in cls:
                    do_quiz(pg, s, 3)
                    ok(f'{m} quiz fail keeps Finish locked @{w}', pg.locator('.ln-next').is_disabled())
                    s.locator('[data-qz-again]').click()
                    ok(f'{m} quiz restarts at Q1 @{w}', s.locator('.qz-count').inner_text().upper().startswith('QUESTION 1') and s.locator('input:checked').count() == 0)
                    do_quiz(pg, s, 5)
                    ok(f'{m} quiz pass unlocks Finish @{w}', not pg.locator('.ln-next').is_disabled())
                pg.clock.fast_forward(60000); pg.click('.ln-next'); seen += 1
            s = cur(pg)
            ok(f'{m} reached the end @{w}', 'cert-step' in (s.get_attribute('class') or ''), f'{seen} steps' + (f', simulation {labres}' if labres else ''))
            ok(f'{m} score shown @{w}', 'Scams stopped' in (pg.locator('.ln-score').inner_text() or ''))
        done = pg.evaluate("JSON.parse(localStorage.getItem('ct-learn-done')||'[]')")
        ok(f'all six modules recorded @{w}', sorted(done) == ['01', '02', '03', '04', '05', '06'], str(done))
        # 2. training page reflects progress
        pg.goto((P / 'learn.html').as_uri()); pg.clock.fast_forward(500)
        ok(f'training page button after all modules @{w}', pg.inner_text('[data-start-training]') == 'Take the final check', pg.inner_text('[data-start-training]'))
        ok(f'six cards marked completed @{w}', pg.locator('.ln-card.is-done').count() == 6)
        # 3. final check: one question at a time, too-fast message never shown in preview, pass, certificate
        pg.goto((P / 'learn-final-check.html').as_uri()); pg.clock.fast_forward(500)
        ok(f'final check unlocked after modules @{w}', pg.locator('[data-view="intro"]').is_visible())
        pg.click('[data-start]'); pg.clock.fast_forward(500)
        bank = pg.evaluate("window.__ctPick")
        texts = pg.evaluate("[...document.querySelectorAll('.fc-q legend')].map(l=>l.textContent)")
        ok(f'final check has 10 different questions @{w}', len(set(texts)) == 10)
        ok(f'final check shows one question @{w}', pg.locator('.fc-q:not([hidden])').count() == 1)
        answers = pg.evaluate("""(()=>{const s=document.querySelector('script').textContent;return 0})()""")
        # answer correctly using the mock bank embedded in the page
        correct = pg.evaluate("""(()=>{const src=[...document.scripts].map(s=>s.textContent).find(t=>t.includes('window.ctApi'));
            const m=src.match(/const bank = (\\[.*?\\]);\\n/s); return JSON.parse(m[1]).reduce((o,q)=>(o[q.id]=q.a,o),{})})()""")
        for k in range(10):
            fs = pg.locator('.fc-q:not([hidden])')
            qid = fs.locator('input').first.get_attribute('name')
            fs.locator(f'input[value="{correct[qid]}"]').check()
            if k < 9: pg.click('[data-fc-next]')
        pg.click('[data-submit]'); pg.clock.fast_forward(800)
        ok(f'final check pass @{w}', '100%' in pg.inner_text('[data-score]'), pg.inner_text('[data-score]'))
        pg.click('[data-print]')
        ok(f'print blocked without a name @{w}', 'type your name' in pg.inner_text('[data-name-err]').lower())
        pg.fill('[data-name]', 'Sam Taylor')
        ok(f'name appears on certificate @{w}', pg.locator('[data-cert-name]').first.inner_text() == 'Sam Taylor')
        code = pg.locator('[data-cert-code]').first.inner_text()
        # 4. verify page
        pg.goto((P / 'verify.html').as_uri() + '?c=' + code); pg.clock.fast_forward(800)
        ok(f'verify valid code @{w}', 'valid' in pg.inner_text('main').lower(), code)
        # 5. game on homepage
        pg.goto((P / 'index.html').as_uri()); pg.clock.fast_forward(500)
        pg.locator('[data-open-game]').first.click(); pg.clock.fast_forward(300)
        dlg = pg.locator('dialog[open]')
        ok(f'game opens @{w}', dlg.count() == 1)
        played = 0
        for _ in range(8):
            opts = dlg.locator('.g-options button:not([disabled])')
            if not opts.count(): break
            opts.first.click(); played += 1
            nxt = dlg.locator('.g-next')
            if nxt.is_visible(): nxt.click()
            pg.clock.fast_forward(200)
        ok(f'game played 8 challenges @{w}', played == 8, f'{played}')
        ok(f'game shows a score @{w}', 'of 8' in dlg.inner_text(), dlg.locator('.g-verdict, .verdict').first.inner_text() if dlg.locator('.g-verdict, .verdict').count() else '')
        pg.keyboard.press('Escape')
        # 6. mobile menu
        if w == 390:
            btn = pg.locator('.menu-btn')
            ok('menu button visible on mobile', btn.is_visible())
            btn.click(); ok('menu opens', pg.locator('#nav-links').is_visible() and btn.get_attribute('aria-expanded') == 'true')
            pg.keyboard.press('Escape')
        # 7. glossary tooltip
        pg.goto((P / 'learn-01-trust-no-shortcut.html').as_uri()); pg.clock.fast_forward(500)
        term = pg.locator('button.term').first
        if term.count():
            term.focus(); pg.clock.fast_forward(200)
            ok(f'glossary tooltip on focus @{w}', pg.locator('.gloss-tip').is_visible(), term.inner_text())
        # 8. toolkit checklist
        pg.goto((P / 'toolkit-checklist.html').as_uri()); pg.clock.fast_forward(300)
        boxes = pg.locator('.ck-list li input:not([data-na])')
        boxes.nth(0).check(); boxes.nth(1).check()
        cnt = pg.locator('.ck-count, [data-count]').first.inner_text() if pg.locator('.ck-count, [data-count]').count() else pg.locator('.ck-bar').first.inner_text()
        ok(f'checklist counts ticks @{w}', '2' in cnt and '26' in pg.locator('.ck-bar').first.inner_text(), pg.locator('.ck-bar').first.inner_text().replace(chr(10),' '))
        # 9. report page: open each situation
        pg.goto((P / 'report.html').as_uri()); pg.clock.fast_forward(300)
        tabs = pg.locator('a[href^="#p-"], button[data-panel]')
        ok(f'report page has situation links @{w}', tabs.count() >= 4, str(tabs.count()))
        # 10. leaving dialog
        pg.goto((P / 'toolkit.html').as_uri()); pg.clock.fast_forward(300)
        pg.locator('a[href^="https://haveibeenpwned.com"]').first.click(); pg.clock.fast_forward(200)
        ok(f'leaving dialog opens @{w}', pg.locator('dialog.leave[open]').count() == 1)
        pg.keyboard.press('Escape')
        ok(f'no page errors @{w}', not errs, '; '.join(errs[:3]))
        ctx.close()
    br.close()
fails = [r for r in res if r[0] == 'FAIL']
for r in res:
    if r[0] == 'FAIL' or 'reached the end' in r[1] or 'final check pass' in r[1]: print(*r, sep=' | ')
print(f'{len(res) - len(fails)} passed, {len(fails)} failed')
