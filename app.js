// Marble Cost — Multi-Page Architectural Stone App (Zero-build Cloudflare Pages / Workers ready)
const CONTACT_CONFIG = {
  email: 'info@marblecost.com',
  whatsappNumber: '8618702620038',
  formspreeEndpoint: 'https://formspree.io/f/mgayweko'
};

async function submitToFormspree(formEl, statusEl, submitBtn, defaultBtnText) {
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  statusEl.style.display = 'none';

  try {
    const formData = new FormData(formEl);
    const res = await fetch(CONTACT_CONFIG.formspreeEndpoint, {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' }
    });
    if (res.ok) {
      statusEl.style.display = 'block';
      statusEl.style.background = '#EAF5EC';
      statusEl.style.color = '#1D5E2A';
      statusEl.style.border = '1px solid #B7DFC0';
      statusEl.textContent = '✓ Inquiry received! Our Shuitou team will send live slab photos & exact FOB/CIF pricing to your email within 12 hours.';
      formEl.reset();
    } else {
      throw new Error('Submission failed');
    }
  } catch (err) {
    statusEl.style.display = 'block';
    statusEl.style.background = '#FDECEC';
    statusEl.style.color = '#9B1C1C';
    statusEl.style.border = '1px solid #F5B7B7';
    statusEl.textContent = 'Could not submit form automatically. Please email info@marblecost.com or click WhatsApp directly.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = defaultBtnText;
  }
}

const PAGE_SIZE = 24;

let allProducts = [];
let pricingData = null;
let filteredProducts = [];
let visibleCount = PAGE_SIZE;
let currentStone = null;
let allBlogPosts = [];

const state = {
  category: 'All',
  color: 'all',
  origin: 'all',
  stars: 'all',
  search: '',
  onlyRendered: false,
  onlyBacklit: false,
  onlyBookmatch: false
};

function getSwatchGradient(colorFamily = '', category = '') {
  const c = (colorFamily + ' ' + category).toLowerCase();
  if (c.includes('burgundy') || c.includes('viola') || c.includes('wine') || c.includes('red') || c.includes('terracotta')) {
    return 'linear-gradient(135deg, #F2EBE4 0%, #7A3244 48%, #3B1822 100%)';
  }
  if (c.includes('pink') || c.includes('rose') || c.includes('blush')) {
    return 'linear-gradient(135deg, #F7DDE0 0%, #DFA8B2 52%, #B57582 100%)';
  }
  if (c.includes('emerald') || c.includes('green') || c.includes('jade') || c.includes('mint') || c.includes('turquoise')) {
    return 'linear-gradient(135deg, #2D5A47 0%, #19382C 55%, #8BA89A 100%)';
  }
  if (c.includes('blue') || c.includes('cobalt') || c.includes('lagoon')) {
    return 'linear-gradient(135deg, #294B6E 0%, #5B84A6 50%, #DCE5EC 100%)';
  }
  if (c.includes('black') || c.includes('charcoal') || c.includes('espresso') || c.includes('jet')) {
    return 'linear-gradient(135deg, #1E1D1B 0%, #34312C 55%, #B8965E 100%)';
  }
  if (c.includes('gold') || c.includes('amber') || c.includes('honey') || c.includes('cream') || c.includes('beige') || c.includes('sand') || c.includes('ivory')) {
    return 'linear-gradient(135deg, #F3ECE0 0%, #D9C8AE 55%, #A9906F 100%)';
  }
  if (c.includes('grey') || c.includes('gray') || c.includes('silver') || c.includes('taupe') || c.includes('slate')) {
    return 'linear-gradient(135deg, #7C7D7E 0%, #525355 55%, #B8B5B0 100%)';
  }
  if (c.includes('purple') || c.includes('violet') || c.includes('amethyst')) {
    return 'linear-gradient(135deg, #5A456A 0%, #342542 55%, #A995B8 100%)';
  }
  return 'linear-gradient(135deg, #F6F4EF 0%, #DDD8CE 55%, #B7B0A4 100%)';
}

function resolveImagePath(path) {
  if (!path) return '';
  if (path.startsWith('/images/')) return 'public' + path;
  return path;
}

