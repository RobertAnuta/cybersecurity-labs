"""Articles: one per short video. Set draft=False only when the video is live on YouTube.
Fields: slug, title, description (<=155 chars), lead, date (YYYY-MM-DD), date_label, series,
youtube_id, linkedin, instagram, thumb (path to a 9:16 jpg), duration (ISO 8601, e.g. PT35S),
body (simple markdown), safe (letter, text), related [(path, title, desc, cta)], note (optional)."""

SERIES = {
    'unhookable': 'Are You Unhookable?',
    'habit': 'The S.A.F.E. Habit',
    'behind': 'Behind the Scam',
    'small': 'Small Actions, Safer Businesses',
}

ARTICLES = [
    dict(
        draft=True,
        slug='scammers-cant-wait-you-can',
        title="Scammers can't wait. You can.",
        description="Most workplace scams only work if you act fast. Here is the four-step habit that gives you back the time to check.",
        lead="Almost every scam at work has one thing in common: it needs you to act before you think. The fix is not to become a security expert. It is to give yourself a few seconds.",
        date='2026-12-15', date_label='15 December 2026', series='habit',
        youtube_id='', linkedin='', instagram='', thumb='', duration='PT35S',
        body="""## Why speed is the scammer's best friend

A fake invoice, a "quick favour" from the boss, a sign-in request you didn't start. Each one comes with a reason to hurry: a deadline, a meeting, a fine. Hurry is the whole trick, because the moment you slow down, the story stops making sense.

## The four steps

1. **Stop.** You don't have to reply, click or pay straight away. Pausing is always allowed.
2. **Ask.** Did I expect this? Does it match how we normally do things? Is anything changing?
3. **Find out.** Check with the person or company on a number, app or website you already trust. Never use the contact details in the message.
4. **Expose it.** Tell the person your business names for this, and report it, even if you're not sure.

## What this looks like at work

Sam in accounts gets an email from a supplier: new bank details, please pay today. Sam stops, asks whether a change was expected (it wasn't), and calls the supplier on the number already saved. The supplier knows nothing about it. Sam tells the office manager and forwards the email to report@phishing.gov.uk. The whole check took three minutes.""",
        safe=('S', "Pausing is always allowed. A genuine request will still be there in five minutes; a scam usually won't survive the check."),
        related=[('learn/01-trust-no-shortcut/', 'Module 01: Trust No Shortcut', 'Learn the S.A.F.E. habit in 12 minutes, with scenarios and a certificate.', 'Start the module'),
                 ('toolkit/safe-card/', 'The S.A.F.E. card', 'Print the four steps for the office wall.', 'Get the card'),
                 ('#unhookable', 'Are you unhookable?', 'Test the habit on 8 real-case challenges.', 'Play now')],
    ),
]
