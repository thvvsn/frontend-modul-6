let scrollRevealObserver = null;

function getScrollRevealObserver() {
  if (scrollRevealObserver) {
    return scrollRevealObserver;
  }
  if (!('IntersectionObserver' in window)) {
    return null;
  }
  scrollRevealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: '0px 0px -24px 0px',
    }
  );
  return scrollRevealObserver;
}

function initScrollAnimations(root = document) {
  if (!root) {
    return;
  }
  const elements = [];
  if (root instanceof Element && root.classList.contains('reveal') && !root.classList.contains('is-visible')) {
    elements.push(root);
  }
  const nested = root.querySelectorAll ? root.querySelectorAll('.reveal:not(.is-visible)') : [];
  nested.forEach((el) => elements.push(el));

  if (elements.length === 0) {
    return;
  }

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const observer = prefersReducedMotion ? null : getScrollRevealObserver();

  elements.forEach((el) => {
    const delay = el.dataset.delay;
    if (delay) {
      el.style.setProperty('--reveal-delay', `${delay}ms`);
    }
    if (!observer) {
      el.classList.add('is-visible');
    } else {
      observer.observe(el);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations(document);
});
