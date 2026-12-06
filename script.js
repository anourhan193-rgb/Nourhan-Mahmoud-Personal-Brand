/* ==========================================================================
   Sunlight — منطق الموقع: الترجمة (عربي/إنجليزي) + عرض المحتوى + القائمة
   ========================================================================== */
(function () {
  const C = window.SITE_CONTENT || {};
  const root = document.documentElement;

  let lang = localStorage.getItem('sunlight:lang') || 'ar';

  const pick = (value) => {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    return value[lang] ?? value.ar ?? value.en ?? '';
  };

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value != null) el.textContent = pick(value);
  };

  const setAttr = (id, attr, value) => {
    const el = document.getElementById(id);
    if (el && value) el.setAttribute(attr, value);
  };

  // يحوّل أي صيغة من روابط يوتيوب إلى معرّف الفيديو
  const youTubeId = (input) => {
    if (!input) return '';
    const value = String(input).trim();
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/,
      /^([A-Za-z0-9_-]{6,})$/
    ];
    for (const re of patterns) {
      const m = value.match(re);
      if (m) return m[1];
    }
    return '';
  };

  function renderTopics() {
    const grid = document.getElementById('topic-grid');
    if (!grid) return;
    const items = (C.topics && C.topics.items) || [];
    grid.innerHTML = items.map((item, index) => {
      const num = String(index + 1).padStart(2, '0');
      const image = item.image ? `<img src="${item.image}" alt="${pick(item.title)}" loading="lazy">` : '';
      return `
        <article class="topic-card">
          <div class="topic-media">
            <span class="topic-number">${num}</span>
            ${image}
          </div>
          <div class="topic-body">
            <h3>${pick(item.title)}</h3>
            <p>${pick(item.desc)}</p>
          </div>
        </article>`;
    }).join('');
  }

  function renderVideos() {
    const grid = document.getElementById('video-grid');
    if (!grid) return;
    const items = (C.videos && C.videos.items) || [];
    grid.innerHTML = items.map((item) => {
      const id = youTubeId(item.youtube);
      const media = id
        ? `<div class="video-frame"><iframe src="https://www.youtube.com/embed/${id}" title="${pick(item.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
        : `<div class="video-frame"><span class="video-placeholder">▶</span></div>`;
      return `
        <article class="video-card">
          ${media}
          <div class="video-body">
            <p class="video-category">${pick(item.category)}</p>
            <h3>${pick(item.title)}</h3>
          </div>
        </article>`;
    }).join('');
  }

  function applyStatic() {
    setText('brand-name', C.brand && C.brand.name);
    setText('brand-sub', C.brand && C.brand.sub);
    setText('nav-about', C.nav && C.nav.about);
    setText('nav-topics', C.nav && C.nav.topics);
    setText('nav-videos', C.nav && C.nav.videos);

    const hero = C.hero || {};
    setText('hero-eyebrow', hero.eyebrow);
    setText('hero-line1', hero.line1);
    setText('hero-line2', hero.line2);
    setText('hero-lead', hero.lead);
    setText('hero-cta1', hero.ctaPrimary);
    setText('hero-cta2', hero.ctaSecondary);
    setAttr('hero-image', 'src', hero.image);

    setText('about-label', C.about && C.about.label);
    setText('about-title', C.about && C.about.title);
    setText('about-copy', C.about && C.about.copy);
    setText('owner-line', hero.roleLine);

    setText('topics-label', C.topics && C.topics.label);
    setText('topics-title', C.topics && C.topics.title);
    setText('videos-label', C.videos && C.videos.label);
    setText('videos-title', C.videos && C.videos.title);
    setText('videos-badge', C.videos && C.videos.badge);

    setText('footer-name', C.brand && C.brand.name);
    setText('footer-name-en', C.brand && C.brand.name);
    setText('footer-tagline', C.footer && C.footer.tagline);
  }

  function applyLanguage(next) {
    lang = next;
    localStorage.setItem('sunlight:lang', lang);
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const button = document.getElementById('language-button');
    if (button) button.textContent = lang === 'ar' ? 'English' : 'العربية';
    document.title = lang === 'ar' ? 'Sunlight | نور الشمس' : 'Sunlight | Science Learning Platform';
    applyStatic();
    renderTopics();
    renderVideos();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('language-button');
    if (button) button.addEventListener('click', () => applyLanguage(lang === 'ar' ? 'en' : 'ar'));

    const menuButton = document.querySelector('.menu-button');
    const navLinks = document.getElementById('nav-links');
    if (menuButton && navLinks) {
      menuButton.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuButton.setAttribute('aria-expanded', String(open));
      });
      navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('open');
          menuButton.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    applyLanguage(lang);
  });

  // إتاحة تحديث الواجهة لصفحة التحكم بعد الحفظ
  window.SunlightUI = { refresh: () => applyLanguage(lang), setLanguage: applyLanguage };
})();
