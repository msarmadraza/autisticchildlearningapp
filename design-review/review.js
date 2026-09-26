(() => {
  'use strict';
  const assets = window.ASSET_MANIFEST || [];
  const $ = (s) => document.querySelector(s);
  const escape = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const src = (a) => '../' + a.file;
  const key = (a) => `${a.group}/${a.id}`;
  const labels = {all:'All assets',mascots:'Bhalu poses',categories:'Lesson artwork',scenes:'Worlds & backgrounds',graphics:'Feature icons',controls:'Navigation',library:'Learning objects',context:'Assembly proofs',references:'Your references'};
  let filter = 'all', surface = 'white', active = null, review = {};
  try { review = JSON.parse(localStorage.getItem('urdu-art-review-v2') || '{}'); } catch {}
  const toast = (message) => { $('#toast').textContent = message; $('#toast').classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => $('#toast').classList.remove('show'), 2400); };
  function save() { try { localStorage.setItem('urdu-art-review-v2', JSON.stringify(review)); } catch { toast('Browser storage is unavailable. Export this review to keep it.'); } }
  function getReview(a) { return review[key(a)] || {state:'pending', note:''}; }
  function filters() {
    $('#filters').innerHTML = Object.entries(labels).map(([id, label]) => `<button data-filter="${id}" class="filter ${id === filter ? 'active' : ''}" aria-pressed="${id === filter}">${label}${['context','references'].includes(id)?'':` <small>${id === 'all' ? assets.length : assets.filter(a => a.group === id).length}</small>`}</button>`).join('');
    $('#filters').querySelectorAll('button').forEach(b => b.addEventListener('click', () => select(b.dataset.filter)));
  }
  function select(id) { filter = id; filters(); render(); }
  function render() {
    const special = ['context','references'].includes(filter);
    $('#assets').hidden = special;
    $('.toolbar').hidden = special;
    $('#compositions').hidden = filter !== 'context';
    $('#references').hidden = filter !== 'references';
    if (special) { $('#summary').textContent = filter === 'context' ? 'Static assembly proofs to judge scale, colour and composition. These are not new app screens; progress and copy are illustrative.' : 'Your supplied visual anchors, included for direct comparison.'; return; }
    const q = $('#search').value.toLowerCase().trim();
    const shown = assets.filter(a => (filter === 'all' || a.group === filter) && `${a.title} ${a.id} ${a.purpose}`.toLowerCase().includes(q));
    const good = assets.filter(a => getReview(a).state === 'good').length;
    const revise = assets.filter(a => getReview(a).state === 'revise').length;
    $('#summary').textContent = `${shown.length} assets shown · ${good} marked looks good · ${revise} marked for changes · All await your final approval`;
    $('#assets').className = `asset-grid surface-${surface}`;
    $('#assets').innerHTML = shown.map(a => {
      const state = getReview(a).state;
      return `<button class="asset-card ${a.group === 'scenes' ? 'scene' : ''}" data-key="${escape(key(a))}" aria-label="Inspect ${escape(a.title)}"><div class="asset-art"><img loading="lazy" src="${src(a)}" alt="${escape(a.title)}"/></div><div class="asset-copy"><span class="asset-group">${a.status === 'retained' ? 'EXISTING · FOR REVIEW' : a.group.toUpperCase()}</span><h3>${escape(a.title)}</h3><p>${escape(a.purpose)}</p><div class="asset-foot"><span>${a.width} × ${a.height} · ${a.alpha ? 'Transparent' : 'Opaque'}</span><span class="state ${state}">${state === 'good' ? '✓ Looks good' : state === 'revise' ? '↻ Revise' : '↗ Inspect'}</span></div></div></button>`;
    }).join('') || '<p class="helper">No assets match this search.</p>';
    $('#assets').querySelectorAll('button').forEach(b => b.addEventListener('click', () => open(assets.find(a => key(a) === b.dataset.key))));
  }
  function open(a) {
    active = a;
    $('#viewer-group').textContent = labels[a.group];
    $('#viewer-title').textContent = a.title;
    $('#viewer-purpose').textContent = a.purpose;
    $('#viewer-image').src = src(a);
    $('#viewer-image').alt = a.title;
    $('.viewer-image').className = `viewer-image surface-${surface}`;
    $('#viewer-meta').innerHTML = `<dl><dt>Canvas</dt><dd>${a.width} × ${a.height} px</dd><dt>Background</dt><dd>${a.alpha ? 'Verified transparent alpha' : 'Opaque artwork'}</dd><dt>File</dt><dd>${escape(a.file.split('/').slice(-2).join('/'))}</dd><dt>Source</dt><dd>${a.status === 'retained' ? 'Earlier generated artwork, retained candidate' : 'New reference-guided ImageGen asset'}</dd>${a.qaNote ? `<dt>QA note</dt><dd>${escape(a.qaNote)}</dd>` : ''}</dl>`;
    $('#download').href = src(a);
    $('#download').download = a.file.split('/').pop();
    $('#review-note').value = getReview(a).note;
    reviewButtons();
    $('#viewer').showModal();
  }
  function reviewButtons() { const state = getReview(active).state; ['like','revise','pending'].forEach(id => { const selected = (id === 'like' ? 'good' : id) === state; $('#'+id).classList.toggle('active', selected); $('#'+id).setAttribute('aria-pressed', selected); }); }
  ['like','revise','pending'].forEach(id => $('#'+id).addEventListener('click', () => { review[key(active)] = {...getReview(active), state:id === 'like' ? 'good' : id}; save(); reviewButtons(); render(); }));
  $('#review-note').addEventListener('input', () => { review[key(active)] = {...getReview(active), note:$('#review-note').value}; save(); });
  $('.close').addEventListener('click', () => $('#viewer').close());
  $('#viewer').addEventListener('click', e => { if(e.target === $('#viewer')) $('#viewer').close(); });
  $('#search').addEventListener('input', render);
  document.querySelectorAll('.surface').forEach(b => b.addEventListener('click', () => { surface = b.dataset.surface; document.querySelectorAll('.surface').forEach(x => x.classList.toggle('selected', x === b)); render(); }));
  $('#context-top').addEventListener('click', () => { select('context'); $('#collection').scrollIntoView({behavior:'smooth'}); });
  $('#export-review').addEventListener('click', () => {
    const payload = {collection:'Urdu learning for kids — asset review v2',exportedAt:new Date().toISOString(),approval:'Review notes only; final approval is given in conversation.',assets:assets.map(a => ({id:key(a),title:a.title,file:a.file,...getReview(a)}))};
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'}));
    const link = document.createElement('a'); link.href = url; link.download = 'urdu-kids-asset-review.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Review exported. Nothing was sent automatically.');
  });
  function art(group, id, className = '') { const a = assets.find(a => a.group === group && a.id === id); return a ? `<img class="${className}" src="${src(a)}" alt="${escape(a.title)}"/>` : ''; }
  const shortcuts = [['learn-tile','Learn'],['trace-pencil','Trace'],['games-controller','Games'],['stories-book','Stories'],['rewards-gift','Rewards']];
  const featureRows = [['Learn','Fun lessons to build Urdu words.','learn-reading','#f2f8e7','#dcebb9','#327314'],['Trace & Write','Trace letters. Discover their shapes.','trace-pencil','#f7eeff','#e3ceff','#7024d9'],['Games','Play together. Learn happily.','games-goggles','#fff3e2','#ffdfb4','#ff7a06'],['Stories & Poems','A little wonder on every page.','stories-book','#eaf6ff','#cbe5ff','#1543dc']];
  const categoryRows = [['alphabets-easel','Urdu Alphabets','#f5efff'],['numbers-board','Numbers','#edf6ff'],['words-apple','Words','#f3f9e6'],['colors-palette','Colours','#fff7df'],['body-parts','Body Parts','#edf6ff'],['days-calendar','Days','#f4ebff'],['months-calendars','Months','#fff0e9'],['animals-bird','Animals & Birds','#f5f9e6']];
  const wordmark = art('graphics','urdu-wordmark','proof-wordmark');
  $('#compositions').innerHTML = `<div class="composition-layout"><div><p class="proof-title">01 / Dashboard asset assembly</p><div class="proof-phone"><div class="proof-top">${wordmark}<span class="proof-pill">اردو &nbsp; | &nbsp; English</span></div><div class="proof-hero">${art('scenes','hero-garden','scene')}<div class="hero-copy"><small>Assalam-o-Alaikum!</small><h3>Let’s learn<br><strong>Urdu</strong></h3><span>✦ &nbsp; You’re doing great!</span></div></div><div class="proof-progress"><b>Little learner</b><small> &nbsp; · &nbsp; Growing every day</small><div class="bar"><i></i></div>${art('graphics','star-trophy')}</div><div class="proof-shortcuts">${shortcuts.map(([id,label]) => `<div class="proof-shortcut"><div class="disc">${art('graphics',id)}</div><span>${label}</span></div>`).join('')}</div>${featureRows.map(([title,copy,id,tint,border,ink])=>`<div class="feature-proof" style="--tint:${tint};--border:${border};--ink:${ink}"><div class="feature-copy"><h3>${title}</h3><p>${copy}</p></div>${art('mascots',id,'feature-bear')}<span class="round-arrow">→</span></div>`).join('')}<div class="proof-nav">${['home','library','profile','more'].map(id=>art('controls','nav-'+id)).join('')}</div></div></div><div><p class="proof-title">02 / Lesson artwork assembly</p><div class="proof-phone"><div class="proof-top">${wordmark}<span class="proof-pill">Little learner ✦</span></div><h3 class="lessons-heading">Choose a lesson</h3><div class="proof-grid">${categoryRows.map(([id,label,tint])=>`<div class="lesson-proof" style="background:${tint}">${art('categories',id)}<span>${label}</span></div>`).join('')}</div><div class="proof-nav">${['home','library','profile','more'].map(id=>art('controls','nav-'+id)).join('')}</div></div></div></div>`;
  $('#references').innerHTML = `<div class="reference-grid"><figure><img src="../assets/review-v2/references/dashboard.png" alt="User supplied dashboard style reference"/><figcaption>Dashboard — your supplied reference</figcaption></figure><figure><img src="../assets/review-v2/references/lessons.png" alt="User supplied lesson grid style reference"/><figcaption>Lessons — your supplied reference</figcaption></figure><figure><img src="../assets/review-v2/references/easel.png" alt="User supplied 3D easel reference"/><figcaption>Alphabet easel — material and shape reference</figcaption></figure><figure><img src="../assets/review-v2/references/bear-identity.jfif" alt="Original bear identity turnarounds"/><figcaption>Original mascot — identity reference</figcaption></figure><figure class="ref-wide"><img src="../assets/review-v2/references/games-banner.png" alt="User supplied games feature strip reference"/><figcaption>Games banner — illustration, depth and finish reference</figcaption></figure></div>`;
  filters(); render();
})();
