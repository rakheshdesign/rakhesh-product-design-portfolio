# Decisions log

Newest first. Add an entry whenever a decision changes how the site or résumé should be built.

## Résumé (Nov 2026)
- Two PDFs: one-page and two-page. The live site's "View résumé" link serves the two-page file (`RK-Product_Designer.pdf`, same filename so old links work).
- Built in the portfolio design system: dark theme (page 1 of the two-pager, hero of the one-pager), light theme (page 2 and the one-pager body). Space Grotesk headings, Inter body, Instrument Serif italic for one accent word.
- Profile photo: the Collaboration photo, edited so the sign board sits behind the head. Shape: 50% radius on three corners, square bottom-right. Behind it, a sharp quarter circle in the top-right page corner.
- Experience on page 1 is a vertical tracker (timeline). Page 2 experience has no card containers. The one-pager has no containers and a thin vertical divider between columns.
- All contact items are clickable links (phone, email, portfolio, LinkedIn), on icons and on text.
- Page boxes are cropped to 595.5 x 842.25 pt so no white edge shows (Chromium otherwise adds ~0.6 pt of white).
- Rebuild: see `resume/README.md`.

## Navigation (Nov 2026)
- Same header on every page: Impact, Work, Proposals, AI builds, About. No per-case section links in the header.
- Work is active on Work and every case page. Proposals is active on Design System Usage and Localization Automation. None active on Mechanical Design. Work always goes to the Work page.
- A thin 3 px accent reading-progress line at the top of every page.
- Scroll-spy supports several ids per link (`data-sec="work global"`). The older spy ignores links that have `data-sec`; that fixed "Impact stays active after its section".

## Case-study research rows
- Pattern: crisp rows of what I did / why / what it gave, beside a clean whiteboard (sticky notes, regenerated, Enlarge button, pinch-zoom on phones). Shared CSS block starts at `.rs-r{` in each page; no borders on the figure, dot grid is a data-URI per theme (no gradient).
- Done: Digital Charge Verification (hypotheses, user flow, journey map, synthesis). Canada Experience Gap (four approaches, two hypotheses). Manage Credit Limit (two readings of the drop-off, then the 50/50 test). ShubhViva (three business hypotheses with tests). Only facts already on each page were used. Live since 4 Dec 2026.
- Still missing and needs Rakhesh's own material: user flow, journey map and synthesis for Canada, Manage Credit Limit and ShubhViva. Do not invent them.
- Board heights: Canada 11340, Manage Credit Limit 13800, ShubhViva 14210.

## Flow chart style (decided 4 Dec 2026)
- All user flows use the FlowMapp-style look (style B): screen cards with thumbnails, entry and result pills, decision diamonds, thin indigo connectors, label chips, legend. Builder and charts live in `tools/flowchart/`.
- Applied to Financial Verification (new flow, canvas version 222) and Digital Charge Verification (user flow redrawn, same facts). Also applied (he said yes): Localization Automation process flow (indigo connectors with start dots, indigo number badges, tidy notes in token colours, full-width Apply market button; animations kept) and the Manage Credit Limit option path (soft cards without strokes, indigo root pill, indigo dashed or solid connectors with open arrowheads; connector JS kept). Any new diagram follows style B. Colours: connectors neutral grey (ink3) with green start dots; chosen or animated paths green (accent); entry pills green tint. No indigo in flow charts (he said it clashed with our tones, 4 Dec 2026).
- Whole-portfolio pass (4 Dec 2026): screen-to-screen flows (q-uf, q-ca, q-flow5, mc-sb) use thin grey connectors with open chevron arrowheads and shadow-only label chips; research whiteboards (hypotheses, journey, synthesis) use soft cards with shadows, no outlines, no rotation, no indigo, grey journey line; Bulk Payment 7-step flow restyled; Manage Credit Limit market flow notes in token colours. Left as designed: Home orbit and Working Method venn (showpieces), funnels (solid bars), unDraw scenes, phone screen recreations.
- Board heights now: FinancialVerification 11505, DigitalChargeVerification 19798, LocalizationAutomation 9400.
- Digital Charge Verification flow endings (his words, 4 Dec 2026): Not recognized (last 3 charges) leads to a final screen card "Call us, more verification needed" in the caution (amber) tone, not green; All other (second scenario) joins the existing Social message screen (no second copy). Only the "Then card replacement" arrow under the high-risk box is still an open stub.

