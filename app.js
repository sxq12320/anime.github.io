/* ─────────────────────────────────────────
   映像志 · Anime Archive · app.js
   Apple × Fluent Design · Spring Animations
───────────────────────────────────────── */

// ── DEFAULT DATA ──────────────────────────
const DEFAULT_ANIME = [
  { id:'lain',     malId:339,   title:'Serial Experiments Lain', en:'SEL',                          year:1998, score:9.8, tag:'心理',  review:'玲音是个安静的少女，直到她踏入了有线网络（The Wired）。这部1998年的作品，以令人不安的节奏和解构性叙事，描绘了数字身份与现实自我的瓦解。当你不确定自己是否真实存在时，这部番会成为你的镜子——冰冷、清晰，而令人恐惧。', episodes:13, genre:'心理 / 赛博朋克', featured:true },
  { id:'eva',      malId:30,    title:'新世纪福音战士',             en:'Neon Genesis Evangelion',       year:1995, score:9.5, tag:'神作',  review:'表面是机甲战争，实则是一个抑郁少年在人类最后的战场上寻找活下去理由的故事。庵野秀明把自己的心理危机注入了这部作品，制造出了影响一代人的精神地标。', episodes:26, genre:'机甲 / 存在主义', featured:true },
  { id:'mob',      malId:32182, title:'灵能百分百',                en:'Mob Psycho 100',                year:2016, score:9.2, tag:'战斗',  review:'ONE用最简单的画风讲述了最深刻的道理：力量不是你存在的意义。', episodes:25, genre:'超能力 / 成长', featured:true },
  { id:'stein',    malId:9253,  title:'命运石之门',                en:"Steins;Gate",                   year:2011, score:9.6, tag:'科幻',  review:'前半段的中二所长游戏，后半段的绝望轮回独行。冈部伦太郎穿越无数时间线，亲历每一次失败，只为了让一个人活下来。', episodes:24, genre:'科幻 / 悬疑' },
  { id:'hunter',   malId:11061, title:'全职猎人',                  en:'Hunter × Hunter',               year:2011, score:9.4, tag:'战斗',  review:'蚂蚁篇之后，我再也没法用简单的善恶来判断这个世界了。', episodes:148, genre:'冒险 / 战斗' },
  { id:'aku',      malId:38000, title:'鬼灭之刃',                  en:'Demon Slayer',                  year:2019, score:8.8, tag:'战斗',  review:'', episodes:26, genre:'剑戟 / 热血' },
  { id:'violet',   malId:33352, title:'紫罗兰永恒花园',             en:'Violet Evergarden',             year:2018, score:9.0, tag:'日常',  review:'一个学会了战斗却不懂爱的少女，通过书写别人的情感，最终理解了那四个字的重量。每一集都是一封信，写给那些还没有说出口的话。', episodes:13, genre:'情感 / 剧情' },
  { id:'frieren',  malId:52991, title:'葬送的芙莉莲',              en:"Frieren: Beyond Journey's End", year:2023, score:9.7, tag:'日常',  review:'一个长寿的精灵，用几乎感受不到的速度，在漫长岁月里缓缓学会了悲伤。芙莉莲的故事教会我——时间的意义，不在于长短，在于你愿意为什么停留。', episodes:28, genre:'奇幻 / 旅行' },
  { id:'ping',     malId:22135, title:'乒乓',                     en:'Ping Pong The Animation',       year:2014, score:9.3, tag:'神作',  review:'英雄来了。汤浅政明用扭曲的线条画出了最真实的人心。微笑是一个失去了快乐却找到了平静的人。', episodes:11, genre:'运动 / 成长' },
  { id:'paranoia', malId:323,   title:'妄想代理人',                en:'Paranoia Agent',                year:2004, score:9.1, tag:'心理',  review:'', episodes:13, genre:'心理 / 悬疑' },
  { id:'bebop',    malId:1,     title:'星际牛仔',                  en:'Cowboy Bebop',                  year:1998, score:9.5, tag:'科幻',  review:'3,2,1 让我们出发。', episodes:26, genre:'科幻 / 爵士' },
  { id:'tatami',   malId:7088,  title:'四叠半神话大系',             en:'Tatami Galaxy',                 year:2010, score:9.2, tag:'日常',  review:'', episodes:11, genre:'青春 / 奇幻' },
  { id:'aot', malId:16498, title:'进击的巨人', en:'Attack on Titan', year:2013, score:9.0, tag:'战斗', review:'自由的代价是什么？这部番用最残酷的方式告诉你答案。', episodes:25, genre:'黑暗 / 战斗', featured:false },
];