function buildStoneCardHTML(p) {
  const isReady = p.image_status === 'ready';
  const mediaHtml = isReady
    ? `<img src="${resolveImagePath(p.slab_image)}" alt="${p.name} natural stone slab" loading="lazy" />`
    : `<div class="swatch-placeholder" style="background:${getSwatchGradient(p.color_family, p.category)};">
         <span class="swatch-tag">Live Slab Photos Upon Inquiry</span>
       </div>`;

  const rightBadge = p.backlit_capable
    ? `<span class="feature-badge">Backlit</span>`
    : (isReady ? `<span class="feature-badge">HD Slab + Render</span>` : '');

  return `
    <a class="stone-card" href="stone.html?slug=${encodeURIComponent(p.slug)}" style="text-decoration:none; color:inherit;">
      <div class="card-media">
        <div class="badge-row">
          <span class="cat-badge">${p.category}</span>
          ${rightBadge}
        </div>
        ${mediaHtml}
      </div>
      <div class="card-body">
        <div class="card-top">
          <span class="sku-code">${p.sku} · ${p.origin}</span>
          <span class="star-rating" title="FOB Xiamen Price Tier">${p.price_symbol}</span>
        </div>
        <h3 class="stone-name">${p.name}</h3>
        <div class="stone-meta">${p.color_family} · ${p.vein_style}</div>
        <div class="card-footer">
          <span style="color:var(--text-muted);">18 / 20 / 30mm</span>
          <span class="card-cta">View Details →</span>
        </div>
      </div>
    </a>
  `;
}

function buildProjectCardHTML(pr) {
  return `
    <article class="project-card">
      <div class="project-img-wrap">
        <img src="${pr.image}" alt="${pr.title}" loading="lazy" />
      </div>
      <div class="project-body">
        <div class="project-loc">${pr.location} · ${pr.area_sqm}</div>
        <h3>${pr.title}</h3>
        <p>${pr.summary}</p>
        <div class="project-specs">
          <span>${pr.stones_used.join(', ')}</span>
          <strong style="color:var(--gold-dark);">${pr.finish}</strong>
        </div>
      </div>
    </article>
  `;
}

function buildJournalCardHTML(post) {
  return `
    <a class="journal-card" href="${post.url}">
      <img class="journal-cover" src="${post.cover}" alt="${post.title}" loading="lazy" />
      <div class="journal-body">
        <div class="journal-meta">${post.category} · ${post.date} · ${post.read_time}</div>
        <h3>${post.title}</h3>
        <p>${post.excerpt}</p>
        <div style="margin-top:auto; font-size:12px; font-weight:600; color:var(--gold-dark);">Read Article →</div>
      </div>
    </a>
  `;
}

async function init() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const page = document.body.getAttribute('data-page') || 'home';

  if (page === 'home') await initHomePage();
  else if (page === 'collection') await initCollectionPage();
  else if (page === 'stone') await initStoneDetailPage();
  else if (page === 'projects') await initProjectsPage();
  else if (page === 'blog') await initBlogPage();
  else if (page === 'contact') initContactPage();
}

async function initHomePage() {
  const [prodRes, projRes, blogRes] = await Promise.all([
    fetch('data/products.json'),
    fetch('data/projects.json'),
    fetch('data/blog.json')
  ]);
  const products = await prodRes.json();
  const projects = await projRes.json();
  const posts = await blogRes.json();

  // Show top 6 flagship slabs (ready renders first)
  products.sort((a, b) => (b.image_status === 'ready' ? 1 : 0) - (a.image_status === 'ready' ? 1 : 0));
  const featured = products.slice(0, 6);
  const fGrid = document.getElementById('home-featured-grid');
  if (fGrid) fGrid.innerHTML = featured.map(buildStoneCardHTML).join('');

  const pGrid = document.getElementById('home-projects-grid');
  if (pGrid) pGrid.innerHTML = projects.slice(0, 3).map(buildProjectCardHTML).join('');

  const jGrid = document.getElementById('home-journal-grid');
  if (jGrid) jGrid.innerHTML = posts.slice(0, 3).map(buildJournalCardHTML).join('');
}

async function initCollectionPage() {
  const [prodRes, priceRes] = await Promise.all([
    fetch('data/products.json'),
    fetch('data/pricing_tiers.json')
  ]);
  allProducts = await prodRes.json();
  pricingData = await priceRes.json();

  allProducts.sort((a, b) => {
    const aReady = a.image_status === 'ready' ? 1 : 0;
    const bReady = b.image_status === 'ready' ? 1 : 0;
    if (bReady !== aReady) return bReady - aReady;
    return b.price_stars - a.price_stars;
  });

  // Read URL query params (?cat=...&stars=...)
  const params = new URLSearchParams(window.location.search);
  if (params.get('cat')) state.category = params.get('cat');
  if (params.get('stars')) {
    state.stars = params.get('stars');
    const sf = document.getElementById('star-filter');
    if (sf) sf.value = state.stars;
  }

  renderPricingTiers();
  renderCategoryTabs();
  bindCollectionEvents();
  applyFilters();
}

