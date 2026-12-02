/*
 * ESG Meets CPG; frontend
 * Zero-dependency: fetches data/processed/esg_console_data.json (built by
 * data_pipeline.py) and renders it. No framework, no build step.
 */

function showError(message) {
  var banner = document.getElementById('error-banner');
  banner.textContent = message;
  banner.classList.remove('hidden');
}

function urgencyClass(days) {
  if (days === null) return 'normal';
  if (days < 0) return 'past';
  if (days <= 30) return 'urgent';
  if (days <= 180) return 'soon';
  return 'normal';
}

function fmtDays(days) {
  if (days === null) return 'undated';
  if (days < 0) return Math.abs(days) + 'd ago';
  if (days === 0) return 'today';
  return 'in ' + days + 'd';
}

function renderSummary(summary) {
  var el = document.getElementById('summary-strip');
  if (!el) return;
  var parts = [
    '<strong>' + summary.total_regulations + '</strong> regulations tracked',
    '<strong>' + summary.real_confidence_count + '/' + summary.total_regulations + '</strong> at real confidence'
  ];
  Object.keys(summary.by_jurisdiction).forEach(function (j) {
    parts.push('<strong>' + summary.by_jurisdiction[j] + '</strong> ' + j);
  });
  el.innerHTML = parts.map(function (p) { return '<span>' + p + '</span>'; }).join('');
}

var TRAJECTORY_GLYPH = {
  strengthening: '▲',   // ▲
  weakening: '▼',       // ▼
  rollback: '▼',        // ▼
  stable: '→',          // →
  stable_mixed: '→',    // →
  uncertain_gap: '?',
  not_researched: '?'
};

function trajectoryLine(r) {
  var glyph = TRAJECTORY_GLYPH[r.political_trajectory] || '?';
  var label = (r.political_trajectory || 'not researched').replace(/_/g, ' ');
  var lean = (r.political_lean || 'unresearched').replace(/_/g, ' ');
  return '<span class="traj-glyph">' + glyph + '</span> ' + label + ' &middot; ' + lean + ' control';
}

