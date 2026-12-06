/* ==========================================================================
   Sunlight — لوحة التحكم (مجانية بالكامل عبر GitHub API، بدون سيرفر)
   تقرأ المحتوى من content.js وتكتبه مرة أخرى في نفس الملف عبر GitHub.
   ========================================================================== */
(function () {
  const DEFAULT_CONFIG = {
    owner: 'anourhan193-rgb',
    repo: 'Nourhan-Mahmoud-Personal-Brand',
    branch: 'main',
    path: 'content.js'
  };
  const LS = {
    get: (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v))
  };

  // المحتوى الحالي (نسخة قابلة للتعديل)
  const content = JSON.parse(JSON.stringify(window.SITE_CONTENT || {}));

  const config = Object.assign({}, DEFAULT_CONFIG, LS.get('sunlight:gh', {}));
  const token = localStorage.getItem('sunlight:gh-token') || '';

  /* ----------------------- أدوات التعامل مع المسارات ----------------------- */
  const getPath = (obj, path) => path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
  const setPath = (obj, path, value) => {
    const keys = path.split('.');
    let ref = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      if (ref[keys[i]] == null) ref[keys[i]] = {};
      ref = ref[keys[i]];
    }
    ref[keys[keys.length - 1]] = value;
  };

  /* --------------------------- مخطط حقول النموذج --------------------------- */
  const SCHEMA = [
    {
      section: 'هوية المنصة',
      fields: [
        { path: 'brand.name', label: 'اسم المنصة (إنجليزي)' },
        { path: 'brand.nameAr', label: 'اسم المنصة (عربي)' },
        { path: 'brand.logoText', label: 'الحرف/الرمز داخل اللوجو' },
        { path: 'brand.sub', label: 'السطر الفرعي أسفل الاسم', i18n: true }
      ]
    },
    {
      section: 'القائمة العلوية',
      fields: [
        { path: 'nav.about', label: 'رابط: عنّي', i18n: true },
        { path: 'nav.topics', label: 'رابط: المجالات', i18n: true },
        { path: 'nav.videos', label: 'رابط: الفيديوهات', i18n: true },
        { path: 'nav.contact', label: 'رابط: تواصل', i18n: true }
      ]
    },
    {
      section: 'القسم الرئيسي (Hero)',
      fields: [
        { path: 'hero.eyebrow', label: 'سطر صغير فوق العنوان', i18n: true },
        { path: 'hero.line1', label: 'العنوان — السطر الأول', i18n: true },
        { path: 'hero.line2', label: 'العنوان — السطر المميّز', i18n: true },
        { path: 'hero.lead', label: 'النص الوصفي', i18n: true, type: 'textarea' },
        { path: 'hero.ctaPrimary', label: 'الزر الأساسي', i18n: true },
        { path: 'hero.ctaSecondary', label: 'الزر الثانوي', i18n: true },
        { path: 'hero.image', label: 'مسار صورة الهيرو', hint: 'مثال: hero.jpg' },
        { path: 'hero.roleLine', label: 'السطر المهني', i18n: true, type: 'textarea' }
      ]
    },
    {
      section: 'قسم عنّي',
      fields: [
        { path: 'about.label', label: 'العنوان الصغير', i18n: true },
        { path: 'about.title', label: 'العنوان', i18n: true, type: 'textarea' },
        { path: 'about.copy', label: 'النص', i18n: true, type: 'textarea' }
      ]
    },
    {
      section: 'قسم المجالات',
      fields: [
        { path: 'topics.label', label: 'العنوان الصغير', i18n: true },
        { path: 'topics.title', label: 'العنوان', i18n: true }
      ],
      list: {
        path: 'topics.items',
        label: 'مجال',
        fields: [
          { path: 'image', label: 'مسار الصورة', hint: 'مثال: topic-science.jpg أو رابط صورة' },
          { path: 'title', label: 'العنوان', i18n: true },
          { path: 'desc', label: 'الوصف', i18n: true, type: 'textarea' }
        ]
      }
    },
    {
      section: 'قسم الفيديوهات',
      fields: [
        { path: 'videos.label', label: 'العنوان الصغير', i18n: true },
        { path: 'videos.title', label: 'العنوان', i18n: true },
        { path: 'videos.badge', label: 'الشارة (مثال: قريبًا)', i18n: true }
      ],
      list: {
        path: 'videos.items',
        label: 'فيديو',
        fields: [
          { path: 'youtube', label: 'رابط أو معرّف يوتيوب', hint: 'https://youtu.be/xxxxx أو المعرّف' },
          { path: 'category', label: 'التصنيف', i18n: true },
          { path: 'title', label: 'العنوان', i18n: true }
        ]
      }
    },
    {
      section: 'قسم التواصل وروابط الصفحات',
      fields: [
        { path: 'contact.label', label: 'العنوان الصغير', i18n: true },
        { path: 'contact.title', label: 'العنوان', i18n: true }
      ],
      list: {
        path: 'contact.items',
        label: 'رابط',
        fields: [
          { path: 'type', label: 'النوع (الأيقونة)', hint: 'whatsapp / facebook / youtube / instagram / telegram / tiktok / email / link' },
          { path: 'label', label: 'اسم الرابط', i18n: true },
          { path: 'url', label: 'الرابط (URL)', hint: 'مثال: https://wa.me/201012345678 أو mailto:name@mail.com' }
        ]
      }
    },
    {
      section: 'التذييل',
      fields: [{ path: 'footer.tagline', label: 'سطر التذييل', i18n: true }]
    }
  ];

  /* ------------------------------ بناء الحقول ------------------------------ */
  function makeInput(target, path, value, opts = {}) {
    const input = opts.textarea
      ? document.createElement('textarea')
      : document.createElement('input');
    if (!opts.textarea) input.type = 'text';
    input.value = value || '';
    input.addEventListener('input', () => setPath(target, path, input.value));
    return input;
  }

  function buildField(field, target) {
    const wrap = document.createElement('div');
    wrap.className = 'field';
    const label = document.createElement('label');
    label.textContent = field.label;
    wrap.appendChild(label);

    if (field.i18n) {
      const value = getPath(target, field.path) || {};
      const sub = document.createElement('div');
      sub.className = 'sub';
      [['ar', 'العربية'], ['en', 'English']].forEach(([code, name]) => {
        const box = document.createElement('div');
        const tag = document.createElement('span');
        tag.textContent = name;
        box.appendChild(tag);
        const input = makeInput(value, code, value[code], { textarea: field.type === 'textarea' });
        box.appendChild(input);
        sub.appendChild(box);
      });
      wrap.appendChild(sub);
    } else {
      const input = makeInput(target, field.path, getPath(target, field.path), { textarea: field.type === 'textarea' });
      wrap.appendChild(input);
    }

    if (field.hint) {
      const hint = document.createElement('span');
      hint.className = 'hint';
      hint.textContent = field.hint;
      wrap.appendChild(hint);
    }
    return wrap;
  }

  function buildList(listDef, container) {
    const arr = getPath(content, listDef.path) || [];
    setPath(content, listDef.path, arr);

    const card = document.createElement('div');
    card.className = 'card';
    const title = document.createElement('h2');
    title.textContent = `عناصر «${listDef.label}» — ${arr.length}`;
    card.appendChild(title);

    const itemsWrap = document.createElement('div');
    const renderItems = () => {
      itemsWrap.innerHTML = '';
      title.textContent = `عناصر «${listDef.label}» — ${arr.length}`;
      arr.forEach((item, index) => {
        const itemCard = document.createElement('div');
        itemCard.className = 'item-card';
        const head = document.createElement('div');
        head.className = 'item-head';
        const h = document.createElement('strong');
        h.textContent = `${listDef.label} ${index + 1}`;
        const del = document.createElement('button');
        del.className = 'btn danger';
        del.textContent = 'حذف';
        del.addEventListener('click', () => { arr.splice(index, 1); renderItems(); });
        head.appendChild(h);
        head.appendChild(del);
        itemCard.appendChild(head);
        listDef.fields.forEach((f) => itemCard.appendChild(buildField(f, item)));
        itemsWrap.appendChild(itemCard);
      });
    };
    renderItems();
    card.appendChild(itemsWrap);

    const add = document.createElement('button');
    add.className = 'btn add';
    add.textContent = `+ إضافة ${listDef.label}`;
    add.addEventListener('click', () => {
      const template = {};
      listDef.fields.forEach((f) => setPath(template, f.path, f.i18n ? { ar: '', en: '' } : ''));
      arr.push(template);
      renderItems();
    });
    card.appendChild(add);
    container.appendChild(card);
  }

  function buildForm() {
    const container = document.getElementById('content-form');
    container.innerHTML = '';
    SCHEMA.forEach((group) => {
      const card = document.createElement('div');
      card.className = 'card';
      const h2 = document.createElement('h2');
      h2.textContent = group.section;
      card.appendChild(h2);
      group.fields.forEach((f) => card.appendChild(buildField(f, content)));
      container.appendChild(card);
      if (group.list) buildList(group.list, container);
    });
  }

  /* ------------------------------ أدوات GitHub ------------------------------ */
  const b64encode = (str) => {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return btoa(binary);
  };

  const githubHeaders = () => ({
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  });

  function serialize() {
    return '/* ==========================================================================\n' +
      '   Sunlight — محتوى الموقع (يتم تحديثه من لوحة التحكم admin.html)\n' +
      '   ========================================================================== */\n' +
      'window.SITE_CONTENT = ' + JSON.stringify(content, null, 2) + ';\n';
  }

  function setStatus(message, kind) {
    const el = document.getElementById('status');
    el.textContent = message;
    el.className = kind || '';
  }

  async function publish() {
    if (!config.owner || !config.repo || !config.path) {
      setStatus('اكتملي بيانات الربط أولًا (owner / repo / path).', 'err'); return;
    }
    if (!token) { setStatus('أدخلي GitHub Token أولًا.', 'err'); return; }

    setStatus('جارٍ النشر... ⏳');
    const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${config.path}`;
    try {
      const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(config.branch || 'main')}`, { headers: githubHeaders() });
      if (!getRes.ok) throw new Error(`تعذّر قراءة الملف (${getRes.status}). تأكدي من التوكن والصلاحيات.`);
      const meta = await getRes.json();

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, githubHeaders()),
        body: JSON.stringify({
          message: `Update Sunlight content — ${new Date().toLocaleString('ar-EG')}`,
          content: b64encode(serialize()),
          sha: meta.sha,
          branch: config.branch || 'main'
        })
      });
      if (!putRes.ok) {
        const err = await putRes.json().catch(() => ({}));
        throw new Error(err.message || `فشل الحفظ (${putRes.status}).`);
      }
      setStatus('تم النشر بنجاح ✅ سيظهر التحديث على الموقع خلال لحظات.', 'ok');
    } catch (error) {
      setStatus('خطأ: ' + error.message, 'err');
    }
  }

  /* -------------------------------- التهيئة -------------------------------- */
  function initSettings() {
    document.getElementById('cfg-owner').value = config.owner || '';
    document.getElementById('cfg-repo').value = config.repo || '';
    document.getElementById('cfg-branch').value = config.branch || '';
    document.getElementById('cfg-path').value = config.path || '';
    document.getElementById('cfg-token').value = token || '';

    document.getElementById('save-config').addEventListener('click', () => {
      config.owner = document.getElementById('cfg-owner').value.trim();
      config.repo = document.getElementById('cfg-repo').value.trim();
      config.branch = document.getElementById('cfg-branch').value.trim() || 'main';
      config.path = document.getElementById('cfg-path').value.trim() || 'content.js';
      LS.set('sunlight:gh', config);
      localStorage.setItem('sunlight:gh-token', document.getElementById('cfg-token').value.trim());
      setStatus('تم حفظ الإعدادات ✅', 'ok');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSettings();
    buildForm();
    document.getElementById('publish').addEventListener('click', publish);
  });
})();