// ── STATE ─────────────────────────────────
let animeList = [];
let coverCache = {};
let currentFilter = 'all';

// ── STORAGE ───────────────────────────────
function loadData() {
  try {
    const saved = localStorage.getItem('animeArchive_v2');
    animeList = saved ? JSON.parse(saved) : [...DEFAULT_ANIME];
    const cachedCovers = localStorage.getItem('animeCovers_v2');
    if (cachedCovers) coverCache = JSON.parse(cachedCovers);
  } catch {
    animeList = [...DEFAULT_ANIME];
  }
}

function saveData() {
  try {
    localStorage.setItem('animeArchive_v2', JSON.stringify(animeList));
  } catch {}
}

function saveCovers() {
  try {
    localStorage.setItem('animeCovers_v2', JSON.stringify(coverCache));
  } catch {}
}

// ── JIKAN API ─────────────────────────────
const JIKAN_BASE = 'https://api.jikan.moe/v4';
let lastFetchTime = 0;

async function fetchCover(malId) {
  if (!malId) return null;
  if (coverCache[malId]) return coverCache[malId];
  // Rate limit: 1 req / 350ms
  const now = Date.now();
  const wait = Math.max(0, lastFetchTime + 350 - now);
  await new Promise(r => setTimeout(r, wait));
  lastFetchTime = Date.now();
  try {
    const res = await fetch(`${JIKAN_BASE}/anime/${malId}`);
    if (!res.ok) return null;
    const data = await res.json();
    const img = data?.data?.images?.jpg?.large_image_url || data?.data?.images?.jpg?.image_url || null;
    if (img) { coverCache[malId] = img; saveCovers(); }
    return img;
  } catch { return null; }
}

async function searchMalId(query) {
  const now = Date.now();
  const wait = Math.max(0, lastFetchTime + 350 - now);
  await new Promise(r => setTimeout(r, wait));
  lastFetchTime = Date.now();
  try {
    const res = await fetch(`${JIKAN_BASE}/anime?q=${encodeURIComponent(query)}&limit=1`);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data?.[0]?.mal_id || null;
  } catch { return null; }
}

// ── HELPERS ───────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

function scrollToAdd() {
  document.getElementById('add').scrollIntoView({ behavior: 'smooth' });
}

function starsHTML(rating, max = 5) {
  return Array.from({ length: max }, (_, i) =>
    `<div class="star${i < rating ? '' : ' empty'}"></div>`
  ).join('');
}

// ── RENDER: FEATURED ─────────────────────
async function renderFeatured() {
  const featured = animeList.filter(a => a.featured).slice(0, 3);
  const grid = document.getElementById('featuredGrid');
  if (!grid || !featured.length) return;

  grid.innerHTML = featured.map(a => `
    <div class="feat-card reveal" onclick="openModal('${a.id}')">
      <div class="feat-cover">
        <div class="feat-cover-placeholder" id="fph-${a.id}">${a.title.charAt(0)}</div>
        <img id="fimg-${a.id}" src="" alt="${a.title}" style="position:absolute;inset:0;opacity:0;transition:opacity 0.6s;" />
      </div>
      <div class="feat-overlay"></div>
      <div class="feat-content">
        <div class="feat-tag">${a.tag} · ${a.genre || ''}</div>
        <div class="feat-title">${a.title}</div>
        <div class="feat-meta">
          <span class="feat-score">${a.score}</span>
          <span class="feat-year">${a.year}</span>
        </div>
        ${a === featured[0] && a.review ? `<div class="feat-excerpt">${a.review.slice(0, 80)}…</div>` : ''}
      </div>
    </div>
  `).join('');

  observeReveal();

  // Load covers with stagger
  featured.forEach((a, i) => {
    if (!a.malId) return;
    setTimeout(async () => {
      const url = await fetchCover(a.malId);
      if (!url) return;
      const img = document.getElementById(`fimg-${a.id}`);
      const ph = document.getElementById(`fph-${a.id}`);
      if (img) {
        img.src = url;
        img.style.position = 'absolute'; img.style.inset = '0';
        img.style.width = '100%'; img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.onload = () => { img.style.opacity = '1'; if (ph) ph.style.display = 'none'; };
      }
    }, i * 500);
  });
}