function renderPricingTiers() {
  const grid = document.getElementById('pricing-grid');
  if (!grid || !pricingData) return;

  grid.innerHTML = pricingData.tiers.map(t => `
    <div class="tier-card" data-stars="${t.stars}">
      <div class="tier-stars">${t.symbol}</div>
      <div class="tier-label">${t.label}</div>
      <div class="tier-range">${t.range_usd_sqft}</div>
      <div class="tier-range-sqm">${t.range_usd_sqm}</div>
      <div class="tier-examples">${t.typical_stones}</div>
    </div>
  `).join('');

  grid.querySelectorAll('.tier-card').forEach(card => {
    card.addEventListener('click', () => {
      state.stars = card.getAttribute('data-stars');
      document.getElementById('star-filter').value = state.stars;
      visibleCount = PAGE_SIZE;
      applyFilters();
      document.getElementById('catalog-grid').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderCategoryTabs() {
  const counts = { All: allProducts.length };
  allProducts.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });
  const order = ['All', 'Luxury Stone', 'Natural Quartzite', 'Marble', 'Limestone & Travertine', 'Onyx & Backlit'];
  const container = document.getElementById('category-tabs');
  if (!container) return;

  container.innerHTML = order
    .filter(cat => counts[cat])
    .map(cat => `
      <button type="button" class="tab-btn ${cat === state.category ? 'active' : ''}" data-cat="${cat}">
        ${cat} (${counts[cat]})
      </button>
    `).join('');

  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.category = btn.getAttribute('data-cat');
      container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      visibleCount = PAGE_SIZE;
      applyFilters();
    });
  });
}

function bindCollectionEvents() {
  document.getElementById('search-input')?.addEventListener('input', e => {
    state.search = e.target.value.trim().toLowerCase();
    visibleCount = PAGE_SIZE;
    applyFilters();
  });

  document.getElementById('color-filter')?.addEventListener('change', e => {
    state.color = e.target.value;
    visibleCount = PAGE_SIZE;
    applyFilters();
  });

  document.getElementById('origin-filter')?.addEventListener('change', e => {
    state.origin = e.target.value;
    visibleCount = PAGE_SIZE;
    applyFilters();
  });

  document.getElementById('star-filter')?.addEventListener('change', e => {
    state.stars = e.target.value;
    visibleCount = PAGE_SIZE;
    applyFilters();
  });

  const toggleBind = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', () => {
      state[key] = !state[key];
      el.classList.toggle('active', state[key]);
      visibleCount = PAGE_SIZE;
      applyFilters();
    });
  };
  toggleBind('toggle-rendered', 'onlyRendered');
  toggleBind('toggle-backlit', 'onlyBacklit');
  toggleBind('toggle-bookmatch', 'onlyBookmatch');

  document.getElementById('load-more-btn')?.addEventListener('click', () => {
    visibleCount += PAGE_SIZE;
    renderCatalog();
  });
}

function applyFilters() {
  filteredProducts = allProducts.filter(p => {
    if (state.category !== 'All' && p.category !== state.category) return false;
    if (state.color !== 'all' && p.color_group !== state.color) return false;
    if (state.origin !== 'all' && (p.origin_group || p.origin) !== state.origin) return false;
    if (state.stars !== 'all' && String(p.price_stars) !== state.stars) return false;
    if (state.onlyRendered && p.image_status !== 'ready') return false;
    if (state.onlyBacklit && !p.backlit_capable) return false;
    if (state.onlyBookmatch && !p.bookmatch_available) return false;
    if (state.search) {
      const hay = `${p.name} ${p.sku} ${p.category} ${p.origin} ${p.color_group || ''} ${p.color_family} ${p.vein_style}`.toLowerCase();
      if (!hay.includes(state.search)) return false;
    }
    return true;
  });

  const rc = document.getElementById('results-count');
  if (rc) rc.textContent = `Showing ${Math.min(visibleCount, filteredProducts.length)} of ${filteredProducts.length} natural stone varieties`;
  renderCatalog();
}