function renderCalendar(rows) {
  var el = document.getElementById('calendar-table');
  if (!el) return;
  el.innerHTML = rows.map(function (r) {
    var cls = urgencyClass(r.days_until_key_date);
    return '<div class="reg-row ' + cls + '">' +
      '<div class="reg-main">' +
        '<div class="reg-name">' + r.short_name + '</div>' +
        '<div class="reg-detail">' + r.official_title + '</div>' +
        '<span class="badge ' + r.date_status + '">' + r.date_status + ' &middot; ' + r.confidence + '</span>' +
        '<div class="reg-trajectory">' + trajectoryLine(r) + '</div>' +
      '</div>' +
      '<div class="reg-meta">' +
        '<div class="reg-days">' + fmtDays(r.days_until_key_date) + '</div>' +
        '<div>' + r.key_date + '</div>' +
        '<div>' + r.jurisdiction + '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function renderIngredients(rows) {
  var el = document.getElementById('ingredient-table');
  if (!el) return;
  el.innerHTML = rows.map(function (r) {
    return '<div class="ing-card">' +
      '<div class="ing-name">' + r.ingredient + '</div>' +
      '<div class="ing-driver">' + r.regulatory_driver + '</div>' +
      '<div class="ing-alt">' + r.alternative_approach + '</div>' +
    '</div>';
  }).join('');
}

function riskClass(band) {
  if (band === 'moderate') return 'warning';
  if (band === 'elevated' || band === 'highest') return 'critical';
  return 'good'; // lower, low_moderate
}

function riskLabel(band) {
  return band.replace(/_/g, '-');
}

function renderRiskSummary(rows) {
  var el = document.getElementById('risk-summary');
  if (!el) return;
  var counts = {};
  rows.forEach(function (r) {
    counts[r.risk_band] = (counts[r.risk_band] || 0) + 1;
  });
  var order = ['lower', 'low_moderate', 'moderate', 'elevated', 'highest'];
  el.innerHTML = order.filter(function (b) { return counts[b]; }).map(function (b) {
    return '<span><strong>' + counts[b] + '</strong> ' + riskLabel(b) + '</span>';
  }).join('');
}

function renderRisk(rows) {
  renderRiskSummary(rows);
  var el = document.getElementById('risk-table');
  if (!el) return;
  el.innerHTML = rows.map(function (r) {
    var cls = riskClass(r.risk_band);
    var pillars = r.primary_exposure_pillars.split(';').map(function (p) { return p.trim(); });
    return '<div class="risk-row ' + cls + '">' +
      '<div class="risk-main">' +
        '<div class="risk-name">#' + r.rank + ' &middot; ' + r.entity + '</div>' +
        '<div class="risk-detail">' + r.ownership_type.replace(/_/g, ' ') + ' &middot; ' + r.jurisdiction_footprint + '</div>' +
        '<div class="tag-row">' + pillars.map(function (p) { return '<span class="tag">' + p + '</span>'; }).join('') + '</div>' +
        '<div class="risk-evidence">' + r.key_evidence + '</div>' +
        '<div class="risk-actions">' +
          '<div><span class="risk-action-label">Short-term</span>' + r.short_term_action + '</div>' +
          '<div><span class="risk-action-label">Long-term</span>' + r.long_term_action + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="risk-meta">' +
        '<span class="badge ' + cls + '">' + riskLabel(r.risk_band) + '</span>' +
        '<div class="risk-source">' + r.source + '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function renderLandscape(rows) {
  var el = document.getElementById('landscape-table');
  if (!el) return;
  el.innerHTML = rows.map(function (r) {
    return '<div class="landscape-card">' +
      '<div class="landscape-head">' +
        '<span class="landscape-entity">' + r.entity + '</span>' +
        '<span class="landscape-role">' + r.jurisdiction + ' &middot; ' + r.role + '</span>' +
      '</div>' +
      '<div class="landscape-party">' + r.party_or_coalition + ' (' + r.lean.replace(/_/g, ' ') + ') &middot; in power since ' + r.in_power_since + '</div>' +
      '<div class="landscape-stance">' + r.key_stance + '</div>' +
    '</div>';
  }).join('');
}

function renderForecast(rows) {
  var el = document.getElementById('forecast-table');
  if (!el) return;
  el.innerHTML = rows.map(function (r) {
    var isGap = r.confidence === 'gap';
    var glyph = TRAJECTORY_GLYPH[r.trajectory] || '?';
    return '<div class="forecast-card' + (isGap ? ' gap' : '') + '">' +
      '<div class="forecast-head">' +
        '<span class="forecast-id">' + r.regulation_id + '</span>' +
        '<span class="forecast-trajectory">' + glyph + ' ' + r.trajectory.replace(/_/g, ' ') + ' &middot; ' + r.controlling_lean.replace(/_/g, ' ') + '</span>' +
      '</div>' +
      '<div class="forecast-actors">' + r.political_body + '; ' + r.key_actors + '</div>' +
      '<div class="forecast-evidence">' + r.evidence + '</div>' +
    '</div>';
  }).join('');
}

function renderRecommendations(rows) {
  var el = document.getElementById('recommendations-table');
  if (!el) return;
  el.innerHTML = rows.map(function (r) {
    var glyph = TRAJECTORY_GLYPH[r.trajectory] || '?';
    return '<div class="rec-card">' +
      '<div class="rec-head">' +
        '<span class="rec-id">' + r.regulation_id + '</span>' +
        '<span class="rec-trajectory">' + glyph + ' ' + r.trajectory.replace(/_/g, ' ') + '</span>' +
      '</div>' +
      '<div class="rec-text">' + r.strategic_recommendation + '</div>' +
    '</div>';
  }).join('');
}

function renderPackaging(rows) {
  var el = document.getElementById('packaging-table');
  if (!el) return;
  el.innerHTML = rows.map(function (r) {
    return '<div class="pkg-card">' +
      '<a href="' + r.access_url + '" target="_blank" rel="noopener">' + r.dataset_name + '</a>' +
      ' <span style="color:var(--muted-2);">(' + r.jurisdiction + ', ' + r.provider + ')</span>' +
      '<div class="pkg-notes">' + r.notes + '</div>' +
    '</div>';
  }).join('');
}

// Product Life Cycle Manifest: the store plan is the only list; clicking
// a category fills and reveals one shared panel below it with that
// category's three diagrams (~15KB, mostly inline SVG), fetched from its
// own file under lifecycle-data/ rather than shipped with the page.
function openLifecycleCategory(item) {
  var panel = document.getElementById('lifecycle-detail');
  var title = document.getElementById('lifecycle-detail-title');
  var body = document.getElementById('lifecycle-detail-body');
  if (!panel || !body) return;

  document.querySelectorAll('.shelf-item.active').forEach(function (el) {
    el.classList.remove('active');
  });
  item.classList.add('active');

  title.textContent = item.getAttribute('data-title');
  panel.hidden = false;
  var src = item.getAttribute('data-src');

  if (panel.dataset.loadedSrc === src) return;
  body.innerHTML = '<p class="lc-loading">Loading…</p>';
  fetch(src)
    .then(function (res) {
      if (!res.ok) throw new Error('Server responded ' + res.status);
      return res.text();
    })
    .then(function (html) {
      body.innerHTML = html;
      panel.dataset.loadedSrc = src;
      if (window.scaleSlideFrames) window.scaleSlideFrames(body);
    })
    .catch(function (err) {
      console.error(err);
      body.innerHTML = '<p class="lc-loading">Could not load this category; try reloading the page.</p>';
    });
}

// Exposure Calculator; Product mode. Reuses the same lifecycle-data/<slug>.html
// fragments the Life Cycle Manifest already fetches lazily (no new fetch
// mechanism), parsed client-side for the fields this card needs: the as-is
// hotspot, the to-be receipt + sign-off, and the circular deck's primary
// loop + leak-to-close line. Commodity matches come from the pipeline's
// product_exposure join (product_categories.json x product_commodity_exposure.csv).
var PRODUCT_CATEGORIES = [];

function renderProductSelect(categories) {
  var select = document.getElementById('product-select');
  if (!select) return;
  PRODUCT_CATEGORIES = categories;
  var byAisle = {};
  categories.forEach(function (c) {
    (byAisle[c.aisle] = byAisle[c.aisle] || []).push(c);
  });
  var html = '<option value="">Choose a category&hellip;</option>';
  Object.keys(byAisle).forEach(function (aisle) {
    html += '<optgroup label="' + aisle + '">';
    byAisle[aisle].forEach(function (c) {
      html += '<option value="' + c.slug + '">' + c.title + '</option>';
    });
    html += '</optgroup>';
  });
  select.innerHTML = html;
}

function parseLifecycleFragment(htmlText) {
  var doc = new DOMParser().parseFromString(htmlText, 'text/html');
  var sections = doc.querySelectorAll('section.lc');
  var asIs, tobe, circular;
  sections.forEach(function (s) {
    if (s.classList.contains('ce')) circular = s;
    else if (s.classList.contains('tb')) tobe = s;
    else asIs = s;
  });

  function textOf(el) { return el ? el.textContent.trim() : ''; }
  function afterLabel(text, label) {
    var i = text.indexOf(label);
    return i === -1 ? text : text.slice(i + label.length).trim();
  }

  var hotspot = afterLabel(textOf(asIs && asIs.querySelector('p.hot')), 'Main hotspot:');

  var receipt = '', signoff = '';
  if (tobe) {
    tobe.querySelectorAll('.hot p').forEach(function (p) {
      var t = textOf(p);
      if (t.indexOf('Receipt:') === 0) receipt = afterLabel(t, 'Receipt:');
    });
    var tobeFoot = textOf(tobe.querySelector('.foot p'));
    var si = tobeFoot.indexOf('Sign-off:');
    if (si !== -1) signoff = tobeFoot.slice(si + 'Sign-off:'.length).trim();
  }

  var loop = '', leak = '', loopOwner = '';
  if (circular) {
    var filledRect = circular.querySelector('svg.ring rect[fill="#1B7F79"]');
    var labelText = filledRect && filledRect.nextElementSibling;
    loop = labelText ? labelText.textContent.trim() : '';
    leak = afterLabel(textOf(circular.querySelector('.leak p')), 'Leak to close:');
    loopOwner = afterLabel(textOf(circular.querySelector('.foot p')), 'Loop owner:');
  }

  return { hotspot: hotspot, receipt: receipt, signoff: signoff, loop: loop, leak: leak, loopOwner: loopOwner };
}

function renderProductResult(category, fragment) {
  var el = document.getElementById('product-result');
  if (!el) return;

  var matches = category.commodity_matches || [];
  var matchesHtml = matches.length
    ? matches.map(function (m) {
        return '<div class="calc-match">' +
          '<div class="calc-match-head"><span class="calc-match-commodity">' + m.commodity + '</span>' +
          '<span class="tag">' + (m.regulation_id || '').replace(/,/g, ' + ') + '</span></div>' +
          '<div class="calc-match-basis">' + m.match_basis + '</div>' +
          (m.caveat ? '<div class="calc-match-caveat">' + m.caveat + '</div>' : '') +
        '</div>';
      }).join('')
    : '<p class="calc-no-match">No commodity driver currently tracked for this category in <code>ingredient_exposure.csv</code>.</p>';

  el.innerHTML =
    '<div class="calc-card">' +
      '<div class="calc-card-head">' +
        '<h3>' + category.title + '</h3>' +
        '<span class="tag">' + category.aisle + '</span>' +
        '<span class="tag">' + category.storage + '</span>' +
      '</div>' +
      '<div class="calc-card-row"><span class="calc-card-label">As-is hotspot</span>' + (fragment.hotspot || '&mdash;') + '</div>' +
      '<div class="calc-card-row"><span class="calc-card-label">To-be receipt</span>' + (fragment.receipt || '&mdash;') +
        (fragment.signoff ? ' <span class="calc-signoff">(sign-off: ' + fragment.signoff + ')</span>' : '') + '</div>' +
      '<div class="calc-card-row"><span class="calc-card-label">Primary circular loop</span>' + (fragment.loop || '&mdash;') + '</div>' +
      '<div class="calc-card-row"><span class="calc-card-label">Leak to close</span>' + (fragment.leak || '&mdash;') + '</div>' +
      '<div class="calc-commodity-block"><p class="calc-card-label">Regulatory commodity exposure</p>' + matchesHtml + '</div>' +
      '<p class="calc-card-link"><a href="lifecycle.html#' + category.slug + '">View full life cycle (as-is / to-be / circular) &rarr;</a></p>' +
    '</div>';
  el.hidden = false;
}

function initProductCalculator() {
  var select = document.getElementById('product-select');
  if (!select) return;
  select.addEventListener('change', function () {
    var slug = select.value;
    var result = document.getElementById('product-result');
    if (!slug) { result.hidden = true; return; }
    var category = PRODUCT_CATEGORIES.find(function (c) { return c.slug === slug; });
    if (!category) return;
    result.hidden = false;
    result.innerHTML = '<p class="lc-loading">Loading&hellip;</p>';
    fetch('lifecycle-data/' + slug + '.html')
      .then(function (res) {
        if (!res.ok) throw new Error('Server responded ' + res.status);
        return res.text();
      })
      .then(function (html) {
        renderProductResult(category, parseLifecycleFragment(html));
      })
      .catch(function (err) {
        console.error(err);
        result.innerHTML = '<p class="lc-loading">Could not load this category; try reloading the page.</p>';
      });
  });
}

// Exposure Calculator; Company mode. Generalizes docs/rating_methodology.md's
// documented 5-pillar, banded (not fabricated-precise) scoring to ANY
// company, not just the 14 already in retailer_risk_assessment.csv. Pillar
// applicability is derived from regulatory_calendar.csv's own jurisdiction
// field (same 4 jurisdiction values already used there); nothing here
// invents a new regulation->jurisdiction mapping.
var PILLARS = [
  { key: 'climate', label: 'Climate & Emissions Disclosure', regIds: 'CSRD, SEC Climate Rule, SB253, SB261',
    jurisdictions: ['EU', 'US-Federal', 'US-California'], primaryFor: ['brand_owner', 'retailer', 'both'],
    question: 'Have you publicly disclosed Scope 1-2 emissions (or an equivalent climate disclosure)?' },
  { key: 'deforestation', label: 'Deforestation & Sourcing', regIds: 'EUDR',
    jurisdictions: ['EU'], primaryFor: ['brand_owner', 'both'],
    question: 'Do you have a public deforestation-free sourcing/traceability programme for any EUDR-covered commodities you use?' },
  { key: 'packaging', label: 'Packaging & Waste', regIds: 'PPWR, UK pEPR, UK Plastic Tax',
    jurisdictions: ['EU', 'UK'], primaryFor: ['retailer', 'both'],
    question: 'Do you use ≥30% recycled content in your primary packaging, or have a published reduction target?' },
  { key: 'humanrights', label: 'Supply-Chain Human Rights', regIds: 'CSDDD',
    jurisdictions: ['EU'], primaryFor: ['brand_owner', 'both'],
    question: 'Do you conduct supply-chain human-rights due-diligence audits?' },
  { key: 'greenclaims', label: 'Green Claims Integrity', regIds: 'EmpCo, EU Green Claims, FTC Green Guides',
    jurisdictions: ['EU', 'US-Federal'], primaryFor: ['retailer', 'both'],
    question: 'Do you have a named review process for substantiating environmental marketing claims before publication?' }
];

var BAND_RANK = { exposed: 3, developing: 2, leading: 1 };
var BAND_LABEL = { leading: 'Leading', developing: 'Developing', exposed: 'Exposed', na: 'Not applicable' };

function renderPillarQuestions() {
  var el = document.getElementById('pillar-questions');
  if (!el) return;
  el.innerHTML = PILLARS.map(function (p) {
    return '<div class="calc-field">' +
      '<label class="calc-label">' + p.label + '</label>' +
      '<p class="calc-pillar-q">' + p.question + '</p>' +
      '<div class="calc-check-row">' +
        '<label><input type="radio" name="ans-' + p.key + '" value="yes"> Yes</label>' +
        '<label><input type="radio" name="ans-' + p.key + '" value="unknown" checked> Unknown</label>' +
        '<label><input type="radio" name="ans-' + p.key + '" value="no"> No</label>' +
      '</div>' +
    '</div>';
  }).join('');
}

function computeCompanyBands(role, jurisdictions, answers) {
  return PILLARS.map(function (p) {
    var applicable = p.jurisdictions.some(function (j) { return jurisdictions.indexOf(j) !== -1; });
    var isPrimary = p.primaryFor.indexOf(role) !== -1;
    if (!applicable) {
      return { pillar: p, band: 'na', confidence: null, isPrimary: isPrimary };
    }
    var ans = answers[p.key];
    var band = ans === 'yes' ? 'leading' : ans === 'no' ? 'exposed' : 'developing';
    var confidence = ans === 'yes' ? 'self-declared' : 'regulatory-exposure-only';
    return { pillar: p, band: band, confidence: confidence, isPrimary: isPrimary };
  });
}

function overallBand(pillarResults) {
  var applicable = pillarResults.filter(function (r) { return r.band !== 'na'; });
  if (!applicable.length) return 'na';
  var worst = applicable.reduce(function (acc, r) {
    return BAND_RANK[r.band] > BAND_RANK[acc.band] ? r : acc;
  });
  return worst.band;
}

function renderCompanyResult(name, role, pillarResults) {
  var el = document.getElementById('company-result');
  if (!el) return;
  var overall = overallBand(pillarResults);

  var rows = pillarResults.map(function (r) {
    var cls = r.band === 'na' ? 'na' : riskClass(r.band === 'leading' ? 'lower' : r.band === 'developing' ? 'moderate' : 'elevated');
    return '<div class="calc-pillar-row">' +
      '<div class="calc-pillar-main">' +
        '<div class="calc-pillar-name">' + r.pillar.label +
          (r.isPrimary ? ' <span class="tag">primary for your role</span>' : '') + '</div>' +
        '<div class="calc-pillar-regs">' + r.pillar.regIds + '</div>' +
      '</div>' +
      '<div class="calc-pillar-meta">' +
        '<span class="badge ' + cls + '">' + BAND_LABEL[r.band] + '</span>' +
        (r.confidence ? '<div class="calc-confidence">' + r.confidence + '</div>' : '') +
      '</div>' +
    '</div>';
  }).join('');

  var overallCls = overall === 'na' ? 'na' : riskClass(overall === 'leading' ? 'lower' : overall === 'developing' ? 'moderate' : 'elevated');

  el.innerHTML =
    '<div class="calc-card">' +
      '<div class="calc-card-head">' +
        '<h3>' + (name || 'Unnamed company') + '</h3>' +
        '<span class="badge ' + overallCls + '">Overall: ' + BAND_LABEL[overall] + '</span>' +
      '</div>' +
      '<p class="calc-card-note">Overall band is the worst (most exposed) band among pillars that apply to the selected jurisdiction footprint. Ownership type is shown for context only, not scored; see <a href="risk.html">Retailer Risk</a> for how ownership structure correlates with disclosure pressure for 14 real companies.</p>' +
      rows +
      '<p class="calc-card-note calc-disclaimer">Independent analysis/opinion built from the methodology in <code>docs/exposure_calculator_methodology.md</code>, generalizing <code>docs/rating_methodology.md</code>; not an authoritative certification, and not a substitute for real disclosed metrics or third-party benchmark scores (Phase 2 of that roadmap; Phases 3-4 not yet built).</p>' +
    '</div>';
  el.hidden = false;
}

function initCompanyCalculator() {
  renderPillarQuestions();
  var form = document.getElementById('company-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('co-name').value.trim();
    var role = document.getElementById('co-role').value;
    var jurisdictions = Array.prototype.slice.call(form.querySelectorAll('input[name="jurisdiction"]:checked')).map(function (i) { return i.value; });
    var answers = {};
    PILLARS.forEach(function (p) {
      var checked = form.querySelector('input[name="ans-' + p.key + '"]:checked');
      answers[p.key] = checked ? checked.value : 'unknown';
    });
    var results = computeCompanyBands(role, jurisdictions, answers);
    renderCompanyResult(name, role, results);
  });
}

function initCalculatorModes() {
  var productBtn = document.getElementById('mode-product');
  var companyBtn = document.getElementById('mode-company');
  var productPanel = document.getElementById('product-calc');
  var companyPanel = document.getElementById('company-calc');
  if (!productBtn || !companyBtn) return;

  function showMode(mode) {
    var isProduct = mode === 'product';
    productPanel.hidden = !isProduct;
    companyPanel.hidden = isProduct;
    productBtn.classList.toggle('active', isProduct);
    companyBtn.classList.toggle('active', !isProduct);
    productBtn.setAttribute('aria-selected', String(isProduct));
    companyBtn.setAttribute('aria-selected', String(!isProduct));
  }

  productBtn.addEventListener('click', function () { showMode('product'); });
  companyBtn.addEventListener('click', function () { showMode('company'); });

  initProductCalculator();
  initCompanyCalculator();
}

function initLifecycleToggle() {
  var plan = document.querySelector('.store-plan');
  if (plan) {
    plan.addEventListener('click', function (e) {
      var item = e.target.closest('.shelf-item');
      if (!item) return;
      openLifecycleCategory(item);
    });
  }

  var closeBtn = document.getElementById('lifecycle-detail-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      document.getElementById('lifecycle-detail').hidden = true;
      document.querySelectorAll('.shelf-item.active').forEach(function (el) {
        el.classList.remove('active');
      });
    });
  }

  if (location.hash) {
    var slug = location.hash.replace(/^#(cat-)?/, '');
    var match = document.querySelector('.shelf-item[data-slug="' + slug + '"]');
    if (match) openLifecycleCategory(match);
  }
}

async function load() {
  try {
    var res = await fetch('data/processed/esg_console_data.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('Server responded ' + res.status);
    var data = await res.json();
    renderSummary(data.summary);
    renderRecommendations(data.legislative_forecast);
    renderCalendar(data.regulatory_calendar);
    renderIngredients(data.ingredient_exposure);
    renderPackaging(data.packaging_data_sources);
    renderRisk(data.retailer_risk_assessment);
    renderLandscape(data.political_landscape);
    renderForecast(data.legislative_forecast);
    renderProductSelect(data.product_exposure);
    document.getElementById('sync-time').textContent = 'Synced ' + data.last_updated;
  } catch (err) {
    console.error(err);
    showError('Could not load esg_console_data.json. Run `python3 data_pipeline.py`, then serve this folder, and reload.');
  }
}

initLifecycleToggle();
initCalculatorModes();
load();
