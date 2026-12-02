# Exposure Calculator; methodology

Status: first real pass, live; revised 2026-12-02 for usability. Powers `calculator.html`'s two modes. Same discipline as the rest of this console: real data wherever possible, gaps labeled honestly, no invented precision.

## Usability pass (2026-12-02): three grounded precedents, not guesses

A convenience revision, researched rather than improvised, against three real precedents:

- **EcoVadis Vitals** (a real, quick supplier self-assessment questionnaire) activates or deactivates specific criteria based on a company's own profile (sector, size, geography). Company mode now does the same: ticking a jurisdiction checkbox shows only the pillar questions that jurisdiction actually gates, instead of showing all 5 and banding the rest "Not applicable" after the fact.
- **Nielsen Norman Group's calculator design guidelines** state plainly that a web calculator should never require a submit button; it should recompute live as the user changes any input. The "Calculate exposure band" button is gone; every control (role, ownership, jurisdiction, each pillar answer) recomputes the result immediately. Both result containers also carry `aria-live="polite"`, per the same guidelines, so the change is announced to screen readers without interrupting typing.
- **CDP's climate-disclosure platform** autosaves a respondent's progress and shows a running "N of M answered" indicator. This console has no accounts or backend, so the closest honest equivalent is used: `localStorage`, scoped to the visitor's own browser only, never synced or seen by anyone else; and a small progress line ("N of M applicable pillars answered") under the jurisdiction checkboxes.

Product mode also gained a live text filter above the category picker (type "milk" or "paper" to narrow the 73-category list instantly) and remembers the last category viewed, for the same reason: fewer clicks to get back to a result you already wanted.

## The premise

