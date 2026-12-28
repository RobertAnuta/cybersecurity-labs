#!/bin/sh
# Regenerates every page, adds SEO, rebuilds the preview and the zip.
set -e
DRAFTS=${1:-}
cd /home/claude
python3 gen_library.py
python3 gen_toolkit.py
python3 -I build_images.py
python3 gen_learn.py
python3 gen_check.py
python3 gen_articles.py $DRAFTS
python3 nav.py
python3 seo.py
python3 strip_urgent.py
python3 build_preview.py > /dev/null
rm -f check-twice-site.zip && (cd human-circuit-site && zip -qr ../check-twice-site.zip . -x 'node_modules/*' '.dev.vars')
echo built
