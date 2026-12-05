# Moments photos

The Moments drive on the home page reads this folder. To add a photo:

1. Name it `YYYY-MM-DD_Title-words.jpg` (or `YYYY-MM-DD_Event_Title-words.jpg`).
   The file name is the caption. Hyphens become spaces. The small line shows the event, or the date if there is no event.
2. On GitHub, open `moments/inbox/` and drag the photo in. Commit to `main`.
3. About a minute later it is resized, stripped of location data, listed in `manifest.json` and live. No other step.

To remove a photo, delete it from `moments/photos/`. Newest first. The 14 newest are shown.
Phone photos in JPG, PNG, WebP and HEIC all work.