## Localization Automation case (improved 4 Dec 2026, approved by him, pushed live)
- Removed repeats: the 80% estimate now shows in the hero tiles and the Outcome block only (hero line and "At a glance" band no longer repeat it); the second "Stop pasting words" headline is gone; the "At a glance" rail keeps four steps with an "In short" box.
- Merged the Ownership section into the others (its cards repeated Spotted, setup, flow and guidelines). "Made real with" moved into Outcome; Takeaways is now section 05.
- Outcome now holds: result, where it stands, Hard parts, Made real with. Illustration recoloured from indigo to green.
- "From wording to design" is now an ecosystem workflow (his words), drawn in flow style B with lanes: Content team (Verbiage, Real-user testing, Approval in Applanga), Design (Figma Variables or Global Strings plugin, then every screen updates), Product and Tech (Guidelines, adopting the process). Wide and tall (phone) versions; builder `tools/flowchart/loc_chart.py`, lane helper `fm.lanes`. The old step-picker is gone.
- Hard parts are drafted only from what the page already says (two routes and one owner per step, Japanese banner wraps in the illustrative strings, guidelines make it stick). He approved the copy and pushed live.
- Hero board "The flow, at a glance" retouched in style B (4 Dec 2026): tops and bottoms aligned across the three columns, flags on the four markets, orthogonal grey connectors with a "feed in" chip, green connectors into Apply market, neutral note pills (the Applanga-or-Variables note now sits under the source column). Animation kept. Builder `tools/flowchart/lw_board.py`. Flag colours are real flag colours (intentional off-token hex, baseline updated for this page).
- Scan pass on sections 01 and 02 (4 Dec 2026, his note: full of text): shorter bubbles, team cards as compact rows, X-Y-Z shortened; the three Call cards now read tag, title, one how-line and a green outcome chip (the Why rows were dropped, the title carries it).
- Board height LocalizationAutomation 9400.

