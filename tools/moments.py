#!/usr/bin/env python3
"""Moments photos: turn raw uploads into site-ready photos and rebuild the manifest.

Usage: python3 tools/moments.py
  1. Every image in moments/inbox/ is resized (long edge max 1600 px), stripped of EXIF
     (location and camera data), saved as WebP in moments/photos/, and removed from the inbox.
  2. moments/manifest.json is rebuilt from everything in moments/photos/.

File name = the caption. Pattern:
  YYYY-MM-DD_Title-words.jpg              caption "Title words", small line shows the date
  YYYY-MM-DD_Event_Title-words.jpg        small line shows the event instead of the date
Newest first (then A to Z). Delete a photo from moments/photos/ to remove it.
Runs in GitHub Actions (.github/workflows/moments.yml) on every push that touches moments/.
"""
import os, re, sys, json, datetime
from PIL import Image, ImageOps
try:
    from pillow_heif import register_heif_opener
    register_heif_opener()
except Exception:
    pass

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, 'moments', 'inbox')
PHOTOS = os.path.join(ROOT, 'moments', 'photos')
MANIFEST = os.path.join(ROOT, 'moments', 'manifest.json')
MAXE, Q = 1600, 80
EXT = {'.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'}
DATE = re.compile(r'^\d{4}-\d{2}-\d{2}$')


def words(s):
    s = re.sub(r'\s+', ' ', s.replace('-', ' ').replace('_', ' ')).strip()
    return s[:1].upper() + s[1:]


def parse(stem):
    parts = stem.split('_')
    date = ''
    if parts and DATE.match(parts[0]):
        date = parts.pop(0)
        try:
            datetime.date.fromisoformat(date)
        except ValueError:
            date = ''
    title = words(parts[-1]) if parts else words(stem)
    event = words(parts[0]) if len(parts) > 1 else ''
    nice = ''
    if date:
        d = datetime.date.fromisoformat(date)
        nice = '%02d %s %d' % (d.day, d.strftime('%b'), d.year)
    return date, title, event or nice


def process_inbox():
    done = []
    for name in sorted(os.listdir(INBOX)):
        stem, ext = os.path.splitext(name)
        if ext.lower() not in EXT:
            continue
        src = os.path.join(INBOX, name)
        try:
            im = Image.open(src)
            im = ImageOps.exif_transpose(im)
            im = im.convert('RGB')
        except Exception as e:
            print('SKIP', name, '-', e)
            continue
        im.thumbnail((MAXE, MAXE), Image.LANCZOS)
        out = os.path.join(PHOTOS, re.sub(r'[^A-Za-z0-9._-]+', '-', stem) + '.webp')
        im.save(out, 'WEBP', quality=Q, method=6)
        os.remove(src)
        done.append(os.path.basename(out))
        print('OK  ', name, '->', os.path.basename(out), im.size)
    return done


def build_manifest():
    items = []
    for name in os.listdir(PHOTOS):
        stem, ext = os.path.splitext(name)
        if ext.lower() != '.webp':
            continue
        with Image.open(os.path.join(PHOTOS, name)) as im:
            w, h = im.size
        date, title, sub = parse(stem)
        if not date:
            print('NOTE', name, '- no date in the file name, it will sort last')
        items.append({'src': '/moments/photos/' + name, 'w': w, 'h': h, 'title': title, 'sub': sub, 'date': date})
    items.sort(key=lambda x: x['src'])
    items.sort(key=lambda x: x['date'], reverse=True)
    text = json.dumps(items, indent=1, ensure_ascii=False) + '\n'
    old = open(MANIFEST).read() if os.path.exists(MANIFEST) else ''
    if text != old:
        open(MANIFEST, 'w').write(text)
    print('manifest:', len(items), 'photos', '(updated)' if text != old else '(unchanged)')


if __name__ == '__main__':
    os.makedirs(INBOX, exist_ok=True)
    os.makedirs(PHOTOS, exist_ok=True)
    process_inbox()
    build_manifest()
