(() => {
  'use strict';

  const menuToggle = document.getElementById('menu-toggle');
  const navigation = document.getElementById('primary-navigation');

  const closeMenu = () => {
    if (!menuToggle || !navigation) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    navigation.classList.remove('is-open');
    document.body.classList.remove('menu-is-open');
  };

  // Menú móvil accesible.
  if (menuToggle && navigation) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
      navigation.classList.toggle('is-open', !isOpen);
      document.body.classList.toggle('menu-is-open', !isOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (navigation.classList.contains('is-open') &&
          !navigation.contains(event.target) &&
          !menuToggle.contains(event.target)) closeMenu();
    });
  }

  // Sincroniza el gradiente nocturno con el comienzo del bloque de estudios.
  // Así el cambio termina justo cuando el texto pasa a colores claros.
  const articleContent = document.querySelector('.article-content');
  const nightSection = articleContent?.querySelector('.article-section--studies');
  const paradigmSection = articleContent?.querySelector('.paradigm-section');

  if (articleContent && nightSection) {
    const updateNightGradient = () => {
      const articleHeight = articleContent.scrollHeight;
      if (!articleHeight) return;

      const articleTop = articleContent.getBoundingClientRect().top;
      const nightStart = nightSection.getBoundingClientRect().top - articleTop;
      const transitionEnd = (nightStart / articleHeight) * 100;
      const transitionWidth = 0.6;
      const offsets = [0, 0.12, 0.24, 0.36, 0.48, 0.6];

      offsets.forEach((offset, index) => {
        const stop = Math.max(0, transitionEnd - transitionWidth + offset);
        articleContent.style.setProperty(`--night-stop-${index + 1}`, `${stop}%`);
      });

      // Desde el inicio de la sección 05, el azul se funde progresivamente en negro.
      if (paradigmSection) {
        const paradigmRect = paradigmSection.getBoundingClientRect();
        const paradigmStart = Math.max(0, ((paradigmRect.top - articleTop) / articleHeight) * 100);
        const paradigmEnd = Math.min(100, ((paradigmRect.bottom - articleTop) / articleHeight) * 100);
        const paradigmSpan = Math.max(0.6, paradigmEnd - paradigmStart);
        articleContent.style.setProperty('--black-stop-1', `${paradigmStart}%`);
        articleContent.style.setProperty('--black-stop-2', `${paradigmStart + paradigmSpan * 0.48}%`);
        articleContent.style.setProperty('--black-stop-3', `${paradigmEnd}%`);
      }
    };

    updateNightGradient();
    window.addEventListener('resize', updateNightGradient, { passive: true });

    if ('ResizeObserver' in window) {
      const nightGradientObserver = new ResizeObserver(updateNightGradient);
      nightGradientObserver.observe(articleContent);
    }
  }

  // Barra de progreso de lectura.
  const progressBar = document.getElementById('reading-progress-bar');
  let progressTicking = false;
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    progressTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!progressTicking) {
      window.requestAnimationFrame(updateProgress);
      progressTicking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  // Aparición progresiva, desactivada para usuarios que reducen el movimiento.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.reveal');
  revealItems.forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${(index % 3) * 55}ms`);
  });
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Mantiene el índice sincronizado con la sección que se está leyendo.
  const articleSections = document.querySelectorAll('.article-section[id], .paradigm-section[id]');
  const indexLinks = document.querySelectorAll('.article-index a[href^="#"]');
  if ('IntersectionObserver' in window && articleSections.length && indexLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        indexLinks.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-22% 0px -62% 0px', threshold: 0 });
    articleSections.forEach((section) => sectionObserver.observe(section));
  }
})();
