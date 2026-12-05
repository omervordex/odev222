(function () {
  var reduce = false;

  try {
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (error) {
    reduce = false;
  }

  if (!reduce) {
    document.documentElement.classList.add('js-motion');
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.setTimeout(function () {
      if (!document.documentElement.classList.contains('js-motion')) {
        return;
      }

      if (document.documentElement.getAttribute('data-motion-ready') === '1') {
        return;
      }

      document.querySelectorAll([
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
      ].join(',')).forEach(function (el) {
        el.classList.add('is-in');
      });
    }, 1600);
  });
}());
