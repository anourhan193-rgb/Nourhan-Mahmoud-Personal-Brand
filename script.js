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

  const SOCIAL_ICONS = {
    whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-3-.2-.3A8 8 0 1 1 12 20Zm4.5-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.1.2-.6.8-.7 1-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.1-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.3-.4c.1-.1.2-.3.2-.4.1-.2 0-.3 0-.4-.1-.1-.5-1.3-.7-1.7-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.4-.2.2-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9.6.3 1.1.4 1.5.5.6.2 1.1.1 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.5-.3Z"/>',
    youtube: '<path d="M21.6 7.2s-.2-1.4-.8-2c-.8-.8-1.6-.8-2-.9C16 4 12 4 12 4s-4 0-6.8.3c-.4 0-1.2 0-2 .9-.6.6-.8 2-.8 2S2 8.9 2 10.4v1.2c0 1.6.2 2.9.2 2.9s.2 1.4.8 2c.8.8 1.8.8 2.2.9 1.6.2 6.8.3 6.8.3s4 0 6.8-.3c.4 0 1.2 0 2-.9.6-.6.8-2 .8-2s.2-1.3.2-2.9v-1.2c0-1.5-.2-3.2-.2-3.2ZM10 15V8.8l5.2 3.1L10 15Z"/>',
    facebook: '<path d="M13.5 21v-7h2.3l.4-2.7h-2.7V9.5c0-.8.2-1.3 1.3-1.3h1.5V5.8c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8v2.7h2.4V21h3.1Z"/>',
    instagram: '<path d="M12 2.2c2.7 0 3 0 4.1.1 1 0 1.5.2 1.9.4.5.2.8.4 1.2.8.4.4.6.7.8 1.2.2.4.4.9.4 1.9.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c0 1-.2 1.5-.4 1.9-.2.5-.4.8-.8 1.2-.4.4-.7.6-1.2.8-.4.2-.9.4-1.9.4-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-1 0-1.5-.2-1.9-.4-.5-.2-.8-.4-1.2-.8-.4-.4-.6-.7-.8-1.2-.2-.4-.4-.9-.4-1.9C2.2 15 2.2 14.7 2.2 12s0-3 .1-4.1c0-1 .2-1.5.4-1.9.2-.5.4-.8.8-1.2.4-.4.7-.6 1.2-.8.4-.2.9-.4 1.9-.4C9 2.2 9.3 2.2 12 2.2Zm0 3.2A6.6 6.6 0 1 0 18.6 12 6.6 6.6 0 0 0 12 5.4Zm0 10.9A4.3 4.3 0 1 1 16.3 12 4.3 4.3 0 0 1 12 16.3Zm6.9-11.1a1.5 1.5 0 1 1-1.5-1.5 1.5 1.5 0 0 1 1.5 1.5Z"/>',
    telegram: '<path d="M21.9 4.4 18.6 20c-.2 1-.9 1.3-1.7.8l-4.7-3.5-2.3 2.2c-.3.3-.5.5-.9.5l.4-4.8 8.6-7.8c.4-.3-.1-.5-.6-.2L7.1 13.4 2.7 12c-1-.3-1-.9.2-1.4l17.8-6.9c.8-.3 1.6.2 1.2 1.1Z"/>',
    tiktok: '<path d="M16.5 3c.3 1.7 1.5 3 3.5 3.2v2.4c-1.3.1-2.5-.3-3.5-1v5.9a5.6 5.6 0 1 1-5.6-5.6c.3 0 .5 0 .8.1v2.5a3.1 3.1 0 1 0 2.2 3V3h2.6Z"/>',
    email: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.3L4.6 7v10h14.8V7L12 12.3Z"/>',
    link: '<path d="M10.6 13.4a1 1 0 0 1 0-1.4l2-2a3 3 0 0 1 4.2 4.2l-1.1 1.1a1 1 0 0 1-1.4-1.4l1.1-1.1a1 1 0 0 0-1.4-1.4l-2 2a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-2 2a3 3 0 0 1-4.2-4.2l1.1-1.1a1 1 0 0 1 1.4 1.4L8.6 11.2a1 1 0 0 0 1.4 1.4l2-2a1 1 0 0 1 1.4 0Z"/>'
  };

  function socialIcon(type) {
    const path = SOCIAL_ICONS[type] || SOCIAL_ICONS.link;
    return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${path}</svg>`;
  }

  function renderContact() {
    const grid = document.getElementById('contact-grid');
    if (!grid) return;
    const section = document.getElementById('contact');
    const navLink = document.getElementById('nav-contact');
    const items = ((C.contact && C.contact.items) || []).filter((item) => item && item.url);
    const hasLinks = items.length > 0;
    if (section) section.style.display = hasLinks ? '' : 'none';
    if (navLink) navLink.style.display = hasLinks ? '' : 'none';
    grid.innerHTML = items.map((item) => {
      const type = String(item.type || 'link').toLowerCase();
      return `<a class="contact-card" href="${item.url}" target="_blank" rel="noopener">
        <span class="contact-icon">${socialIcon(type)}</span>
        <span class="contact-name">${pick(item.label)}</span>
      </a>`;
    }).join('');
  }

  function applyStatic() {
    setText('brand-name', C.brand && C.brand.name);
    setText('brand-sub', C.brand && C.brand.sub);
    setText('nav-about', C.nav && C.nav.about);
    setText('nav-topics', C.nav && C.nav.topics);
    setText('nav-videos', C.nav && C.nav.videos);
    setText('nav-contact', C.nav && C.nav.contact);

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

    setText('contact-label', C.contact && C.contact.label);
    setText('contact-title', C.contact && C.contact.title);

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
    renderContact();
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