The rest of this console answers "what's changing" (Compliance Calendar, Legislative Forecast) and "who's exposed, as a static fact" (Retailer Risk's 14 real companies). The Exposure Calculator turns both into something you interact with: select a product category or describe a company, and get a result computed live from data already sourced elsewhere in this console. Neither mode adds a new invented score; both apply documented logic to data that was already real and cited before this page existed.

## Product mode

**Input:** one of the 73 grocery categories already in the Product Life Cycle Manifest (`data/raw/product_categories.json`, extracted once from `lifecycle.html`'s own store-plan markup; title, aisle, storage type).

**What happens:** the category's `lifecycle-data/<slug>.html` fragment; the same file the Life Cycle Manifest already lazy-fetches; is fetched and parsed client-side (`parseLifecycleFragment()` in `app.js`) for five fields that were already written into that fragment when the three life-cycle decks were built:

| Field | Extracted from |
|---|---|
| As-is hotspot | The as-is deck's `.hot` paragraph ("Main hotspot: ...") |
| To-be receipt | The to-be deck's `.hot` block ("Receipt: ...") |
| To-be sign-off | The to-be deck's footer ("Sign-off: ...") |
| Primary circular loop | Whichever of Recover/Recycle/Redistribute/Reuse-refill is rendered filled (`fill="#1B7F79"`) in the circular deck's ring SVG |
| Leak to close | The circular deck's `.leak` block |

No new content is authored here; the calculator reads fields that already existed in the fragment and were previously only visible by scrolling the diagram itself.

**The commodity match, separately:** `data/raw/product_commodity_exposure.csv` is a new, small (7-row) editorial mapping from category → one of the 9 commodities already in `ingredient_exposure.csv`, built by matching category names to commodities, not by auditing any retailer's actual ingredient list. Three rows are direct name matches (beef/lamb/pork → Cattle & leather; tea/coffee → Coffee; paper goods → Wood fibre & pulp) and are marked `confidence: real`. Four rows are editorial judgment calls (plant-based dairy and meat-free → Soy; nappies/wipes and feminine care → Cotton, both citing `ingredient_exposure.csv`'s own "(textiles/wipes)" scope note) and are marked `confidence: estimated`, each with an explicit caveat that it's illustrative, not a confirmed ingredient audit. The other 66 categories have no row at all; the calculator says so directly ("No commodity driver currently tracked for this category"), rather than silently looking complete.

## Company mode

**Input:** role (brand owner / retailer / both), ownership type (context only; see below), a jurisdiction footprint (EU/UK/US-Federal/US-California, checkboxes), and a Yes/No/Unknown answer against one question per pillar.

**The five pillars, and which regulations gate each one**, are exactly the ones already defined in `docs/rating_methodology.md`:

| Pillar | Regulations (by `regulation_id`) | Gating jurisdiction(s) |
|---|---|---|
| Climate & Emissions Disclosure | CSRD, SEC Climate Rule, SB253, SB261 | EU, US-Federal, US-California |
| Deforestation & Sourcing | EUDR | EU |
| Packaging & Waste | PPWR, UK pEPR, UK Plastic Tax | EU, UK |
| Supply-Chain Human Rights | CSDDD | EU |
| Green Claims Integrity | EmpCo, EU Green Claims, FTC Green Guides | EU, US-Federal |

A pillar is **applicable** only if at least one of its gating jurisdictions is checked; otherwise it's banded **Not applicable** rather than guessed at. This generalizes `rating_methodology.md`'s "Layer 1: regulatory exposure/readiness" to any company, not only the 14 already in `retailer_risk_assessment.csv`.

**Banding**, applicable pillars only:
- Answer **Yes** → **Leading** (confidence tag: `self-declared`)
- Answer **Unknown** → **Developing** (confidence tag: `regulatory-exposure-only`)
- Answer **No** → **Exposed** (confidence tag: `regulatory-exposure-only`)

**Overall band** is the worst (most exposed) band among applicable pillars; the same "report to the weakest link" convention used informally when reading the Retailer Risk page's own rankings, now made explicit and computed.

**Role-based primary/secondary, kept visible, not flattened:** climate applies to every role; deforestation and human rights are tagged "primary for your role" only for brand owners; packaging and green claims are tagged primary only for retailers; selecting "Both" marks every pillar primary. This directly carries forward `rating_methodology.md`'s own instruction: "the rating must keep this distinction visible rather than flattening every company into one undifferentiated score." Secondary pillars still count toward the overall band; the primary/secondary tag is informational, not a weighting that quietly discounts a real regulatory touchpoint.

**Ownership type is deliberately not scored.** It's shown on the result card for context, with a link to the Retailer Risk page, rather than folded into the band; scoring it would mean inventing a weighting (e.g. "private equity ownership subtracts N points") that isn't backed by anything in this repo. The 14 real companies' bands already show how ownership structure correlates with disclosure pressure in practice; this calculator doesn't try to re-derive that as a formula.

## What this explicitly is not

- **Not Phases 2–4 of `rating_methodology.md` completed.** This is Layer 1 only (regulatory exposure/readiness, self-declared). Layers 2 (disclosed metrics) and 3 (third-party benchmark citation) are not built; a "Yes" answer here is taken at face value, not verified against a real CSRD report or MSCI letter grade. The result card says this directly.
- **Not a certification.** Framed on the card itself as "independent analysis/opinion… not an authoritative certification"; the same framing `rating_methodology.md` already specified as a required mitigation before building anything company-facing.
- **Not a per-SKU ingredient audit.** The four `estimated`-confidence product-commodity rows are category-level editorial judgment, not a confirmed bill of materials for any real product.

## Honest gaps that remain

- The product-commodity mapping covers 7 of 73 categories. Extending it further would mean either real per-category ingredient research (a genuine data project) or more editorial judgment calls at declining confidence; worth revisiting if this graduates past prototype.
- The company calculator's Yes/No/Unknown questions are coarse by design (one question per pillar, not per regulation within it). A company exposed to only one of a pillar's several regulations still answers the same single question for that whole pillar.
- No validation exists against a real company's actual disclosures; this tool has not yet been run against one of the 14 real companies in `retailer_risk_assessment.csv` to sanity-check its output against their already-researched band. Worth doing as a next step.
