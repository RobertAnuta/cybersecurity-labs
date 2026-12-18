"""Animated spot illustrations (original line art, redrawn from a GPT model sheet). 96x96, styled and animated by .sp rules in site.css."""

BG = '<circle class="b" cx="48" cy="46" r="40"/><ellipse class="f" cx="48" cy="86" rx="30" ry="4"/>'

def spark(x, y):
    """Three short amber strokes fanning out from a point, up and to the right."""
    return f'<path class="ka" d="M{x} {y-6}v-6M{x+5} {y-3}l5-4M{x+7} {y+3}h6"/>'

SPOT = {
 # 01 Report & Respond: a phishing envelope on a hook.
 'report': BG + '<g class="m1"><path class="k" d="M44 4v18a8 8 0 0 0 16 0v-4l-4 3"/>'
   '<rect class="o" x="16" y="34" width="58" height="38" rx="5"/><path class="k" d="M17 37l28 20 28-20"/>'
   '<path class="a" d="M66 54l10 18H56z"/><path class="kd" d="M66 60v5M66 68.5v.5"/></g>' + spark(76, 28),
 # 02 Scam Library: a book under a gliding magnifying glass.
 'library': BG + '<path class="o" d="M10 34c11-6 24-6 37 0v40c-13-6-26-6-37 0z"/><path class="o" d="M49 34c13-6 26-6 37 0v40c-11-6-24-6-37 0z"/>'
   '<path class="k" d="M18 44c7-2 14-2 21 0M18 52c7-2 14-2 21 0M18 60c7-2 14-2 21 0"/>'
   '<g class="m2"><circle class="l" cx="64" cy="50" r="12"/><circle class="ck3" cx="64" cy="50" r="12"/><path class="kwa" d="M73 59l10 10"/></g>'
   + spark(74, 26),
 # 03 Learn: a screen with a pulsing play button and a bouncing rosette.
 'learn': BG + '<rect class="o" x="12" y="22" width="64" height="44" rx="5"/><path class="k" d="M38 66l-3 10h18l-3-10M28 77h32"/>'
   '<g class="m3a"><circle class="c" cx="44" cy="44" r="12"/><path class="dk" d="M41 38l9 6-9 6z"/></g>'
   '<g class="m3b"><path class="a" d="M72 30l-4 15 7-4 5 5 2-15z"/><circle class="a" cx="77" cy="24" r="10"/><circle class="dk" cx="77" cy="24" r="4"/></g>'
   + spark(86, 12),
 # 04 Toolkit: a printer sliding a card out.
 'toolkit': BG + '<rect class="o" x="30" y="12" width="36" height="20" rx="2"/>'
   '<g class="m4"><rect class="c" x="26" y="50" width="44" height="30" rx="3"/><path class="kd" d="M33 60h16M33 68h28"/></g>'
   '<rect class="o" x="12" y="30" width="72" height="26" rx="7"/><path class="k" d="M24 50h48"/><circle class="a" cx="73" cy="39" r="3.5"/>'
   + spark(74, 66),
 # 05 Work email: a desk screen with an email, and a mug with rising steam.
 'work': BG + '<rect class="o" x="8" y="18" width="62" height="44" rx="5"/><path class="k" d="M35 62l-2 12h12l-2-12M6 80h84"/>'
   '<rect class="ck" x="18" y="30" width="26" height="18" rx="2"/><path class="ck" d="M19 32l12 8 12-8"/><path class="k" d="M50 32h12M50 40h12M50 48h8"/>'
   '<path class="o" d="M72 60h14v14a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/><path class="ka" d="M86 64h3a3.5 3.5 0 0 1 0 7h-3"/>'
   '<path class="m5 s1" d="M76 54c0-3 3-3 3-6s-3-3-3-6"/><path class="m5 s2" d="M82 54c0-3 3-3 3-6s-3-3-3-6"/>',
 # 06 Personal phone: a phone with a floating question bubble.
 'personal': BG + '<rect class="o" x="22" y="14" width="36" height="70" rx="7"/><path class="k" d="M36 76h8M30 32h16M30 40h11M30 48h14"/>'
   '<g class="m6"><path class="c" d="M54 18h28a5 5 0 0 1 5 5v15a5 5 0 0 1-5 5H70l-8 7v-7h-8a5 5 0 0 1-5-5V23a5 5 0 0 1 5-5z"/>'
   '<g class="m6q"><path class="kd" d="M63 27a5 5 0 1 1 6 5v3M69 39.5v.5"/></g></g>' + spark(84, 12),
 # 07 Clicked: a pointer clicks a link button, a short amber flash.
 'clicked': BG + '<rect class="o" x="8" y="28" width="60" height="24" rx="12"/>'
   '<path class="ck" d="M30 40h-4a5 5 0 0 1 0-10h6a5 5 0 0 1 4 2M38 40h4a5 5 0 0 1 0 10h-6a5 5 0 0 1-4-2" transform="translate(4 0)"/>'
   '<g class="m7f">' + spark(56, 34) + '</g>'
   '<g class="m7"><path class="o" d="M52 44v32l8-8 6 13 6-3-6-12h11z"/></g>',
 # 08 Money: a banknote drifting away from coins.
 'money': BG + '<ellipse class="a" cx="28" cy="76" rx="13" ry="5"/><path class="o" d="M15 68v8c0 3 6 5 13 5s13-2 13-5v-8"/>'
   '<ellipse class="a" cx="28" cy="68" rx="13" ry="5"/><path class="o" d="M15 60v8c0 3 6 5 13 5s13-2 13-5v-8"/><ellipse class="a" cx="28" cy="60" rx="13" ry="5"/>'
   '<g class="m8"><g transform="rotate(-18 60 36)"><rect class="c" x="40" y="24" width="44" height="24" rx="3"/><circle class="dk" cx="62" cy="36" r="6"/><circle class="c" cx="62" cy="36" r="2.5"/></g></g>'
   '<path class="ka" d="M40 50c4-4 6-8 8-12M46 56c4-3 8-6 10-10"/>',
 # 09 S.A.F.E. card: pinned to the wall, rocking gently around the pin.
 'card': BG + '<g class="m9"><rect class="o" x="22" y="16" width="52" height="66" rx="4"/>'
   '<rect class="c" x="30" y="30" width="8" height="8" rx="2"/><path class="k" d="M44 34h22"/>'
   '<rect class="c" x="30" y="43" width="8" height="8" rx="2"/><path class="k" d="M44 47h18"/>'
   '<rect class="c" x="30" y="56" width="8" height="8" rx="2"/><path class="k" d="M44 60h22"/>'
   '<rect class="c" x="30" y="69" width="8" height="8" rx="2"/><path class="k" d="M44 73h14"/></g>'
   '<circle class="a" cx="48" cy="17" r="5.5"/><path class="k" d="M48 22v4"/>',
 # 10 Checklist: a clipboard; the pencil draws the last tick.
 'check': BG + '<rect class="o" x="18" y="16" width="54" height="68" rx="5"/><rect class="o" x="32" y="10" width="26" height="12" rx="3"/>'
   '<path class="ck" d="M27 35l4 4 7-8M27 51l4 4 7-8"/><path class="k" d="M44 36h20M44 52h20M44 68h14"/>'
   '<rect class="k" x="27" y="63" width="10" height="10" rx="2"/><path class="ck m10t" pathLength="1" d="M28 67l3 3 6-7"/>'
   '<g class="m10"><path class="o" d="M66 70l16-16 5 5-16 16-7 2z"/><path class="ka" d="M82 54l5 5"/></g>',
 # 11 Training tracker: ticks appear one after another.
 'table': BG + '<rect class="o" x="10" y="20" width="76" height="58" rx="5"/><path class="l2" d="M11 34h74v-9a4 4 0 0 0-4-4H15a4 4 0 0 0-4 4z"/>'
   '<path class="k" d="M10 34h76M10 48h76M10 62h76M32 20v58"/><path class="k" d="M16 41h10M16 55h10M16 69h10"/>'
   '<path class="ck m11 t1" d="M40 41l3 3 5-5"/><path class="ck m11 t2" d="M56 41l3 3 5-5"/><path class="ck m11 t3" d="M72 41l3 3 5-5"/>'
   '<path class="ck m11 t4" d="M40 55l3 3 5-5"/><path class="ck m11 t5" d="M56 55l3 3 5-5"/><path class="ck m11 t6" d="M40 69l3 3 5-5"/>'
   + spark(80, 16),
}

