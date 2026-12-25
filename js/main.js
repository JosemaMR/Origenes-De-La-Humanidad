(() => {
  'use strict';

  const menuToggle = document.getElementById('menu-toggle');
  const navigation = document.getElementById('primary-navigation');

  // Selector editorial: Manuel (artículo 01) se muestra por defecto.
  const articleSwitcher = document.getElementById('article-switcher');
  const articleSwitcherTrigger = document.getElementById('article-switcher-trigger');
  const articleSwitcherMenu = document.getElementById('article-switcher-menu');
  const articleSwitcherCurrent = document.getElementById('article-switcher-current');
  const articleOptions = articleSwitcher?.querySelectorAll('[data-article-option]') ?? [];
  const articleViews = document.querySelectorAll('[data-article-view]');
  const footerArticleNumber = document.getElementById('footer-article-number');
  const footerArticleTitle = document.getElementById('footer-article-title');
  const navBibliographyLink = document.getElementById('nav-bibliography-link');
  const backToTopLink = document.querySelector('.back-to-top');

  const closeArticleMenu = (restoreFocus = false) => {
    if (!articleSwitcherTrigger || !articleSwitcherMenu) return;
    articleSwitcherMenu.hidden = true;
    articleSwitcherTrigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) articleSwitcherTrigger.focus();
  };

  const selectArticle = (articleKey) => {
    const articleData = {
      manuel: {
        number: 'ARTÍCULO 01',
        footerNumber: 'HISTORIA UHU / ARTÍCULO 01',
        footerTitle: 'DESCUBRIMIENTO DEL AUSTRALOPITHECUS USIKU',
        pageTitle: 'Descubrimiento del Australopithecus usiku — Manuel López Asensio | Historia UHU'
      },
      laura: {
        number: 'ARTÍCULO 02',
        footerNumber: 'HISTORIA UHU / ARTÍCULO 02',
        footerTitle: 'LAS NUEVAS TECNOLOGÍAS APLICADAS AL ESTUDIO DE LA EVOLUCIÓN HUMANA',
        pageTitle: 'Las nuevas tecnologías aplicadas al estudio de la evolución humana — Laura Vázquez Fernández | Historia UHU'
      }
    };
    const selected = articleData[articleKey];
    if (!selected) return;

    articleViews.forEach((view) => {
      view.hidden = view.dataset.articleView !== articleKey;
    });
    articleOptions.forEach((option) => {
      if (option.dataset.articleOption === articleKey) option.setAttribute('aria-current', 'page');
      else option.removeAttribute('aria-current');
    });
    if (articleSwitcherCurrent) articleSwitcherCurrent.textContent = selected.number;
    if (articleSwitcherTrigger) articleSwitcherTrigger.setAttribute('aria-label', `Artículo seleccionado: ${selected.number}. Seleccionar otro artículo`);
    if (footerArticleNumber) footerArticleNumber.textContent = selected.footerNumber;
    if (footerArticleTitle) footerArticleTitle.textContent = selected.footerTitle;
    if (navBibliographyLink) navBibliographyLink.href = articleKey === 'laura' ? '#laura-bibliografia' : '#bibliografia';
    if (backToTopLink) backToTopLink.href = articleKey === 'laura' ? '#laura-article-top' : '#manuel-article-top';
    document.title = selected.pageTitle;
    document.body.classList.toggle('is-laura-view', articleKey === 'laura');
    // Recalcula la transición de color de Manuel al mostrar el artículo que estaba oculto.
    window.dispatchEvent(new Event('resize'));

    closeArticleMenu();
    closeMenu();
    if (window.location.hash && window.location.protocol !== 'file:') {
      history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    updateProgress();
  };

  if (articleSwitcher && articleSwitcherTrigger && articleSwitcherMenu) {
    articleSwitcherTrigger.addEventListener('click', () => {
      const shouldOpen = articleSwitcherTrigger.getAttribute('aria-expanded') !== 'true';
      articleSwitcherMenu.hidden = !shouldOpen;
      articleSwitcherTrigger.setAttribute('aria-expanded', String(shouldOpen));
    });

    articleOptions.forEach((option) => {
      option.addEventListener('click', () => selectArticle(option.dataset.articleOption));
    });

    document.addEventListener('click', (event) => {
      if (!articleSwitcher.contains(event.target)) closeArticleMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !articleSwitcherMenu.hidden) closeArticleMenu(true);
    });
  }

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

  // Sincroniza exclusivamente el gradiente del artículo de Manuel con sus secciones oscuras.
  const articleContents = document.querySelectorAll('.article-view--manuel .article-content');
  if (articleContents.length) {
    const updateNightGradients = () => {
      articleContents.forEach((articleContent) => {
        const nightSection = articleContent.querySelector('.article-section--studies');
        const finalDarkSection = articleContent.querySelector('.paradigm-section');
        if (!nightSection) return;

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

        if (finalDarkSection) {
          const finalRect = finalDarkSection.getBoundingClientRect();
          const finalStart = Math.max(0, ((finalRect.top - articleTop) / articleHeight) * 100);
          const finalEnd = Math.min(100, ((finalRect.bottom - articleTop) / articleHeight) * 100);
          const finalSpan = Math.max(0.6, finalEnd - finalStart);
          articleContent.style.setProperty('--black-stop-1', `${finalStart}%`);
          articleContent.style.setProperty('--black-stop-2', `${finalStart + finalSpan * 0.48}%`);
          articleContent.style.setProperty('--black-stop-3', `${finalEnd}%`);
        }
      });
    };

    updateNightGradients();
    window.addEventListener('resize', updateNightGradients, { passive: true });
    if ('ResizeObserver' in window) {
      const nightGradientObserver = new ResizeObserver(updateNightGradients);
      articleContents.forEach((articleContent) => nightGradientObserver.observe(articleContent));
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
