# Sheersh's ESG Console

An ESG regulatory intelligence console for consumer packaged goods (CPG); tracking what's changing across EU/UK/US ESG regulation, predicting which regimes apply to a given company, and recommending real alternative-sourcing approaches for exposed ingredients/materials.

Modeled on the same discipline as the [Frozen Dessert Market Console](https://github.com/sheersh-star/frozen_market_stage1): real, cited data wherever possible; gaps labeled honestly rather than guessed at; self-updating where the underlying source allows it.

## Origin

Built from `CPG_ESG_Regulatory_Briefing.pdf` + `CPG_ESG_Regulatory_Briefing_Presenter_Guide.docx`; a September 2026 internal briefing covering EUDR, CSRD/CSDDD, PPWR/UK pEPR/Plastic Tax, US federal-vs-California divergence, and green-claims rules (EmpCo/FTC Green Guides).

## Structure

```
data_pipeline.py            Reads data/raw/*.csv, writes data/processed/esg_console_data.json
refresh_live_sources.sh     Live-pull commands to run yourself (this sandbox has no network access)
index.html, calendar.html, ingredients.html, packaging.html, lifecycle.html,
calculator.html, risk.html, forecast.html
                             Zero-dependency static frontend, one page per section
styles.css / app.js         Shared stylesheet and script across all pages
deck.css / deck-tobe.css / deck-circular.css / slide-scale.js
                             The as-is, to-be and circular-economy Product Life Cycle decks' own
                             styling (unmodified except for scoping/hiding speaker notes) and the
                             scale-to-fit script for their embedded slides; see
                             docs/product_lifecycle_methodology.md
lifecycle-data/              73 fragments (<slug>.html), one per category; each category's three
                             diagrams, fetched into a single shared panel on click rather than
                             shipped with the page (keeps it under 25KB instead of over 1MB); also
                             re-fetched and parsed client-side by calculator.html's Product mode
data/raw/                   Source data, one file per dataset
  regulatory_calendar.csv       20 rows / 12 regulations, key dates, status, confidence, source
  ingredient_exposure.csv       9 ingredients/materials → regulatory driver → alternative sourcing
  packaging_data_sources.csv    4 real UK packaging datasets (NPWD, Producer Register, WRAP)
  retailer_risk_assessment.csv  14 real grocery/delivery entities ranked least-to-most likely to face
                                 regulatory/ESG legal action, with short/long-term recommendations
  political_landscape.csv       7 real political entities (who controls what, US/UK/EU) and their stance
  legislative_forecast.csv      12 rows, one per regulation; trajectory (strengthening/weakening/
                                 rollback/stable/gap) joined onto regulatory_calendar.csv by regulation_id,
                                 plus a strategic_recommendation column surfaced at the top of the
                                 Compliance Calendar tab
  product_categories.json       73 grocery categories (title/aisle/storage), extracted once from
                                 lifecycle.html's own store-plan markup; powers the Exposure
                                 Calculator's Product mode category picker
  product_commodity_exposure.csv  7-row editorial mapping from grocery category -> one of the 9
                                 commodities in ingredient_exposure.csv; see
                                 docs/exposure_calculator_methodology.md for match-basis/confidence
data/processed/
  esg_console_data.json       Pipeline output; regenerate with `python3 data_pipeline.py`
docs/
  data_sources.md                    What's collected, what's resolved, what's still a genuine gap
  rating_methodology.md              Methodology for the retailer/company ESG rating; Phase 2 live
  exposure_calculator_methodology.md   calculator.html's Product + Company modes: exactly what each
                                        computes, from what, and what it explicitly doesn't claim
  retailer_risk_assessment.md        Reasoning + solutions behind the retailer risk ranking
  legislative_forecast_methodology.md  Who controls what, and which way each regulation is trending
  product_lifecycle_methodology.md     The as-is/to-be Life Cycle Manifest: what it is and isn't (illustrative, not supplier data)
```

The Product Life Cycle Manifest (`lifecycle.html`) is not pipeline-driven like the other pages; its 73 categories' diagrams are embedded as static HTML directly from three separate Claude Slides decks (as-is, to-be, and circular economy), not generated from a CSV, since the content is markup (swim-lane and loop diagrams with SVG connector arrows), not tabular data.

## Status

Live at https://sheersh-star.github.io/ESG-meets-CPG/, deployed via the GitHub Actions workflow in `.github/workflows/pages.yml` on every push to `main` (Netlify was the original host; discontinued in favor of GitHub Pages). `data_pipeline.py` runs and produces real structured JSON from the raw CSVs (19/20 regulatory-calendar rows at "real" confidence; the one "estimated" row is the EU Green Claims Directive's projected withdrawal-effective date, not yet formally confirmed). See `docs/data_sources.md` for exactly what's verified, what's still only sourced to the original briefing deck, and what's a genuine data gap (RSPO has no open API, company financial data for exposure-prediction isn't wired in yet).

`docs/rating_methodology.md` and `docs/retailer_risk_assessment.md` cover the company-level ESG rating layer; a real 14-entity risk ranking exists in `data/raw/retailer_risk_assessment.csv`, wired into the pipeline and surfaced in the frontend. `calculator.html` generalizes that same layer-1 (regulatory-exposure) logic into an interactive tool, live as of 2026-12-02: select any of the 73 grocery categories for a regulatory/life-cycle profile, or describe any company (not just the 14 above) for a banded exposure rating; see `docs/exposure_calculator_methodology.md`.

`docs/legislative_forecast_methodology.md` covers the legislative layer: no live APIs, everything hand-researched; who currently controls each relevant legislative/regulatory body (`political_landscape.csv`) and which direction each of the 12 tracked regulations is actually trending as a result (`legislative_forecast.csv`, joined onto the compliance calendar by `regulation_id`). All 12 regulations now have a researched trajectory (a second research pass closed the 4 that were originally flagged as gaps: PPWR, EU Green Claims, EmpCo, FTC Green Guides).

`docs/product_lifecycle_methodology.md` covers the newest layer: 73 categories, each carrying the as-is, to-be and circular-economy views of its own life cycle, verbatim from the three decks they were authored in; lazy-loaded from `lifecycle-data/` so the page itself stays light.