# Bait banner: you've been hacked. A laptop whose padlock springs open, a hook above it.
SPOT['hacked'] = ('<circle class="b bd" cx="48" cy="46" r="40"/><ellipse class="f" cx="48" cy="86" rx="30" ry="4"/>'
   '<g class="m12"><rect class="o" x="16" y="26" width="64" height="42" rx="5"/><path class="o" d="M8 70h80l-6 8H14z"/>'
   '<g class="m12s"><path class="kr" d="M41 46v-7a7 7 0 0 1 14 0"/></g>'
   '<rect class="r" x="37" y="45" width="22" height="16" rx="3"/><path class="kd" d="M48 51v4"/></g>'
   '<path class="k" d="M66 2v14a7 7 0 0 1-14 0v-3l-3 3"/>' + spark(80, 30) + spark(10, 30).replace('M10','M10'))

# Permission to pause: a signed card with a big amber pause sign.
SPOT['pause'] = (BG + '<rect class="o" x="18" y="16" width="50" height="64" rx="4"/>'
   '<path class="k" d="M26 30h26M26 38h20M26 46h24"/><path class="ck" d="M26 68c4-6 7 2 11-3s6 3 10 0"/>'
   '<g class="m3a"><circle class="a" cx="68" cy="58" r="16"/><path class="kd" d="M63 51v14M73 51v14"/></g>' + spark(80, 30))

def spot(k):
    return f'<span class="spot"><svg class="sp" viewBox="0 0 96 96" aria-hidden="true">{SPOT[k]}</svg></span>'