// ── RENDER: HERO STACK ───────────────────
async function renderHeroStack() {
  const top3 = animeList.slice(0, 3);
  const stack = document.getElementById('heroStack');
  if (!stack) return;

  stack.innerHTML = top3.map((a, i) => `
    <div class="stack-card" onclick="openModal('${a.id}')">
      <div class="stack-card-placeholder" style="background:linear-gradient(135deg,hsl(${i*120},60%,75%),hsl(${i*120+60},70%,85%));">${a.title.charAt(0)}</div>
      <img id="simg-${a.id}" src="" alt="${a.title}"
        style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 0.6s;" />
    </div>
  `).join('');

  top3.forEach((a, i) => {
    if (!a.malId) return;
    setTimeout(async () => {
      const url = await fetchCover(a.malId);
      if (!url) return;
      const img = document.getElementById(`simg-${a.id}`);
      if (img) { img.src = url; img.onload = () => img.style.opacity = '1'; }
    }, i * 600 + 800);
  });
}

// ── RENDER: COLLECTION GRID ──────────────
async function renderGrid(filter = 'all') {
  const grid = document.getElementById('animeGrid');
  if (!grid) return;
  const items = filter === 'all' ? animeList : animeList.filter(a => a.tag === filter);

  grid.innerHTML = items.map(a => `
    <div class="anime-card" onclick="openModal('${a.id}')">
      <div class="anime-poster">
        <div class="poster-ph" id="gph-${a.id}">${a.title.charAt(0)}</div>
        <img id="gimg-${a.id}" src="${coverCache[a.malId] || ''}" alt="${a.title}"
          style="opacity:${coverCache[a.malId] ? 1 : 0};transition:opacity 0.5s;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;"
          ${coverCache[a.malId] ? `onload="document.getElementById('gph-${a.id}').style.display='none'"` : ''} />
        <div class="anime-score-badge">${a.score}</div>
      </div>
      <div class="anime-info">
        <div class="anime-title">${a.title}</div>
        <div class="anime-sub">
          <span>${a.year}</span>
          <span class="anime-tag-badge">${a.tag}</span>
        </div>
      </div>
    </div>
  `).join('');

  // If cover already cached, mark ph hidden
  items.forEach(a => {
    if (coverCache[a.malId]) {
      const ph = document.getElementById(`gph-${a.id}`);
      if (ph) ph.style.display = 'none';
    }
  });

  // Fetch missing covers
  items.forEach((a, i) => {
    if (!a.malId || coverCache[a.malId]) return;
    setTimeout(async () => {
      const url = await fetchCover(a.malId);
      if (!url) return;
      const img = document.getElementById(`gimg-${a.id}`);
      const ph = document.getElementById(`gph-${a.id}`);
      if (img) { img.src = url; img.onload = () => { img.style.opacity = '1'; if (ph) ph.style.display = 'none'; }; }
    }, i * 320);
  });
}

