// Reveal on scroll
(function(){
  var els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){
    els.forEach(function(e){ e.classList.add('visible'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        en.target.classList.add('visible');
        io.unobserve(en.target);
      }
    });
  }, {threshold:.12});
  els.forEach(function(e){ io.observe(e); });
})();

// Mobile menu
(function(){
  var btn = document.getElementById('menuBtn');
  var links = document.getElementById('navLinks');
  if(!btn || !links) return;
  function set(open){
    btn.classList.toggle('open', open);
    links.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  btn.addEventListener('click', function(e){ e.stopPropagation(); set(!links.classList.contains('open')); });
  links.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ set(false); }); });
  document.addEventListener('click', function(e){ if(links.classList.contains('open') && !links.contains(e.target)) set(false); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') set(false); });
  window.addEventListener('resize', function(){ if(window.innerWidth > 900) set(false); });
})();


// Nav background on scroll + active section link
(function(){
  var nav = document.getElementById('nav');
  function onScroll(){ nav.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  if(!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting) return;
      links.forEach(function(a){ a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
    });
  }, {rootMargin:'-45% 0px -50% 0px'});
  links.forEach(function(a){ var t = document.querySelector(a.getAttribute('href')); if(t) io.observe(t); });
})();

// Footer year
(function(){ var y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear(); })();

// Project preview modal (live site in an iframe, loaded only on click)
(function(){
  var modal = document.getElementById('pvModal');
  if(!modal) return;
  var dialog = modal.querySelector('.pv-dialog');
  var stage = document.getElementById('pvStage');
  var loading = document.getElementById('pvLoading');
  var slow = document.getElementById('pvSlow');
  var detail = document.getElementById('pvDetail');
  var title = document.getElementById('pvTitle');
  var openBtn = document.getElementById('pvOpen');
  var WA = 'https://wa.me/2347010168667?text=';
  // Sites that refuse to be embedded (X-Frame-Options / frame-ancestors), checked 2026-11-22
  var BLOCKED = ['nexorabydavy.vercel.app','nova-exam-hub.base44.app','opera-metric-core.base44.app','ultraneatcomputercenter.vercel.app','hustlyapp.vercel.app','t.me'];
  var frame = null, timer = null, lastFocus = null, scrollY = 0;

  function host(u){ try{ return new URL(u).hostname; }catch(e){ return ''; } }
  function setOpen(href, label){
    [openBtn, document.getElementById('pvDetailOpen'), document.getElementById('pvSlowOpen')].forEach(function(a){
      a.href = href; a.textContent = label;
    });
  }
  function teardown(){
    clearTimeout(timer); timer = null;
    if(frame){ frame.src = 'about:blank'; frame.remove(); frame = null; }
  }
  function showDetail(card, reason){
    var tags = document.getElementById('pvTags'); tags.innerHTML = '';
    var src = card.querySelector('.card-tags');
    if(src) tags.innerHTML = src.innerHTML;
    var p = card.querySelector('.card-body > p');
    document.getElementById('pvDesc').textContent = p ? p.textContent : '';
    document.getElementById('pvReason').textContent = reason;
    loading.hidden = true; slow.hidden = true; detail.hidden = false;
  }
  function showFrame(url, name){
    detail.hidden = true; slow.hidden = true; loading.hidden = false;
    frame = document.createElement('iframe');
    frame.className = 'pv-frame';
    frame.title = 'Live preview of ' + name;
    frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    frame.setAttribute('loading','eager');
    frame.setAttribute('tabindex','-1'); // keep keyboard focus (and Esc) inside the dialog
    frame.addEventListener('load', function(){
      if(!frame || frame.src === 'about:blank') return;
      clearTimeout(timer); loading.hidden = true; slow.hidden = true;
      frame.classList.add('ready');
    });
    frame.src = url;
    stage.appendChild(frame);
    timer = setTimeout(function(){ loading.hidden = true; slow.hidden = false; }, 9000);
  }
  function focusables(){
    return Array.prototype.filter.call(dialog.querySelectorAll('a[href],button,[tabindex]:not([tabindex="-1"])'), function(el){
      return el.offsetParent !== null || el === document.activeElement;
    });
  }
  function open(card, trigger){
    var link = card.querySelector('.card-link');
    var apk = card.querySelector('.card-apk');
    var url = link ? link.href : '';
    var name = (card.querySelector('h3') || {}).textContent || 'Project';
    lastFocus = trigger;
    title.textContent = name;
    teardown();
    if(!url){
      var ask = apk ? apk.href : WA + encodeURIComponent('Hello David, I saw ' + name + ' on your portfolio and I would like to get the APK.');
      setOpen(ask, 'DM for APK file');
      showDetail(card, name + ' is an Android app (APK) without a public website, so there is no live preview. Message me on WhatsApp to get it.');
    } else if(BLOCKED.indexOf(host(url)) !== -1){
      setOpen(url, 'Open in New Tab');
      showDetail(card, name + ' can\u2019t be previewed inside this page \u2014 the site blocks embedding for security. Open it in a new tab to explore it fully.');
    } else {
      setOpen(url, 'Open in New Tab');
      showFrame(url, name);
    }
    scrollY = window.scrollY;
    document.body.style.top = (-scrollY) + 'px';
    document.body.classList.add('pv-locked');
    modal.hidden = false;
    requestAnimationFrame(function(){ modal.classList.add('show'); modal.querySelector('.pv-close').focus(); });
  }
  function close(){
    if(modal.hidden) return;
    modal.classList.remove('show');
    modal.hidden = true;
    teardown();
    document.body.classList.remove('pv-locked');
    document.body.style.top = '';
    window.scrollTo({top: scrollY, left: 0, behavior: 'instant'});
    if(lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
  }

  // Add a Preview button to every project card
  document.querySelectorAll('.work-grid .card').forEach(function(card){
    var body = card.querySelector('.card-body');
    var link = card.querySelector('.card-link');
    var apk = card.querySelector('.card-apk');
    var actions = document.createElement('div');
    actions.className = 'card-actions';
    if(link) actions.appendChild(link); else if(apk) actions.appendChild(apk);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card-preview';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>Preview';
    btn.setAttribute('aria-label', 'Preview ' + ((card.querySelector('h3')||{}).textContent || 'project'));
    btn.addEventListener('click', function(){ open(card, btn); });
    actions.appendChild(btn);
    body.appendChild(actions);
  });

  modal.addEventListener('click', function(e){ if(e.target.closest('[data-pv-close]')) close(); });
  document.addEventListener('keydown', function(e){
    if(modal.hidden) return;
    if(e.key === 'Escape'){ e.preventDefault(); close(); return; }
    if(e.key !== 'Tab') return;
    var f = focusables(); if(!f.length) return;
    var first = f[0], last = f[f.length-1];
    if(!dialog.contains(document.activeElement)){ e.preventDefault(); first.focus(); return; }
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });
})();