function renderCatalog() {
  const grid = document.getElementById('catalog-grid');
  if (!grid) return;
  const slice = filteredProducts.slice(0, visibleCount);

  if (slice.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--text-secondary);">No stones match your current filters.</div>`;
    document.getElementById('load-more-btn').style.display = 'none';
    return;
  }

  grid.innerHTML = slice.map(buildStoneCardHTML).join('');
  const loadBtn = document.getElementById('load-more-btn');
  if (visibleCount < filteredProducts.length) {
    loadBtn.style.display = 'inline-flex';
    loadBtn.textContent = `Load More (${filteredProducts.length - visibleCount} remaining)`;
  } else {
    loadBtn.style.display = 'none';
  }
}

async function initStoneDetailPage() {
  const [prodRes, priceRes] = await Promise.all([
    fetch('data/products.json'),
    fetch('data/pricing_tiers.json')
  ]);
  allProducts = await prodRes.json();
  pricingData = await priceRes.json();

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const sku = params.get('sku');
  currentStone = allProducts.find(p => (slug && p.slug === slug) || (sku && p.sku === sku)) || allProducts[0];

  document.title = `${currentStone.name} (${currentStone.sku}) — FOB Quote & Specs | Marble Cost`;
  document.getElementById('bc-name').textContent = currentStone.name;
  document.getElementById('d-sku').textContent = `${currentStone.sku} · ${currentStone.origin}`;
  document.getElementById('d-cat').textContent = currentStone.category;
  document.getElementById('d-name').textContent = currentStone.name;
  document.getElementById('d-stars').textContent = currentStone.price_symbol;

  const tier = pricingData.tiers.find(t => t.stars === currentStone.price_stars);
  if (tier) {
    document.getElementById('d-range').textContent = tier.range_usd_sqft;
    document.getElementById('d-range-sub').textContent = `${tier.range_usd_sqm} · ${tier.label}`;
  }

  document.getElementById('d-specs').innerHTML = `
    <div class="spec-item"><span>Origin</span>${currentStone.origin}</div>
    <div class="spec-item"><span>Color Palette</span>${currentStone.color_family}</div>
    <div class="spec-item"><span>Vein Movement</span>${currentStone.vein_style}</div>
    <div class="spec-item"><span>Finishes</span>${(currentStone.recommended_finishes || []).join(', ')}</div>
    <div class="spec-item"><span>Bookmatch</span>${currentStone.bookmatch_available ? 'Available (Mirror Match)' : 'Standard Sequential'}</div>
    <div class="spec-item"><span>Backlit Capable</span>${currentStone.backlit_capable ? 'Yes (Translucent)' : 'No'}</div>
    <div class="spec-item" style="grid-column:1/-1;"><span>Recommended Applications</span>${(currentStone.applications || []).join(' · ')}</div>
  `;

  const mainBox = document.getElementById('detail-gallery-main');
  const thumbsBox = document.getElementById('detail-thumbs');
  if (currentStone.image_status === 'ready') {
    const views = [{ label: 'Studio Slab View', src: resolveImagePath(currentStone.slab_image) }];
    (currentStone.scene_images || []).forEach((s, idx) => {
      views.push({ label: `Interior Application ${idx + 1}`, src: resolveImagePath(s) });
    });
    const showView = (i) => {
      mainBox.innerHTML = `<img src="${views[i].src}" alt="${currentStone.name}" />`;
      thumbsBox.querySelectorAll('.detail-thumb-btn').forEach((b, idx) => b.classList.toggle('active', idx === i));
    };
    thumbsBox.innerHTML = views.map((v, i) => `<button type="button" class="detail-thumb-btn ${i === 0 ? 'active' : ''}" data-i="${i}">${v.label}</button>`).join('');
    thumbsBox.querySelectorAll('.detail-thumb-btn').forEach(btn => {
      btn.addEventListener('click', () => showView(Number(btn.getAttribute('data-i'))));
    });
    showView(0);
  } else {
    mainBox.innerHTML = `
      <div class="swatch-placeholder" style="height:100%; background:${getSwatchGradient(currentStone.color_family, currentStone.category)};">
        <span class="swatch-tag">HD Studio Slab &amp; Interior Render In Production — Request Live Shuitou Batch Photos</span>
      </div>`;
    thumbsBox.innerHTML = `<span style="font-size:13px; color:var(--text-secondary);">Live sequential slab photos &amp; videos sent immediately via WhatsApp or Email.</span>`;
  }

  document.getElementById('inq-stone-name').value = currentStone.name;
  document.getElementById('inq-stone-sku').value = currentStone.sku;
  document.getElementById('inq-stone-cat').value = `${currentStone.category} (${currentStone.price_symbol})`;

  const stoneForm = document.getElementById('stone-quote-form');
  if (stoneForm) {
    stoneForm.addEventListener('submit', e => {
      e.preventDefault();
      submitToFormspree(
        stoneForm,
        document.getElementById('stone-form-status'),
        document.getElementById('btn-submit-stone-form'),
        'Submit Quote Request'
      );
    });
  }

  document.getElementById('btn-whatsapp-inq')?.addEventListener('click', () => sendStoneInquiry('whatsapp'));

  // Related stones
  const related = allProducts
    .filter(p => p.category === currentStone.category && p.sku !== currentStone.sku)
    .sort((a, b) => (b.image_status === 'ready' ? 1 : 0) - (a.image_status === 'ready' ? 1 : 0))
    .slice(0, 4);
  const rGrid = document.getElementById('related-grid');
  if (rGrid) rGrid.innerHTML = related.map(buildStoneCardHTML).join('');
}

