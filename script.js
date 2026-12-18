(function(){
  var intro = document.getElementById('intro');
  var status = document.getElementById('intro-status');
  var skip = document.getElementById('intro-skip');
  var timers = [];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clear(){ timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }

  function hide(){
    clear();
    if (!intro || intro.hidden) return;
    intro.classList.add('is-leaving');
    later(function(){ intro.hidden = true; document.documentElement.classList.add('no-intro'); document.body.style.overflow = ''; }, 720);
  }

  function play(){
    if (!intro) return;
    clear();
    intro.hidden = false;
    document.documentElement.classList.remove('no-intro');
    intro.classList.remove('is-leaving','s-r','s-y','s-g');
    status.textContent = 'Priprema';
    window.scrollTo(0, 0);
    document.body.style.overflow = 'hidden';
    // force reflow so lens states restart cleanly
    void intro.offsetWidth;
    intro.classList.add('s-r');
    later(function(){ intro.classList.remove('s-r'); intro.classList.add('s-y'); status.textContent = 'Pažnja'; }, 650);
    later(function(){ intro.classList.remove('s-y'); intro.classList.add('s-g'); status.textContent = 'Slobodno'; }, 1300);
    later(hide, 2150);
  }

  if (intro){
    if (reduce){ intro.hidden = true; document.documentElement.classList.add('no-intro'); }
    else {
      document.body.style.overflow = 'hidden';
      intro.classList.add('s-r');
      later(function(){ intro.classList.remove('s-r'); intro.classList.add('s-y'); status.textContent = 'Pažnja'; }, 650);
      later(function(){ intro.classList.remove('s-y'); intro.classList.add('s-g'); status.textContent = 'Slobodno'; }, 1300);
      later(hide, 2150);
    }
    skip.addEventListener('click', hide);
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !intro.hidden) hide(); });
    document.querySelectorAll('[data-replay]').forEach(function(b){
      b.addEventListener('click', function(){
        if (reduce){ // replay allowed on request, without motion
          intro.style.transition = 'none';
        }
        play();
      });
    });
  }

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var mnav = document.getElementById('mobile-nav');
  if (toggle && mnav){
    toggle.addEventListener('click', function(){
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      mnav.hidden = open;
    });
    mnav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ mnav.hidden = true; toggle.setAttribute('aria-expanded','false'); }); });
  }

  // Category tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function select(tab){
    tabs.forEach(function(t){
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ select(t); });
    t.addEventListener('keydown', function(e){
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i+1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i-1+tabs.length) % tabs.length];
      if (n){ e.preventDefault(); select(n); n.focus(); }
    });
  });

  // Demo form
  var form = document.getElementById('upis-form');
  if (form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ime = form.ime, tel = form.telefon, ok = true;
      [ime, tel].forEach(function(f){ var bad = !f.value.trim(); f.classList.toggle('form-error', bad); if (bad) ok = false; });
      if (!ok){ (ime.value.trim() ? tel : ime).focus(); return; }
      var termin = form.querySelector('input[name=termin]:checked').value;
      document.getElementById('ok-ime').textContent = ', ' + ime.value.trim().split(' ')[0];
      document.getElementById('ok-detalji').textContent = 'Kategorija: ' + form.kategorija.value + ' • Termin: ' + termin + '. Javićemo vam se radi dogovora o besplatnim konsultacijama.';
      document.getElementById('form-ok').hidden = false;
    });
  }
})();
