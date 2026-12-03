// Marble Cost — Static Frontend App (Zero-build Cloudflare Pages ready)
const CONTACT_CONFIG = {
  email: 'info@marblecost.com',
  whatsappNumber: '8618702620038'
};

const PAGE_SIZE = 24;

let allProducts = [];
let pricingData = null;
let filteredProducts = [];
let visibleCount = PAGE_SIZE;
let currentStone = null;

const state = {
  category: 'All',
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

async function init() {
  document.getElementById('year').textContent = new Date().getFullYear();

  try {
    const [prodRes, priceRes, projRes, blogRes] = await Promise.all([
      fetch('data/products.json'),
      fetch('data/pricing_tiers.json'),
      fetch('data/projects.json'),
      fetch('data/blog.json')
    ]);
    allProducts = await prodRes.json();
    pricingData = await priceRes.json();
    const projects = await projRes.json();
    const posts = await blogRes.json();

    // Sort featured AI-rendered stones first so visitors immediately see the flagship visuals
    allProducts.sort((a, b) => {
      const aReady = a.image_status === 'ready' ? 1 : 0;
      const bReady = b.image_status === 'ready' ? 1 : 0;
      if (bReady !== aReady) return bReady - aReady;
      return b.price_stars - a.price_stars;
    });

    document.getElementById('stat-total').textContent = `${allProducts.length}+`;
    renderPricingTiers();
    renderCategoryTabs();
    renderProjects(projects);
    renderJournal(posts);
    bindEvents();
    applyFilters();
  } catch (err) {
    document.getElementById('catalog-grid').innerHTML =
      `<p style="color:#a33;">Failed to load stone catalog. If opening locally, please serve over HTTP (or deploy to Cloudflare Pages).</p>`;
    console.error(err);
  }
}

function renderPricingTiers() {
  const grid = document.getElementById('pricing-grid');
  if (!pricingData) return;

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
      const s = card.getAttribute('data-stars');
      state.stars = s;
      document.getElementById('star-filter').value = s;
      applyFilters();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderCategoryTabs() {
  const counts = { All: allProducts.length };
  allProducts.forEach(p => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });

  const order = ['All', 'Luxury Stone', 'Natural Quartzite', 'Marble', 'Limestone & Travertine', 'Onyx & Backlit'];
  const container = document.getElementById('category-tabs');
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

function bindEvents() {
  document.getElementById('search-input').addEventListener('input', e => {
    state.search = e.target.value.trim().toLowerCase();
    visibleCount = PAGE_SIZE;
    applyFilters();
  });

  document.getElementById('star-filter').addEventListener('change', e => {
    state.stars = e.target.value;
    visibleCount = PAGE_SIZE;
    applyFilters();
  });

  const toggleBind = (id, key) => {
    const el = document.getElementById(id);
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

  document.getElementById('load-more-btn').addEventListener('click', () => {
    visibleCount += PAGE_SIZE;
    renderCatalog();
  });

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('stone-modal').addEventListener('click', e => {
    if (e.target.id === 'stone-modal') closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  document.getElementById('btn-whatsapp-inq').addEventListener('click', () => sendInquiry('whatsapp'));
  document.getElementById('btn-email-inq').addEventListener('click', () => sendInquiry('email'));
  document.getElementById('btn-copy-inq').addEventListener('click', () => sendInquiry('copy'));
}

function applyFilters() {
  filteredProducts = allProducts.filter(p => {
    if (state.category !== 'All' && p.category !== state.category) return false;
    if (state.stars !== 'all' && String(p.price_stars) !== state.stars) return false;
    if (state.onlyRendered && p.image_status !== 'ready') return false;
    if (state.onlyBacklit && !p.backlit_capable) return false;
    if (state.onlyBookmatch && !p.bookmatch_available) return false;
    if (state.search) {
      const hay = `${p.name} ${p.sku} ${p.category} ${p.origin} ${p.color_family} ${p.vein_style}`.toLowerCase();
      if (!hay.includes(state.search)) return false;
    }
    return true;
  });

  document.getElementById('results-count').textContent =
    `Showing ${Math.min(visibleCount, filteredProducts.length)} of ${filteredProducts.length} natural stone varieties`;
  renderCatalog();
}

function renderCatalog() {
  const grid = document.getElementById('catalog-grid');
  const slice = filteredProducts.slice(0, visibleCount);

  if (slice.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--text-secondary);">No stones match your current filters. Try clearing the search or star tier filter.</div>`;
    document.getElementById('load-more-btn').style.display = 'none';
    return;
  }

  grid.innerHTML = slice.map(p => {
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
      <article class="stone-card" data-sku="${p.sku}">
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
            <span class="star-rating" title="Overseas Price Tier">${p.price_symbol}</span>
          </div>
          <h3 class="stone-name">${p.name}</h3>
          <div class="stone-meta">${p.color_family} · ${p.vein_style}</div>
          <div class="card-footer">
            <span style="color:var(--text-muted);">18 / 20 / 30mm</span>
            <span class="card-cta">View &amp; Inquire →</span>
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.stone-card').forEach(card => {
    card.addEventListener('click', () => {
      const sku = card.getAttribute('data-sku');
      const stone = allProducts.find(x => x.sku === sku);
      if (stone) openModal(stone);
    });
  });

  const loadBtn = document.getElementById('load-more-btn');
  if (visibleCount < filteredProducts.length) {
    loadBtn.style.display = 'inline-flex';
    loadBtn.textContent = `Load More (${filteredProducts.length - visibleCount} remaining)`;
  } else {
    loadBtn.style.display = 'none';
  }
}

function openModal(stone) {
  currentStone = stone;
  const tier = pricingData?.tiers?.find(t => t.stars === stone.price_stars);

  document.getElementById('m-sku').textContent = stone.sku;
  document.getElementById('m-cat').textContent = stone.category;
  document.getElementById('m-name').textContent = stone.name;
  document.getElementById('m-stars').textContent = stone.price_symbol;
  document.getElementById('m-range').textContent = tier ? `${tier.range_usd_sqft} (${tier.label})` : '';

  document.getElementById('m-specs').innerHTML = `
    <div class="spec-item"><span>Origin</span>${stone.origin}</div>
    <div class="spec-item"><span>Color Palette</span>${stone.color_family}</div>
    <div class="spec-item"><span>Vein Movement</span>${stone.vein_style}</div>
    <div class="spec-item"><span>Finishes</span>${(stone.recommended_finishes || []).join(', ')}</div>
    <div class="spec-item"><span>Bookmatch</span>${stone.bookmatch_available ? 'Available (Mirror Match)' : 'Standard Sequential'}</div>
    <div class="spec-item"><span>Backlit Capable</span>${stone.backlit_capable ? 'Yes (Translucent)' : 'No'}</div>
  `;

  const mediaBox = document.getElementById('modal-media-container');
  const switcher = document.getElementById('modal-view-switcher');

  if (stone.image_status === 'ready') {
    const views = [{ label: 'Studio Slab View', src: resolveImagePath(stone.slab_image) }];
    (stone.scene_images || []).forEach((s, idx) => {
      views.push({ label: `Interior Application ${idx + 1}`, src: resolveImagePath(s) });
    });

    const showView = (index) => {
      mediaBox.innerHTML = `<img class="modal-main-img" src="${views[index].src}" alt="${stone.name}" />`;
      switcher.querySelectorAll('.view-btn').forEach((b, i) => b.classList.toggle('active', i === index));
    };

    switcher.innerHTML = views.map((v, i) => `<button type="button" class="view-btn ${i === 0 ? 'active' : ''}" data-idx="${i}">${v.label}</button>`).join('');
    switcher.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => showView(Number(btn.getAttribute('data-idx'))));
    });
    showView(0);
  } else {
    mediaBox.innerHTML = `
      <div class="swatch-placeholder" style="aspect-ratio:16/10; background:${getSwatchGradient(stone.color_family, stone.category)};">
        <span class="swatch-tag">HD Studio Slab &amp; Interior Render In Production — Request Live Batch Photos Below</span>
      </div>`;
    switcher.innerHTML = `<span style="color:rgba(255,255,255,0.65); font-size:12px;">Live quarry slab photos &amp; videos available immediately on request</span>`;
  }

  document.getElementById('stone-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('stone-modal').classList.remove('open');
  document.body.style.overflow = '';
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  if (!grid || !projects) return;
  grid.innerHTML = projects.map(pr => `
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
  `).join('');
}

function renderJournal(posts) {
  const grid = document.getElementById('journal-grid');
  if (!grid || !posts) return;
  grid.innerHTML = posts.map(post => `
    <a class="journal-card" href="${post.url}">
      <img class="journal-cover" src="${post.cover}" alt="${post.title}" loading="lazy" />
      <div class="journal-body">
        <div class="journal-meta">${post.category} · ${post.date} · ${post.read_time}</div>
        <h3>${post.title}</h3>
        <p>${post.excerpt}</p>
        <div style="margin-top:auto; font-size:12px; font-weight:600; color:var(--gold-dark);">Read Article →</div>
      </div>
    </a>
  `).join('');
}

function sendInquiry(channel) {
  if (!currentStone) return;
  const orderType = document.getElementById('inq-order-type')?.value || 'Wholesale Full Slabs';
  const thickness = document.getElementById('inq-thickness').value;
  const finish = document.getElementById('inq-finish').value;
  const qty = document.getElementById('inq-qty').value || 'To be confirmed';
  const dest = document.getElementById('inq-dest').value || 'Not specified';

  const msg = `Hello Marble Cost (Shuitou),\nI would like to request live slab photos and an exact quote:\n- Stone: ${currentStone.name} (${currentStone.sku})\n- Category: ${currentStone.category} (${currentStone.price_symbol})\n- Service: ${orderType}\n- Thickness: ${thickness}\n- Finish: ${finish}\n- Estimated Quantity: ${qty}\n- Destination: ${dest}`;

  if (channel === 'whatsapp') {
    window.open(`https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
  } else if (channel === 'email') {
    const subj = `Slab Quote Inquiry: ${currentStone.name} (${currentStone.sku})`;
    window.location.href = `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
  } else {
    navigator.clipboard.writeText(msg).then(() => {
      const btn = document.getElementById('btn-copy-inq');
      btn.textContent = '✓ Copied!';
      setTimeout(() => { btn.textContent = 'Copy Inquiry'; }, 1800);
    });
  }
}

init();
