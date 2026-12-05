const toggle = document.querySelector('[data-nav-toggle]');
const nav = document.querySelector('[data-nav]');

function closeNav() {
  if (!toggle || !nav) {
    return;
  }

  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
}

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      closeNav();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeNav();
    }
  });
}

const inquiryForm = document.querySelector('[data-inquiry-form]');

if (inquiryForm) {
  inquiryForm.addEventListener('submit', () => {
    const button = inquiryForm.querySelector('[type="submit"]');
    if (button) {
      button.disabled = true;
      button.textContent = 'Gönderiliyor';
    }
  });
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const LEAVE_MS = 180;
let leaving = false;

function motionAllowed() {
  return !prefersReducedMotion.matches;
}

function shouldLeave(anchor, event) {
  if (!motionAllowed() || leaving || !anchor || event.defaultPrevented) {
    return false;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return false;
  }

  if (anchor.target && anchor.target !== '_self') {
    return false;
  }

  if (anchor.hasAttribute('download')) {
    return false;
  }

  const href = anchor.getAttribute('href');
  if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) {
    return false;
  }

  let url;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch (error) {
    return false;
  }

  if (url.origin !== window.location.origin) {
    return false;
  }

  const sameDocument = url.pathname === window.location.pathname && url.search === window.location.search;
  if ((sameDocument && url.hash) || url.href === window.location.href) {
    return false;
  }

  return true;
}

function leaveThen(navigate) {
  const main = document.getElementById('content');
  const footer = document.querySelector('.site-footer');
  [main, footer].forEach((el) => {
    if (!el) {
      return;
    }

    el.style.animation = 'none';
  });
  void document.body.offsetWidth;

  let done = false;
  leaving = true;
  document.body.classList.add('is-leaving');

  const go = () => {
    if (done) {
      return;
    }

    done = true;
    navigate();
  };

  if (main) {
    main.addEventListener('transitionend', (event) => {
      if (event.target === main && event.propertyName === 'opacity') {
        go();
      }
    });
  }

  window.setTimeout(go, LEAVE_MS + 70);
}

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : event.target && event.target.parentElement;
  const anchor = target && target.closest ? target.closest('a') : null;
  if (!anchor || !shouldLeave(anchor, event)) {
    return;
  }

  event.preventDefault();
  const destination = anchor.href;
  leaveThen(() => {
    window.location.href = destination;
  });
});

const catalogForm = document.querySelector('.catalog-filters');

if (catalogForm) {
  catalogForm.addEventListener('submit', (event) => {
    if (!motionAllowed() || leaving) {
      return;
    }

    event.preventDefault();
    leaveThen(() => {
      catalogForm.submit();
    });
  });
}

function replayEnter() {
  leaving = false;
  document.body.classList.remove('is-leaving');
  const nodes = document.querySelectorAll('main#content, .site-footer, .hero-copy > *, .hero-media img, .is-intro');
  nodes.forEach((el) => {
    el.style.animation = 'none';
  });
  void document.body.offsetWidth;
  nodes.forEach((el) => {
    el.style.animation = '';
  });
}

window.addEventListener('pageshow', (event) => {
  closeNav();
  leaving = false;

  if (event.persisted) {
    replayEnter();
    return;
  }

  document.body.classList.remove('is-leaving');
});

const revealSelector = [
  '.section-heading',
  '.product-card',
  '.category-tile',
  '.ig-card',
  '.ig-follow',
  '.editorial > .editorial-photo',
  '.editorial > div',
  '.location-panel',
  '.catalog-tools',
  '.empty-state',
  '.detail-media',
  '.detail-copy',
  '.contact-layout > div',
  '.quiz-shell > .eyebrow',
  '.quiz-shell > h1',
  '.quiz-shell > .lede'
].join(',');

function revealTarget(child) {
  if (child.matches('.product-card, .ig-card, .category-tile, .editorial-photo, .detail-media, .detail-copy, .eyebrow, h1, .lede')) {
    return child;
  }

  return child.querySelector('.product-card, .ig-card, .category-tile') || child;
}

function prepareReveals() {
  if (!motionAllowed()) {
    return;
  }

  document.documentElement.setAttribute('data-motion-ready', '1');

  [
    '.featured-grid',
    '.ig-grid',
    '.category-row',
    '.row',
    '.editorial',
    '.detail-layout',
    '.contact-layout',
    '.quiz-shell'
  ].forEach((selector) => {
    document.querySelectorAll(selector).forEach((group) => {
      Array.prototype.forEach.call(group.children, (child, index) => {
        revealTarget(child).style.setProperty('--reveal-delay', `${Math.min(index, 8) * 60}ms`);
      });
    });
  });

  const nodes = Array.from(document.querySelectorAll(revealSelector));
  if (!nodes.length || !('IntersectionObserver' in window)) {
    nodes.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: '0px 0px -32px 0px',
    threshold: 0.01
  });

  const viewHeight = window.innerHeight || document.documentElement.clientHeight;
  nodes.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const inFirstView = rect.top < viewHeight * 0.84 && rect.bottom > 0;
    if (inFirstView) {
      el.classList.add('is-intro');
      return;
    }

    observer.observe(el);
  });

  window.setTimeout(() => {
    nodes.forEach((el) => {
      if (el.classList.contains('is-in') || el.classList.contains('is-intro')) {
        return;
      }

      const rect = el.getBoundingClientRect();
      if (rect.top < viewHeight * 0.9 && rect.bottom > 0) {
        el.classList.add('is-in');
      }
    });
  }, 900);
}

prepareReveals();