function sendStoneInquiry(channel) {
  if (!currentStone) return;
  const orderType = document.getElementById('inq-order-type')?.value || 'Wholesale Full Slabs';
  const thickness = document.getElementById('inq-thickness')?.value || '20mm';
  const finish = document.getElementById('inq-finish')?.value || 'Polished';
  const qty = document.getElementById('inq-qty')?.value || 'To be confirmed';
  const dest = document.getElementById('inq-dest')?.value || 'Not specified';

  const msg = `Hello Marble Cost (Shuitou),\nI would like to request live slab photos and an exact FOB/CIF quote:\n- Stone: ${currentStone.name} (${currentStone.sku})\n- Category: ${currentStone.category} (${currentStone.price_symbol})\n- Service: ${orderType}\n- Thickness: ${thickness}\n- Finish: ${finish}\n- Estimated Quantity: ${qty}\n- Destination: ${dest}`;

  if (channel === 'whatsapp') {
    window.open(`https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
  } else if (channel === 'email') {
    const subj = `Quote Inquiry: ${currentStone.name} (${currentStone.sku})`;
    window.location.href = `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
  } else {
    navigator.clipboard.writeText(msg).then(() => {
      const btn = document.getElementById('btn-copy-inq');
      btn.textContent = '✓ Copied!';
      setTimeout(() => { btn.textContent = 'Copy Inquiry'; }, 1800);
    });
  }
}

async function initProjectsPage() {
  const res = await fetch('data/projects.json');
  const projects = await res.json();
  const grid = document.getElementById('projects-grid');
  if (grid) grid.innerHTML = projects.map(buildProjectCardHTML).join('');
}

async function initBlogPage() {
  const res = await fetch('data/blog.json');
  allBlogPosts = await res.json();
  const render = (cat) => {
    const list = cat === 'All' ? allBlogPosts : allBlogPosts.filter(p => p.category === cat);
    document.getElementById('journal-grid').innerHTML = list.map(buildJournalCardHTML).join('');
  };
  render('All');
  document.querySelectorAll('#blog-filter-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#blog-filter-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render(btn.getAttribute('data-bcat'));
    });
  });
}

function initContactPage() {
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      submitToFormspree(
        contactForm,
        document.getElementById('contact-form-status'),
        document.getElementById('c-submit-btn'),
        'Submit Quote Request'
      );
    });
  }

  document.getElementById('c-send-wa')?.addEventListener('click', () => {
    const service = document.getElementById('c-service').value;
    const stones = document.getElementById('c-stones').value || 'Not specified';
    const qty = document.getElementById('c-qty').value || 'To be confirmed';
    const port = document.getElementById('c-port').value || 'Not specified';
    const notes = document.getElementById('c-notes').value || 'None';
    const msg = `Hello Marble Cost (Shuitou),\nI would like to request a factory quote:\n- Inquiry Type: ${service}\n- Stone(s): ${stones}\n- Quantity: ${qty}\n- Destination: ${port}\n- Notes: ${notes}`;
    window.open(`https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
  });
}

init();
