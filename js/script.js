/* ===========================================================
   STACKLY — core script
   =========================================================== */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- PRELOADER ---------- */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    document.body.classList.add('lock');
    const finish = () => {
      preloader.classList.add('hide');
      document.body.classList.remove('lock');
      setTimeout(() => preloader.remove(), 800);
    };
    // minimum show time so the animation is felt, even on cached loads
    const minTime = new Promise(res => setTimeout(res, 1100));
    const loaded = new Promise(res => {
      if (document.readyState === 'complete') res();
      else window.addEventListener('load', res);
    });
    Promise.all([minTime, loaded]).then(finish);
  }

  /* ---------- NAV: scrolled state ---------- */
  const nav = document.querySelector('header.site-nav');
  const onScroll = () => {
    if (!nav) return;
    if (window.scrollY > 30) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');

    const toTop = document.getElementById('toTop');
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- MOBILE NAV ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      toggle.classList.toggle('open');
      toggle.setAttribute('aria-expanded', links.classList.contains('open'));
    });
    // mobile dropdown toggle for "Services"
    document.querySelectorAll('.has-dropdown > .nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 980) {
          e.preventDefault();
          link.parentElement.classList.toggle('open');
        }
      });
    });
    // close menu when a real link is tapped
    links.querySelectorAll('a:not(.nav-link)').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.classList.remove('open');
      });
    });
  }

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- CARD SPOTLIGHT (mouse-follow glow) ---------- */
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  /* ---------- PIPELINE STEP CYCLER (hero visual) ---------- */
  const steps = document.querySelectorAll('.pipeline-step');
  if (steps.length) {
    let i = 0;
    setInterval(() => {
      steps.forEach(s => s.classList.remove('active'));
      steps[i].classList.add('active');
      i = (i + 1) % steps.length;
    }, 1800);
  }

  /* ---------- FAQ ACCORDION ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.faq-item').forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------- LOGIN MODAL ---------- */
  const modal = document.getElementById('loginModal');
  if (modal) {
    const openModal = () => {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lock');
      // close mobile menu behind it, if open
      if (links) { links.classList.remove('open'); }
      if (toggle) { toggle.classList.remove('open'); }
    };
    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lock');
    };
    document.querySelectorAll('.js-login').forEach(btn => {
      btn.addEventListener('click', (e) => { e.preventDefault(); openModal(); });
    });
    modal.querySelectorAll('.modal-close').forEach(btn => btn.addEventListener('click', closeModal));
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }

  /* ---------- BACK TO TOP ---------- */
  const toTop = document.getElementById('toTop');
  if (toTop) {
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- CONTACT / FORM DEMO SUBMIT ---------- */
  document.querySelectorAll('form[data-demo-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = 'Sending…';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = 'Message sent ✓';
        setTimeout(() => {
          btn.textContent = original;
          btn.disabled = false;
          form.reset();
        }, 2200);
      }, 900);
    });
  });

  /* ---------- ANIMATED COUNTERS ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const decimals = el.dataset.count.includes('.') ? 1 : 0;
        let start = 0;
        const duration = 1400;
        const startTime = performance.now();
        const step = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const val = start + (target - start) * eased;
          el.textContent = val.toFixed(decimals) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---------- NAV: reflect logged-in session everywhere ---------- */
  const navLogins = document.querySelectorAll('.js-nav-login');
  if (navLogins.length) {
    let storedName = '';
    try { storedName = localStorage.getItem('stackly_user_name') || ''; } catch (err) { /* storage unavailable */ }

    if (storedName) {
      const firstName = storedName.split(' ')[0];
      const inServices = window.location.pathname.includes('/services/');
      const dashHref = inServices ? '../dashboard.html' : 'dashboard.html';

      navLogins.forEach((el) => {
        el.textContent = firstName;
        el.setAttribute('href', dashHref);
        el.classList.add('nav-logged-in');
        el.setAttribute('title', 'Go to your dashboard');
      });
    }
  }

});
