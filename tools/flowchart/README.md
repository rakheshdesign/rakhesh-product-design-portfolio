# Flow charts (FlowMapp style, "style B")

Chosen by Rakhesh on 4 Dec 2026 for every user flow in the portfolio: screen cards with small thumbnails, pills for entry points and results, decision diamonds, thin indigo connectors with dots and arrowheads, label chips on branches, a legend.

- `fm.py`: the builder. It measures every text line against its box and prints a problem list (none allowed), so nothing overflows. `FMCSS` is the CSS block that goes in each page (under `.rs-svg`).
- `fv_chart.py`, `dcv_chart.py`, `dcv_ia.py` (information-architecture lanes): the Financial Verification and Digital Charge Verification charts (nodes and edges are plain data).
- Run `python3 fv_chart.py` (prints problems and node boxes). Paste `svg` into the page's whiteboard figure (`.rs-fig`) and keep the Enlarge checkbox. Update the board height in `source/canvas.json` and run `tools/lint.py`.
- Needs Pillow and Inter (system fonts). Use only facts already on the page.