## Scan pass on other cases (5 Dec 2026; Onboarding, ShubhViva, DCV pushed live; MCL and FRP canvas and local only, NOT pushed)
Same pass as Localization: short lines, no repeats, merged sections, no empty grid cells. Facts and metrics kept.
- Onboarding: arc heading and repeated metric replaced by an "In short" line; journey hover texts and Call cards use tag + title + how-line + green outcome chip; duplicate Prototype section merged into the journey grid as a spanning card (fills the empty cells beside tile 7).
- ShubhViva: Decision chip dropped (same as Call 1); Call cards use the chip pattern; journey output panel fills its height; "Where AI sits" merged into "What I owned" (same points were said three times), with a link to SourcX. Market section left as is: every figure is sourced.
- Digital Charge Verification (canvas and local, not pushed): the "What we will watch after launch" targets were dropped from UAT "What comes next" because they repeat the ask's "What success looks like" (same three targets); roadmap kept. Research bubble line "So: hypotheses, flow, journey, insights" dropped (the rail below says it). Crit headings de-duplicated ("What the crits changed", "The loop"). Strategy card centred beside the scene; recommendation 7 spans the row.
- DCV design-section IA flow rebuilt in style B (`tools/flowchart/dcv_ia.py`): two soft lanes (happy path, not-mine path), screen pills with a small kicker, dashed optional/side screens, legend; fills the width, Enlarge toggle, no sideways scroll. `fm.py` gained optional `k` (kicker) and a `plain` kind; the page carries the extra `.fm-plain`, `.fm-kk`, `.fm-lane` CSS.
- Manage Credit Limit (canvas and local, not pushed): already tight, so only two repeats cut. The US test result card said "Reality said no." a third time, now "What the test measured."; the research row's "teaching, not blocking" (said again in the callout below) is now "A 35-day answer: keep the landing page." The +44% in the glance box stays because it carries "2× better than web", which appears nowhere else. Decision chips kept (a pattern across cases).
- Financial Relief Program (canvas and local, not pushed): "Where drop-off changed" rows got a "Less drop" / "More drop" verdict chip (the How it works row is More drop, warn tint) so the verdict reads before the numbers. Removed the repeated "+13%" and "Conversion rose from 13.1% to 14.9%" from the funnel header (the cards below say it). Plan page result line now "Both plans in one view." Arc line fixed: it said "plans page +14.9%", but 13.1% to 14.9% is core-step enrollment conversion, so it now reads "enrollment conversion · 13.1% to 14.9%". Funnel bar chart is horizontal bars at 560 px and below (the seven bar pairs were squashed and labels overlapped on phones); each bar carries `--w` for its width. Board height 13800.
- Canada Experience Gap (canvas and local, not pushed): push-back section's competitor review is now a slim full-width banner (title, dots, legend in one row) above two side-by-side conversation columns (Design, then Product), which removes the empty left half under the old card. "What we heard": call-recording transcript centred and its note pinned to the bottom, so no dead space under the shorter card. "What comes next": two balanced cards side by side (markets with larger 3x2 flags, track list in one column). Observe card dropped "It touched 0.2% of customers" (already in the ask, the approaches and the takeaways). Legend "4 to 5" no longer wraps on phones. Board height 11100. FLAG for Rakhesh: track item 4 "Fewer people hitting the decrease sheet by mistake" says nearly the same as item 1 "Accidental decreases"; kept both, his call.
- Financial Verification (canvas and local, not pushed): push-back scene now has the two option cards beside it (scene left, Option A and B stacked right) instead of an empty left half. Leaders' scene sits beside the three calls, now compact cards: title, the call, a muted "Why" line and a green outcome chip (was three repeated Why / The call / What it gives labels each). "What changed" rows align on a fixed label column. Result: dropped the "Being measured" section tag (the chip says it); "Not yet measured" chip sits under the text. Arc step 4 no longer repeats the result box: it reads "Live. Turnaround and completion to follow." (from the result text). Board height 11270.
- Next in order (needs his go-ahead): Plan It Promo Pricing.

## Open items
- Financial Verification: rebuilt 4 Dec 2026 (user flow whiteboard, three statement scenarios, three simplified web screens; canvas version 219, not pushed live). Open: his Drive photos are camera photos of a monitor with browser tabs, an internal project name and a bank-connect vendor name, so they are NOT used; ask for clean Figma exports if he wants the real screens shown. Which statement set applies to Business vs Customer stays hidden on purpose (he does not want it revealed, 4 Dec 2026); the page says only "depends on segment and review". Do not add the mapping.
- AI-behaviour case: facts needed from Rakhesh.
- Canada, Manage Credit Limit, ShubhViva: user flow, journey map and synthesis rows need his own material.
- Live About/hero still use the older portrait; the new Collaboration portrait is only in the résumé so far.
- Manage Credit Limit mobile tree connectors: built and on the canvas (version 217), committed, not pushed live yet.
- Done 4 Dec 2026: Bulk Payment Figma embed checked on the live page (loads after a few seconds, grey while loading, Open in Figma link works). Word résumé rebuilt from `resume/data.py` (new tagline, designation, links) and an editable Claude Doc made; no old copies were found in the account.

## Canvas facts that bite
- The canvas editor's autosave can reset a board height to 8000. `tools/lint.py` flags it. Known heights: BulkPayment 9610, CanadaExperienceGap 11360, DesignSystemUsage 6610, DigitalChargeVerification 19680, FinancialReliefProgram 13900, FinancialVerification 11505, GenericMedicine 9140, GravityDeck 8650, LocalizationAutomation 9720, Main 16330, ManageCreditLimit 13540, MechanicalDesign 10930, Onboarding 7650, PaymentsMexico 10100, PlanItPromoPricing 11120, ShubhViva 14200, SourcX 8750, Work 8570.
- A canvas publish over a hand edit is refused and names the file to re-read; always read the latest first.
