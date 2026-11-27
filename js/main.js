// Clear Water Concrete — website interactions

// ---- Mobile menu ----
(function () {
  var btn = document.querySelector('.nav-toggle');
  var header = document.querySelector('.site-header');
  if (!btn || !header) return;
  var setTop = function () {
    document.documentElement.style.setProperty('--nav-top', Math.round(header.getBoundingClientRect().bottom) + 'px');
  };
  var close = function () {
    document.body.classList.remove('nav-open');
    btn.setAttribute('aria-expanded', 'false');
  };
  btn.addEventListener('click', function () {
    setTop();
    var open = document.body.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // Phone menu: tapping "Services" opens its list instead of leaving the page.
  var top = document.querySelector('.nav .drop-top');
  var isPhoneMenu = function () { return innerWidth <= 940; };
  if (top) top.addEventListener('click', function (e) {
    if (!isPhoneMenu()) return;
    e.preventDefault();
    var open = top.parentNode.classList.toggle('open');
    top.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.querySelectorAll('.nav a').forEach(function (a) {
    if (a === top) { a.addEventListener('click', function () { if (!isPhoneMenu()) close(); }); return; }
    a.addEventListener('click', close);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  addEventListener('resize', function () { if (innerWidth > 940) close(); });
})();

// ---- Scroll reveal ----
var reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && reveals.length) {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  reveals.forEach(function (el) { io.observe(el); });
} else {
  reveals.forEach(function (el) { el.classList.add('in'); });
}

// ---- Sticky mobile bar: only after the hero scrolls away ----
(function () {
  var bar = document.querySelector('.mobile-bar');
  var hero = document.querySelector('.hero');
  if (!bar || !hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    bar.classList.toggle('show', !entries[0].isIntersecting);
  }, { threshold: 0.05 }).observe(hero);
})();

// ---- Photo pop-up: any element with data-full opens the large photo ----
(function () {
  var lightbox = document.getElementById('lightbox');
  if (!lightbox) return;
  var lbImg = lightbox.querySelector('img');
  var closeBtn = lightbox.querySelector('.lightbox-close');
  var open = function (src, alt) {
    lbImg.src = src; lbImg.alt = alt || '';
    lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  var close = function () {
    lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; lbImg.src = '';
  };
  document.querySelectorAll('[data-full]').forEach(function (el) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    var go = function () { var img = el.querySelector('img'); open(el.getAttribute('data-full'), img ? img.getAttribute('alt') : ''); };
    el.addEventListener('click', go);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lightbox.classList.contains('open')) close(); });
})();

// ---- Call clicks (safe if no tracking tag is installed) ----
document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
  a.addEventListener('click', function () {
    try { if (typeof gtag === 'function') gtag('event', 'call_click', { event_category: 'lead', event_label: location.pathname }); } catch (e) {}
  });
});

// ---- Estimate form ----
document.querySelectorAll('form.quote-form').forEach(function (form) {
  // Send people to the thank-you page on whatever address the site is being served from.
  var redirect = form.querySelector('input[name="redirect"]');
  if (redirect && /^https?:/.test(location.origin)) redirect.value = location.origin + '/thank-you';
  form.addEventListener('submit', function (ev) {
    // Bot trap: the hidden "botcheck" box is invisible to people; if a bot ticked it, drop the submit silently.
    var hp = form.querySelector('input[name="botcheck"]');
    if (hp && hp.checked) { ev.preventDefault(); return; }
    try { if (typeof gtag === 'function') gtag('event', 'form_submit', { event_category: 'lead', event_label: location.pathname }); } catch (e) {}
  });
});

// ---- Home hero: photo switcher ----
(function () {
  var hx = document.querySelector('[data-hx]');
  if (!hx) return;
  var imgs = hx.querySelectorAll('.hx-media img');
  var tabs = hx.querySelectorAll('.hx-tab');
  var cap = hx.querySelector('[data-hx-cap]');
  var load = function (i) {
    var im = imgs[i];
    if (im && im.getAttribute('data-src')) {
      im.srcset = im.getAttribute('data-srcset');
      im.src = im.getAttribute('data-src');
      im.removeAttribute('data-src'); im.removeAttribute('data-srcset');
    }
  };
  var cur = 0, timer = null;
  var auto = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Move to the next photo every 6.5 seconds, until someone picks one themselves.
  var arm = function () {
    clearTimeout(timer);
    if (auto && !hx.classList.contains('manual') && !document.hidden) timer = setTimeout(function () { show((cur + 1) % tabs.length); }, 6500);
  };
  var show = function (i) {
    cur = i;
    load(i);
    imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
    tabs.forEach(function (t, k) { t.classList.toggle('on', k === i); t.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    if (cap) {
      cap.setAttribute('href', tabs[i].getAttribute('data-link'));
      cap.querySelector('span').textContent = tabs[i].getAttribute('data-cap');
      cap.querySelector('b').textContent = 'See ' + tabs[i].getAttribute('data-label') + ' \u2192';
    }
    load((i + 1) % tabs.length); // have the next photo ready
    arm();
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { hx.classList.add('manual'); show(i); });
  });
  document.addEventListener('visibilitychange', arm);
  load(1);
  arm();
})();

// ---- Footer year ----
document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