// ── RENDER: REVIEWS ───────────────────────
async function renderReviews() {
  const list = document.getElementById('reviewsList');
  if (!list) return;
  const withReview = animeList.filter(a => a.review && a.review.trim());

  if (!withReview.length) {
    list.innerHTML = '<p style="color:var(--text-3);font-size:0.9rem;">还没有影评，去添加作品时写一写吧 ✦</p>';
    return;
  }

  list.innerHTML = withReview.map(a => `
    <div class="review-card reveal" onclick="openModal('${a.id}')">
      <div class="review-cover">
        <div class="review-cover-ph" id="rph-${a.id}">${a.title.charAt(0)}</div>
        <img id="rimg-${a.id}" src="${coverCache[a.malId] || ''}" alt="${a.title}"
          style="opacity:${coverCache[a.malId] ? 1 : 0};transition:opacity 0.5s;width:100%;height:100%;object-fit:cover;position:absolute;inset:0;" />
      </div>
      <div class="review-body">
        <div class="review-header">
          <div class="review-title-wrap">
            <div class="review-title">${a.title}</div>
            <div class="review-en">${a.en} · ${a.year}</div>
          </div>
          <div class="review-stars">${starsHTML(Math.round(a.score / 2))}</div>
        </div>
        <p class="review-text">${a.review}</p>
        <div class="review-footer">
          <span class="review-date">${a.tag} · ${a.episodes || '?'} 集</span>
          <span class="review-score">${a.score}</span>
        </div>
      </div>
    </div>
  `).join('');

  observeReveal();

  // Fix cover position for reviews
  withReview.forEach(a => {
    const ph = document.getElementById(`rph-${a.id}`);
    if (coverCache[a.malId] && ph) ph.style.display = 'none';
  });

  withReview.forEach((a, i) => {
    if (!a.malId || coverCache[a.malId]) return;
    setTimeout(async () => {
      const url = await fetchCover(a.malId);
      if (!url) return;
      const img = document.getElementById(`rimg-${a.id}`);
      const ph = document.getElementById(`rph-${a.id}`);
      if (img) { img.src = url; img.onload = () => { img.style.opacity = '1'; if (ph) ph.style.display = 'none'; }; }
    }, i * 300);
  });
}

// ── MODAL ─────────────────────────────────
async function openModal(id) {
  const a = animeList.find(x => x.id === id);
  if (!a) return;

  const coverUrl = coverCache[a.malId] || '';

  document.getElementById('modalBody').innerHTML = `
    <div class="modal-grid">
      <div class="modal-poster">
        <div class="modal-poster-ph" id="mph">${a.title.charAt(0)}</div>
        <img id="mimg" src="${coverUrl}" alt="${a.title}"
          style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:${coverUrl ? 1 : 0};transition:opacity 0.5s;" />
      </div>
      <div class="modal-info">
        <h2 class="modal-title">${a.title}</h2>
        <div class="modal-en">${a.en} · ${a.year}</div>
        <div class="modal-tags">
          <span class="modal-tag">${a.tag}</span>
          ${a.genre ? `<span class="modal-tag">${a.genre}</span>` : ''}
          ${a.episodes ? `<span class="modal-tag">${a.episodes} 集</span>` : ''}
        </div>
        <div class="modal-stats">
          <div class="modal-stat-item">
            <span class="modal-stat-val accent">${a.score}</span>
            <span class="modal-stat-key">评分</span>
          </div>
          <div class="modal-stat-item">
            <div class="review-stars" style="margin-bottom:0.2rem;">${starsHTML(Math.round(a.score / 2))}</div>
            <span class="modal-stat-key">${Math.round(a.score / 2)} / 5 星</span>
          </div>
        </div>
      </div>
    </div>
    ${a.review ? `
      <div class="modal-divider"></div>
      <div class="modal-review-label">我的影评</div>
      <p class="modal-review-text">${a.review}</p>
    ` : `
      <div class="modal-divider"></div>
      <p style="color:var(--text-3);font-size:0.88rem;">还没有写影评～去「添加作品」区补充吧。</p>
    `}
  `;

  if (coverUrl) {
    const mph = document.getElementById('mph');
    if (mph) mph.style.display = 'none';
  }

  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';

  // Fetch if not cached
  if (!coverUrl && a.malId) {
    const url = await fetchCover(a.malId);
    if (url) {
      const img = document.getElementById('mimg');
      const ph = document.getElementById('mph');
      if (img) { img.src = url; img.onload = () => { img.style.opacity = '1'; if (ph) ph.style.display = 'none'; }; }
    }
  }
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}
window.closeModal = closeModal;

// ── ADD ANIME ─────────────────────────────
async function addAnime() {
  const title  = document.getElementById('fTitle').value.trim();
  const en     = document.getElementById('fEn').value.trim();
  const year   = parseInt(document.getElementById('fYear').value) || new Date().getFullYear();
  const score  = parseFloat(document.getElementById('fScore').value) || 8.0;
  const tag    = document.getElementById('fTag').value;
  const review = document.getElementById('fReview').value.trim();

  if (!title) { showToast('⚠️ 请输入作品名称'); return; }

  const btn = document.getElementById('addBtn');
  btn.textContent = '搜索封面中…'; btn.disabled = true;

  // Search MAL
  let malId = null;
  try { malId = await searchMalId(en || title); } catch {}

  const id = 'u_' + Date.now();
  const newAnime = { id, malId, title, en: en || title, year, score, tag, review, episodes: null, genre: tag };
  animeList.unshift(newAnime);
  saveData();

  // Pre-fetch cover
  if (malId) {
    const url = await fetchCover(malId);
    if (url) saveCovers();
  }

  // Re-render
  await Promise.all([ renderFeatured(), renderGrid(currentFilter), renderReviews() ]);

  // Clear form
  ['fTitle','fEn','fYear','fScore','fReview'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('fTag').value = '日常';

  btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3.5 3.5 7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg> 已添加！`;
  setTimeout(() => {
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg> 加入收藏`;
    btn.disabled = false;
  }, 2000);

  showToast(`✓ 《${title}》已加入收藏`);
  updateStatCount();
}

// ── FILTER CHIPS ─────────────────────────
function initFilter() {
  document.getElementById('filterRow').addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentFilter = chip.dataset.filter;
    renderGrid(currentFilter);
  });
}

// ── COUNTER ANIMATION ────────────────────
function updateStatCount() {
  const el = document.querySelector('[data-target]');
  if (!el) return;
  const target = animeList.length;
  el.dataset.target = target;
  animateCount(el, 0, target, 1200);
}

function animateCount(el, from, to, duration) {
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * ease);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ── NAV SCROLL ───────────────────────────
function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

// ── SCROLL REVEAL ────────────────────────
function observeReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => obs.observe(el));
}

// ── MODAL CLOSE ──────────────────────────
function initModalClose() {
  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

// ── SPRING HOVER (tilt effect) ───────────
function initTilt() {
  document.addEventListener('mousemove', e => {
    document.querySelectorAll('.feat-card, .anime-card').forEach(card => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 0.8) {
        const tx = dx * 6; const ty = dy * 6;
        card.style.setProperty('--tx', `${tx}px`);
        card.style.setProperty('--ty', `${ty}px`);
      }
    });
  }, { passive: true });
}

// ── HIDE LOADER ───────────────────────────
function hideLoader() {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hide');
    setTimeout(() => document.getElementById('loader').remove(), 700);
  }, 600);
}

// ── INIT ──────────────────────────────────
async function init() {
  loadData();
  initNav();
  initFilter();
  initModalClose();
  initTilt();
  observeReveal();

  // Parallel renders
  await Promise.all([
    renderFeatured(),
    renderHeroStack(),
    renderGrid('all'),
    renderReviews(),
  ]);

  updateStatCount();
  observeReveal();
  hideLoader();
}

document.addEventListener('DOMContentLoaded', init);

// Expose to global scope for inline onclick handlers
window.openModal = openModal;
window.addAnime = addAnime;
window.scrollToAdd = scrollToAdd;
