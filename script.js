/* ============================================================
   sarkarhub (Sanskar Sahu) — Interactive & Editable Portfolio
   ============================================================ */

const STORAGE_KEY = 'sarkarhub_portfolio_v1';
const SUPABASE_URL = 'https://fullyneacgfxfyfylqrsv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_TPKtpFdRv9bRWZzT5uQcNg_TNeK4cfo';
const OWNER_SESSION_KEY = 'sarkarhub_owner_v1';
let supabaseClient = null;
let cloudSaveTimer = null;
let cloudReady = false;

let profile = loadProfile();
let activeProjectFilter = 'all';
let typewriterTimer = null;
let revealObserver = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (window.supabase?.createClient) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    await loadCloudProfile();
  }
  renderAll();
  initNavbar();
  initCursorGlow();
  initProjectFilters();
  initContactActions();
  initOwnerLock();   // 🔒 Must run before initEditor
  initEditor();
  initChatbot();
  initNeuralBackground();
});

/* ==================== STATE & HELPERS ==================== */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadProfile() {
  const base = deepClone(window.DEFAULT_PROFILE || {});
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    return {
      ...base,
      ...saved,
      brand: { ...base.brand, ...(saved.brand || {}) },
      hero: { ...base.hero, ...(saved.hero || {}) },
      about: { ...base.about, ...(saved.about || {}) },
      sectionsVisible: { ...base.sectionsVisible, ...(saved.sectionsVisible || {}) },
      contact: { ...base.contact, ...(saved.contact || {}) }
    };
  } catch {
    return base;
  }
}

function saveProfile(showFeedback = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    const statusEl = document.getElementById('edSaveStatus');
    if (statusEl) statusEl.textContent = 'Saved on this device • syncing...';
    if (cloudSaveTimer) clearTimeout(cloudSaveTimer);
    if (supabaseClient) {
      cloudSaveTimer = setTimeout(saveProfileToCloud, 900);
    }
    if (showFeedback) showToast('Changes saved!');
  } catch {
    showToast('Storage full! Try a smaller profile photo.');
  }
}

async function loadCloudProfile() {
  try {
    const { data, error } = await supabaseClient
      .from('portfolio_profiles')
      .select('profile')
      .eq('id', 'main')
      .maybeSingle();
    if (error) throw error;
    if (data?.profile) {
      const base = deepClone(window.DEFAULT_PROFILE || {});
      const saved = data.profile;
      profile = {
        ...base, ...saved,
        brand: { ...base.brand, ...(saved.brand || {}) },
        hero: { ...base.hero, ...(saved.hero || {}) },
        about: { ...base.about, ...(saved.about || {}) },
        sectionsVisible: { ...base.sectionsVisible, ...(saved.sectionsVisible || {}) },
        contact: { ...base.contact, ...(saved.contact || {}) }
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    }
    cloudReady = true;
  } catch (error) {
    console.error('Supabase load error:', error);
    const statusEl = document.getElementById('edSaveStatus');
    if (statusEl) statusEl.textContent = 'Cloud unavailable • using this device';
  }
}

async function saveProfileToCloud() {
  if (!supabaseClient || !cloudReady) return;
  const statusEl = document.getElementById('edSaveStatus');
  try {
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    if (sessionError) throw sessionError;
    const user = sessionData?.session?.user;
    if (!user) {
      if (statusEl) statusEl.textContent = 'Saved on this device • sign in to sync';
      return;
    }
    if (statusEl) statusEl.textContent = 'Saving to cloud...';
    const { error } = await supabaseClient.from('portfolio_profiles').upsert({
      id: 'main', owner_id: user.id, profile, updated_at: new Date().toISOString()
    }, { onConflict: 'id' });
    if (error) throw error;
    if (statusEl) statusEl.textContent = 'Saved to cloud ✓';
  } catch (error) {
    console.error('Supabase save error:', error);
    if (statusEl) statusEl.textContent = 'Cloud save failed • check connection';
    showToast('Could not save to cloud. Your local copy is safe.');
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return '#';
  if (/^(https?:|mailto:|tel:|assets\/|#)/i.test(trimmed)) return trimmed;
  if (/^data:image\//i.test(trimmed)) return trimmed;
  return 'https://' + trimmed;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ==================== RENDER PORTFOLIO ==================== */
function renderAll() {
  renderBrandAndHero();
  renderAbout();
  renderSkills();
  renderProjects();
  renderJourney();
  renderAchievements();
  renderPublications();
  renderTestimonials();
  renderContactAndFooter();
  applySectionVisibility();
  observeReveals();
}

function renderBrandAndHero() {
  const b = profile.brand;
  const h = profile.hero;

  document.title = `${b.prefix}${b.accent} — ${h.fullName} | Portfolio`;
  const navBrand = document.getElementById('navBrand');
  if (navBrand) {
    navBrand.innerHTML = `<span class="brand-dot"></span><span>${escapeHtml(b.prefix)}<span class="accent">${escapeHtml(b.accent)}</span></span>`;
  }

  const navResumeBtn = document.getElementById('navResumeBtn');
  if (navResumeBtn) {
    navResumeBtn.href = safeUrl(h.resumeUrl || 'assets/Sanskar_Sahu_Resume.pdf');
    navResumeBtn.classList.toggle('hidden', !String(h.resumeUrl || '').trim());
  }

  document.getElementById('heroBadgeText').textContent = h.statusBadge;
  document.getElementById('heroName').textContent = h.fullName;
  document.getElementById('heroRolePrefix').textContent = h.headlinePrefix;
  document.getElementById('heroSubtitle').textContent = h.subtitle;

  const statsEl = document.getElementById('heroStats');
  statsEl.innerHTML = (h.stats || [])
    .map(
      (s) => `
      <div class="stat-card">
        <span class="stat-value">${escapeHtml(s.value)}</span>
        <span class="stat-label">${escapeHtml(s.label)}</span>
      </div>`
    )
    .join('');

  restartTypewriter(h.roles && h.roles.length ? h.roles : ['CS Student']);
}

function renderAbout() {
  const a = profile.about;
  const photoImg = document.getElementById('profileImg');
  const placeholder = document.getElementById('profilePlaceholder');
  const initialsEl = document.getElementById('profileInitials');

  if (initialsEl) initialsEl.textContent = a.initials || 'SS';

  if (a.photoUrl && a.photoUrl.trim()) {
    photoImg.src = safeUrl(a.photoUrl);
    photoImg.alt = profile.hero.fullName || 'Profile photo';
    photoImg.classList.remove('hidden');
    placeholder.classList.add('hidden');
  } else {
    photoImg.classList.add('hidden');
    placeholder.classList.remove('hidden');
  }

  document.getElementById('floatTagTop').textContent = a.floatTagTop;
  document.getElementById('floatTagBottom').textContent = a.floatTagBottom;
  document.getElementById('aboutLead').textContent = a.lead;
  document.getElementById('aboutBio1').textContent = a.bio1;
  document.getElementById('aboutBio2').textContent = a.bio2;

  document.getElementById('aboutDetails').innerHTML = (a.details || [])
    .map(
      (d) => `
      <div class="info-item">
        <span class="info-label">${escapeHtml(d.label)}</span>
        <span class="info-value">${escapeHtml(d.value)}</span>
      </div>`
    )
    .join('');
}

function getSkillIcon(color) {
  if (color === 'pink') {
    return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
  }
  if (color === 'violet') {
    return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>';
  }
  if (color === 'amber') {
    return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>';
  }
  return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 0 0-4 4v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4z"/><circle cx="12" cy="15" r="2"/></svg>';
}

function renderSkills() {
  const grid = document.getElementById('skillsGrid');
  grid.innerHTML = (profile.skills || [])
    .map((sk) => {
      const color = ['cyan', 'pink', 'violet', 'amber'].includes(sk.color) ? sk.color : 'cyan';
      const tagsHtml = (sk.tags || []).map((t) => `<span>${escapeHtml(t)}</span>`).join('');
      return `
        <article class="skill-card reveal visible">
          <div class="skill-icon icon-${color}">${getSkillIcon(color)}</div>
          <h3>${escapeHtml(sk.title)}</h3>
          <p class="skill-desc">${escapeHtml(sk.description)}</p>
          <div class="skill-tags">${tagsHtml}</div>
        </article>`;
    })
    .join('');
}

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  grid.innerHTML = (profile.projects || [])
    .map((p, idx) => {
      const bannerIdx = (idx % 4) + 1;
      const num = String(idx + 1).padStart(2, '0');
      const hiddenClass = activeProjectFilter !== 'all' && p.category !== activeProjectFilter ? ' hidden' : '';
      const techHtml = (p.tech || []).map((t) => `<span>${escapeHtml(t)}</span>`).join('');
      const ghLink = p.githubUrl && p.githubUrl.trim() && p.githubUrl.trim() !== '#'
        ? `<a href="${escapeHtml(safeUrl(p.githubUrl))}" target="_blank" rel="noopener" class="project-link">GitHub &rarr;</a>`
        : '';
      const demoLink = p.demoUrl && p.demoUrl.trim() && p.demoUrl.trim() !== '#'
        ? `<a href="${escapeHtml(safeUrl(p.demoUrl))}" target="_blank" rel="noopener" class="project-link accent-link">Live Demo &nearr;</a>`
        : '';

      return `
        <article class="project-card reveal visible${hiddenClass}" data-category="${escapeHtml(p.category || 'dl')}">
          <div class="project-banner banner-${bannerIdx}">
            <span class="project-badge">${escapeHtml(p.badge || p.category || 'Project')}</span>
            <div class="project-number">${num}</div>
          </div>
          <div class="project-body">
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.description)}</p>
            <div class="project-tech">${techHtml}</div>
            <div class="project-links">${ghLink}${demoLink}</div>
          </div>
        </article>`;
    })
    .join('');

  initProjectTilt();
}

function renderJourney() {
  const grid = document.getElementById('timelineGrid');
  grid.innerHTML = (profile.journey || [])
    .map(
      (item) => `
      <div class="timeline-item reveal visible">
        <div class="timeline-dot"></div>
        <div class="timeline-card">
          <span class="timeline-date">${escapeHtml(item.date)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p class="timeline-org">${escapeHtml(item.org)}</p>
          <p>${escapeHtml(item.description)}</p>
        </div>
      </div>`
    )
    .join('');
}

function renderAchievements() {
  const grid = document.getElementById('achievementsGrid');
  grid.innerHTML = (profile.achievements || [])
    .map((ach) => {
      const linkHtml = ach.link && ach.link.trim()
        ? `<a href="${escapeHtml(safeUrl(ach.link))}" class="ach-link" target="_blank" rel="noopener">View Credential &nearr;</a>`
        : '';
      return `
        <div class="achievement-card reveal visible">
          <span class="ach-type">${escapeHtml(ach.type)}</span>
          <h3>${escapeHtml(ach.title)}</h3>
          <p class="ach-issuer">${escapeHtml(ach.issuer)}</p>
          ${linkHtml}
        </div>`;
    })
    .join('');
}

function renderPublications() {
  const grid = document.getElementById('publicationsGrid');
  grid.innerHTML = (profile.publications || [])
    .map((pub) => {
      const linkHtml = pub.link && pub.link.trim()
        ? `<a href="${escapeHtml(safeUrl(pub.link))}" class="ach-link" target="_blank" rel="noopener">Read More &nearr;</a>`
        : '';
      return `
        <article class="pub-card reveal visible">
          <span class="ach-type">${escapeHtml(pub.tag)}</span>
          <h3>${escapeHtml(pub.title)}</h3>
          <p class="pub-venue">${escapeHtml(pub.venue)}</p>
          <p class="pub-summary">${escapeHtml(pub.summary)}</p>
          ${linkHtml}
        </article>`;
    })
    .join('');
}

function renderTestimonials() {
  const grid = document.getElementById('testimonialsGrid');
  grid.innerHTML = (profile.testimonials || [])
    .map(
      (t) => `
      <blockquote class="testimonial-card reveal visible">
        <p class="testimonial-quote">&ldquo;${escapeHtml(t.quote)}&rdquo;</p>
        <footer>
          <div class="testimonial-author">${escapeHtml(t.author)}</div>
          <div class="testimonial-role">${escapeHtml(t.role)}</div>
        </footer>
      </blockquote>`
    )
    .join('');
}

function renderContactAndFooter() {
  const c = profile.contact;
  document.getElementById('emailText').textContent = c.email || '';

  const phoneEl = document.getElementById('phoneText');
  if (c.phone && c.phone.trim()) {
    phoneEl.textContent = c.phone;
    phoneEl.classList.remove('hidden');
  } else {
    phoneEl.classList.add('hidden');
  }

  document.getElementById('socialGrid').innerHTML = (c.socials || [])
    .map(
      (s) => `
      <a href="${escapeHtml(safeUrl(s.url))}" target="_blank" rel="noopener" class="social-card">
        <span class="social-name">${escapeHtml(s.name)}</span>
        <span class="social-handle">${escapeHtml(s.handle)}</span>
      </a>`
    )
    .join('');

  const brandName = `${profile.brand.prefix}${profile.brand.accent}`;
  const footerText = document.getElementById('footerText');
  if (footerText) {
    footerText.innerHTML = `&copy; ${new Date().getFullYear()} <strong>${escapeHtml(brandName)}</strong> &bull; ${escapeHtml(profile.hero.fullName)}.`;
  }
}

function applySectionVisibility() {
  const vis = profile.sectionsVisible || {};
  Object.entries(vis).forEach(([secId, isVisible]) => {
    const section = document.getElementById(secId);
    if (section) section.classList.toggle('hidden', !isVisible);
    const navLink = document.querySelector(`.nav-link[data-section="${secId}"]`);
    if (navLink) navLink.classList.toggle('hidden', !isVisible);
  });
}

/* ==================== UI BEHAVIORS ==================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const links = document.querySelectorAll('.nav-link');

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 36);
    const scrollPos = window.scrollY + 140;
    document.querySelectorAll('main section[id]').forEach((sec) => {
      if (sec.classList.contains('hidden')) return;
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        links.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    links.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

function initCursorGlow() {
  const glow = document.getElementById('cursorGlow');
  if (!glow || window.matchMedia('(hover: none)').matches) return;
  window.addEventListener(
    'mousemove',
    (e) => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    },
    { passive: true }
  );
}

function restartTypewriter(roles) {
  clearTimeout(typewriterTimer);
  const target = document.getElementById('typedRole');
  if (!target || !roles.length) return;

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = false;
  target.textContent = roles[0];

  const tick = () => {
    const current = roles[roleIndex] || '';
    charIndex += isDeleting ? -1 : 1;
    target.textContent = current.slice(0, charIndex);

    let delay = isDeleting ? 40 : 75;
    if (!isDeleting && charIndex >= current.length) {
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex <= 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 350;
    }
    typewriterTimer = setTimeout(tick, delay);
  };

  typewriterTimer = setTimeout(() => {
    isDeleting = true;
    tick();
  }, 1600);
}

function observeReveals() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('visible'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
  }
  elements.forEach((el) => revealObserver.observe(el));
}

function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeProjectFilter = btn.dataset.filter;
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.project-card').forEach((card) => {
        const match = activeProjectFilter === 'all' || card.dataset.category === activeProjectFilter;
        card.classList.toggle('hidden', !match);
      });
    });
  });
}

function initProjectTilt() {
  if (window.matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

function initContactActions() {
  const copyBtn = document.getElementById('copyEmailBtn');
  const form = document.getElementById('contactForm');

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = profile.contact.email || '';
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email}`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const senderEmail = form.email.value.trim();
      const message = form.message.value.trim();
      if (!name || !senderEmail || !message) {
        showToast('Please fill in all fields.');
        return;
      }
      const targetEmail = profile.contact.email || 'sanskar.sahu@example.com';
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi ${profile.hero.fullName},\n\n${message}\n\nFrom: ${name} (${senderEmail})`);
      showToast('Opening your email client...');
      window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
      form.reset();
    });
  }
}

/* ==================== IN-APP PORTFOLIO EDITOR ==================== */
function initEditor() {
  const backdrop = document.getElementById('editorBackdrop');
  const openBtns = [
    document.getElementById('openEditorBtn'),
    document.getElementById('openEditorBtnMobile'),
    document.getElementById('heroEditBtn')
  ];
  const closeBtns = [
    document.getElementById('closeEditorBtn'),
    document.getElementById('doneEditorBtn')
  ];

  const openEditor = () => {
    populateEditorFields();
    backdrop.classList.remove('hidden');
    document.body.classList.add('modal-open');
    document.getElementById('navLinks')?.classList.remove('open');
  };

  const closeEditor = () => {
    backdrop.classList.add('hidden');
    document.body.classList.remove('modal-open');
  };

  openBtns.forEach((btn) => btn && btn.addEventListener('click', openEditor));
  closeBtns.forEach((btn) => btn && btn.addEventListener('click', closeEditor));
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeEditor();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.classList.contains('hidden')) closeEditor();
  });

  // Tab Switching
  document.querySelectorAll('.editor-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.editor-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.editor-panel').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab)?.classList.add('active');
    });
  });

  bindScalarEditorInputs();
  bindPhotoUpload();
  bindRepeaterButtons();
  bindPublishActions();
}

function bindScalarEditorInputs() {
  const bind = (id, getter, setter) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      setter(el.value);
      saveProfile();
      renderAll();
    });
  };

  bind('edBrandPrefix', () => profile.brand.prefix, (v) => { profile.brand.prefix = v; });
  bind('edBrandAccent', () => profile.brand.accent, (v) => { profile.brand.accent = v; });
  bind('edFullName', () => profile.hero.fullName, (v) => { profile.hero.fullName = v; });
  bind('edHeadlinePrefix', () => profile.hero.headlinePrefix, (v) => { profile.hero.headlinePrefix = v; });
  bind('edStatusBadge', () => profile.hero.statusBadge, (v) => { profile.hero.statusBadge = v; });
  bind('edRoles', () => '', (v) => {
    profile.hero.roles = v.split(',').map((s) => s.trim()).filter(Boolean);
  });
  bind('edSubtitle', () => profile.hero.subtitle, (v) => { profile.hero.subtitle = v; });
  bind('edResumeUrl', () => profile.hero.resumeUrl, (v) => { profile.hero.resumeUrl = v; });

  bind('edPhotoUrl', () => profile.about.photoUrl, (v) => {
    profile.about.photoUrl = v;
    updatePhotoPreview();
  });
  bind('edInitials', () => profile.about.initials, (v) => {
    profile.about.initials = v;
    updatePhotoPreview();
  });
  bind('edFloatTop', () => profile.about.floatTagTop, (v) => { profile.about.floatTagTop = v; });
  bind('edFloatBottom', () => profile.about.floatTagBottom, (v) => { profile.about.floatTagBottom = v; });
  bind('edAboutLead', () => profile.about.lead, (v) => { profile.about.lead = v; });
  bind('edAboutBio1', () => profile.about.bio1, (v) => { profile.about.bio1 = v; });
  bind('edAboutBio2', () => profile.about.bio2, (v) => { profile.about.bio2 = v; });

  bind('edEmail', () => profile.contact.email, (v) => { profile.contact.email = v; });
  bind('edPhone', () => profile.contact.phone, (v) => { profile.contact.phone = v; });
}

function updatePhotoPreview() {
  const preview = document.getElementById('edPhotoPreview');
  if (!preview) return;
  if (profile.about.photoUrl && profile.about.photoUrl.trim()) {
    preview.innerHTML = `<img src="${escapeHtml(safeUrl(profile.about.photoUrl))}" alt="Preview" />`;
  } else {
    preview.textContent = profile.about.initials || 'SS';
  }
}

function bindPhotoUpload() {
  const uploadInput = document.getElementById('edPhotoUpload');
  const removeBtn = document.getElementById('removePhotoBtn');

  if (uploadInput) {
    uploadInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 480;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          profile.about.photoUrl = compressed;
          document.getElementById('edPhotoUrl').value = compressed;
          updatePhotoPreview();
          saveProfile(true);
          renderAll();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      profile.about.photoUrl = '';
      document.getElementById('edPhotoUrl').value = '';
      if (uploadInput) uploadInput.value = '';
      updatePhotoPreview();
      saveProfile(true);
      renderAll();
    });
  }
}

function populateEditorFields() {
  document.getElementById('edBrandPrefix').value = profile.brand.prefix || '';
  document.getElementById('edBrandAccent').value = profile.brand.accent || '';
  document.getElementById('edFullName').value = profile.hero.fullName || '';
  document.getElementById('edHeadlinePrefix').value = profile.hero.headlinePrefix || '';
  document.getElementById('edStatusBadge').value = profile.hero.statusBadge || '';
  document.getElementById('edRoles').value = (profile.hero.roles || []).join(', ');
  document.getElementById('edSubtitle').value = profile.hero.subtitle || '';
  document.getElementById('edResumeUrl').value = profile.hero.resumeUrl || '';

  document.getElementById('edPhotoUrl').value = profile.about.photoUrl || '';
  document.getElementById('edInitials').value = profile.about.initials || '';
  document.getElementById('edFloatTop').value = profile.about.floatTagTop || '';
  document.getElementById('edFloatBottom').value = profile.about.floatTagBottom || '';
  document.getElementById('edAboutLead').value = profile.about.lead || '';
  document.getElementById('edAboutBio1').value = profile.about.bio1 || '';
  document.getElementById('edAboutBio2').value = profile.about.bio2 || '';
  updatePhotoPreview();

  document.getElementById('edEmail').value = profile.contact.email || '';
  document.getElementById('edPhone').value = profile.contact.phone || '';

  renderEditorStats();
  renderEditorDetails();
  renderEditorSkills();
  renderEditorProjects();
  renderEditorJourney();
  renderEditorAchievements();
  renderEditorPublications();
  renderEditorTestimonials();
  renderEditorSocials();
  renderSectionToggles();
}

function bindRepeaterButtons() {
  document.getElementById('addStatBtn').addEventListener('click', () => {
    profile.hero.stats.push({ value: '1+', label: 'New Stat' });
    saveProfile();
    renderEditorStats();
    renderAll();
  });
  document.getElementById('addDetailBtn').addEventListener('click', () => {
    profile.about.details.push({ label: 'Field', value: 'Value' });
    saveProfile();
    renderEditorDetails();
    renderAll();
  });
  document.getElementById('addSkillBtn').addEventListener('click', () => {
    profile.skills.push({ title: 'New Category', color: 'cyan', description: 'Short summary', tags: ['Skill 1', 'Skill 2'] });
    saveProfile();
    renderEditorSkills();
    renderAll();
  });
  document.getElementById('addProjectBtn').addEventListener('click', () => {
    profile.projects.push({
      title: 'New AI Project',
      category: 'dl',
      badge: 'Deep Learning',
      description: 'Describe what you built and the results.',
      tech: ['Python', 'PyTorch'],
      githubUrl: 'https://github.com/sarkarhub',
      demoUrl: ''
    });
    saveProfile();
    renderEditorProjects();
    renderAll();
  });
  document.getElementById('addJourneyBtn').addEventListener('click', () => {
    profile.journey.push({
      date: '2026',
      title: 'Role or Degree',
      org: 'Organization / University',
      description: 'Key responsibilities or coursework.'
    });
    saveProfile();
    renderEditorJourney();
    renderAll();
  });
  document.getElementById('addAchievementBtn').addEventListener('click', () => {
    profile.achievements.push({ type: 'Certification', title: 'New Certificate / Award', issuer: 'Issuer Name', link: '#' });
    saveProfile();
    renderEditorAchievements();
    renderAll();
  });
  document.getElementById('addPublicationBtn').addEventListener('click', () => {
    profile.publications.push({ tag: 'Blog', title: 'Article Title', venue: 'Platform • 2026', summary: 'Short summary...', link: '#' });
    saveProfile();
    renderEditorPublications();
    renderAll();
  });
  document.getElementById('addTestimonialBtn').addEventListener('click', () => {
    profile.testimonials.push({ quote: 'Great teammate and quick learner!', author: 'Person Name', role: 'Role / Organization' });
    saveProfile();
    renderEditorTestimonials();
    renderAll();
  });
  document.getElementById('addSocialBtn').addEventListener('click', () => {
    profile.contact.socials.push({ name: 'Website', handle: '@sarkarhub', url: 'https://' });
    saveProfile();
    renderEditorSocials();
    renderAll();
  });
}

function renderEditorStats() {
  const container = document.getElementById('edStatsList');
  container.innerHTML = (profile.hero.stats || [])
    .map(
      (s, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Stat #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-remove="stat" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-grid-2">
          <div class="ed-field"><label>Value</label><input type="text" data-list="stats" data-idx="${i}" data-key="value" value="${escapeHtml(s.value)}" /></div>
          <div class="ed-field"><label>Label</label><input type="text" data-list="stats" data-idx="${i}" data-key="label" value="${escapeHtml(s.label)}" /></div>
        </div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.hero.stats, renderEditorStats);
}

function renderEditorDetails() {
  const container = document.getElementById('edDetailsList');
  container.innerHTML = (profile.about.details || [])
    .map(
      (d, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Detail #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-grid-2">
          <div class="ed-field"><label>Label</label><input type="text" data-idx="${i}" data-key="label" value="${escapeHtml(d.label)}" /></div>
          <div class="ed-field"><label>Value</label><input type="text" data-idx="${i}" data-key="value" value="${escapeHtml(d.value)}" /></div>
        </div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.about.details, renderEditorDetails);
}

function renderEditorSkills() {
  const container = document.getElementById('edSkillsList');
  container.innerHTML = (profile.skills || [])
    .map(
      (sk, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Skill Group #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-grid-2">
          <div class="ed-field"><label>Category Title</label><input type="text" data-idx="${i}" data-key="title" value="${escapeHtml(sk.title)}" /></div>
          <div class="ed-field"><label>Accent Color</label>
            <select data-idx="${i}" data-key="color">
              <option value="cyan" ${sk.color === 'cyan' ? 'selected' : ''}>Cyan</option>
              <option value="pink" ${sk.color === 'pink' ? 'selected' : ''}>Pink</option>
              <option value="violet" ${sk.color === 'violet' ? 'selected' : ''}>Violet</option>
              <option value="amber" ${sk.color === 'amber' ? 'selected' : ''}>Amber</option>
            </select>
          </div>
        </div>
        <div class="ed-field"><label>Short Description</label><input type="text" data-idx="${i}" data-key="description" value="${escapeHtml(sk.description)}" /></div>
        <div class="ed-field"><label>Skills (comma-separated)</label><input type="text" data-idx="${i}" data-key="tags" data-comma="1" value="${escapeHtml((sk.tags || []).join(', '))}" /></div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.skills, renderEditorSkills);
}

function renderEditorProjects() {
  const container = document.getElementById('edProjectsList');
  container.innerHTML = (profile.projects || [])
    .map(
      (p, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Project #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-grid-3">
          <div class="ed-field"><label>Title</label><input type="text" data-idx="${i}" data-key="title" value="${escapeHtml(p.title)}" /></div>
          <div class="ed-field"><label>Filter Category</label>
            <select data-idx="${i}" data-key="category">
              <option value="dl" ${p.category === 'dl' ? 'selected' : ''}>Deep Learning</option>
              <option value="nlp" ${p.category === 'nlp' ? 'selected' : ''}>NLP &amp; GenAI</option>
              <option value="cv" ${p.category === 'cv' ? 'selected' : ''}>Computer Vision</option>
              <option value="web" ${p.category === 'web' ? 'selected' : ''}>Web / Other</option>
            </select>
          </div>
          <div class="ed-field"><label>Banner Badge</label><input type="text" data-idx="${i}" data-key="badge" value="${escapeHtml(p.badge)}" /></div>
        </div>
        <div class="ed-field"><label>Description</label><textarea rows="2" data-idx="${i}" data-key="description">${escapeHtml(p.description)}</textarea></div>
        <div class="ed-field"><label>Tech Stack (comma-separated)</label><input type="text" data-idx="${i}" data-key="tech" data-comma="1" value="${escapeHtml((p.tech || []).join(', '))}" /></div>
        <div class="ed-grid-2">
          <div class="ed-field"><label>GitHub URL</label><input type="text" data-idx="${i}" data-key="githubUrl" value="${escapeHtml(p.githubUrl || '')}" /></div>
          <div class="ed-field"><label>Live Demo URL</label><input type="text" data-idx="${i}" data-key="demoUrl" value="${escapeHtml(p.demoUrl || '')}" /></div>
        </div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.projects, renderEditorProjects);
}

function renderEditorJourney() {
  const container = document.getElementById('edJourneyList');
  container.innerHTML = (profile.journey || [])
    .map(
      (j, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Timeline Item #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-grid-3">
          <div class="ed-field"><label>Date / Duration</label><input type="text" data-idx="${i}" data-key="date" value="${escapeHtml(j.date)}" /></div>
          <div class="ed-field"><label>Degree / Role</label><input type="text" data-idx="${i}" data-key="title" value="${escapeHtml(j.title)}" /></div>
          <div class="ed-field"><label>University / Company</label><input type="text" data-idx="${i}" data-key="org" value="${escapeHtml(j.org)}" /></div>
        </div>
        <div class="ed-field"><label>Highlights / Description</label><textarea rows="2" data-idx="${i}" data-key="description">${escapeHtml(j.description)}</textarea></div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.journey, renderEditorJourney);
}

function renderEditorAchievements() {
  const container = document.getElementById('edAchievementsList');
  container.innerHTML = (profile.achievements || [])
    .map(
      (a, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Achievement #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-grid-2">
          <div class="ed-field"><label>Type (Certification / Hackathon / Coding)</label><input type="text" data-idx="${i}" data-key="type" value="${escapeHtml(a.type)}" /></div>
          <div class="ed-field"><label>Title</label><input type="text" data-idx="${i}" data-key="title" value="${escapeHtml(a.title)}" /></div>
        </div>
        <div class="ed-grid-2">
          <div class="ed-field"><label>Issuer / Details</label><input type="text" data-idx="${i}" data-key="issuer" value="${escapeHtml(a.issuer)}" /></div>
          <div class="ed-field"><label>Credential / Profile Link</label><input type="text" data-idx="${i}" data-key="link" value="${escapeHtml(a.link || '')}" /></div>
        </div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.achievements, renderEditorAchievements);
}

function renderEditorPublications() {
  const container = document.getElementById('edPublicationsList');
  container.innerHTML = (profile.publications || [])
    .map(
      (p, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Article / Research #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-grid-3">
          <div class="ed-field"><label>Tag</label><input type="text" data-idx="${i}" data-key="tag" value="${escapeHtml(p.tag)}" /></div>
          <div class="ed-field"><label>Title</label><input type="text" data-idx="${i}" data-key="title" value="${escapeHtml(p.title)}" /></div>
          <div class="ed-field"><label>Venue / Platform</label><input type="text" data-idx="${i}" data-key="venue" value="${escapeHtml(p.venue)}" /></div>
        </div>
        <div class="ed-field"><label>Summary</label><textarea rows="2" data-idx="${i}" data-key="summary">${escapeHtml(p.summary)}</textarea></div>
        <div class="ed-field"><label>Article Link</label><input type="text" data-idx="${i}" data-key="link" value="${escapeHtml(p.link || '')}" /></div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.publications, renderEditorPublications);
}

function renderEditorTestimonials() {
  const container = document.getElementById('edTestimonialsList');
  container.innerHTML = (profile.testimonials || [])
    .map(
      (t, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Testimonial #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-field"><label>Quote</label><textarea rows="2" data-idx="${i}" data-key="quote">${escapeHtml(t.quote)}</textarea></div>
        <div class="ed-grid-2">
          <div class="ed-field"><label>Author Name</label><input type="text" data-idx="${i}" data-key="author" value="${escapeHtml(t.author)}" /></div>
          <div class="ed-field"><label>Author Role</label><input type="text" data-idx="${i}" data-key="role" value="${escapeHtml(t.role)}" /></div>
        </div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.testimonials, renderEditorTestimonials);
}

function renderEditorSocials() {
  const container = document.getElementById('edSocialsList');
  container.innerHTML = (profile.contact.socials || [])
    .map(
      (s, i) => `
      <div class="ed-item-card">
        <div class="ed-item-head">
          <span class="ed-item-title">Social #${i + 1}</span>
          <button type="button" class="ed-remove-btn" data-idx="${i}">Remove</button>
        </div>
        <div class="ed-grid-3">
          <div class="ed-field"><label>Platform</label><input type="text" data-idx="${i}" data-key="name" value="${escapeHtml(s.name)}" /></div>
          <div class="ed-field"><label>Handle / Label</label><input type="text" data-idx="${i}" data-key="handle" value="${escapeHtml(s.handle)}" /></div>
          <div class="ed-field"><label>Profile URL</label><input type="text" data-idx="${i}" data-key="url" value="${escapeHtml(s.url)}" /></div>
        </div>
      </div>`
    )
    .join('');
  wireListInputs(container, profile.contact.socials, renderEditorSocials);
}

function wireListInputs(container, listRef, rerenderEditor) {
  container.querySelectorAll('input, textarea, select').forEach((el) => {
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      const idx = Number(el.dataset.idx);
      const key = el.dataset.key;
      if (!listRef[idx]) return;
      if (el.dataset.comma === '1') {
        listRef[idx][key] = el.value.split(',').map((s) => s.trim()).filter(Boolean);
      } else {
        listRef[idx][key] = el.value;
      }
      saveProfile();
      renderAll();
    });
  });

  container.querySelectorAll('.ed-remove-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      listRef.splice(idx, 1);
      saveProfile();
      rerenderEditor();
      renderAll();
    });
  });
}

function renderSectionToggles() {
  const labels = {
    about: 'About Section',
    skills: 'Skills & Tech Stack',
    projects: 'Featured Projects',
    journey: 'Education & Experience',
    achievements: 'Certifications & Achievements',
    publications: 'Articles & Publications',
    testimonials: 'Testimonials / Endorsements',
    contact: 'Contact & Socials'
  };

  const container = document.getElementById('edSectionToggles');
  container.innerHTML = Object.entries(labels)
    .map(([key, label]) => {
      const checked = profile.sectionsVisible[key] !== false ? 'checked' : '';
      return `
        <label class="ed-toggle-row">
          <span>${label}</span>
          <input type="checkbox" data-toggle="${key}" ${checked} />
        </label>`;
    })
    .join('');

  container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      profile.sectionsVisible[cb.dataset.toggle] = cb.checked;
      saveProfile();
      applySectionVisibility();
    });
  });
}

function bindPublishActions() {
  document.getElementById('downloadDataJsBtn').addEventListener('click', () => {
    const content =
      '/* Updated via sarkarhub In-App Portfolio Editor */\n' +
      'window.DEFAULT_PROFILE = ' +
      JSON.stringify(profile, null, 2) +
      ';\n';
    downloadFile('profile-data.js', content, 'application/javascript');
    showToast('Downloaded profile-data.js! Replace it in your folder/GitHub repo.');
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    downloadFile('sarkarhub-profile.json', JSON.stringify(profile, null, 2), 'application/json');
    showToast('Backup JSON downloaded!');
  });

  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        profile = { ...deepClone(window.DEFAULT_PROFILE), ...imported };
        saveProfile();
        populateEditorFields();
        renderAll();
        showToast('Backup imported successfully!');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('resetDefaultBtn').addEventListener('click', () => {
    if (!confirm('Reset all edits back to the original template?')) return;
    localStorage.removeItem(STORAGE_KEY);
    profile = deepClone(window.DEFAULT_PROFILE);
    populateEditorFields();
    renderAll();
    showToast('Reset to default template.');
  });
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ==================== NEURAL NETWORK CANVAS ==================== */
function initNeuralBackground() {
  const canvas = document.getElementById('neuralBg');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let nodes = [];
  const mouse = { x: null, y: null, radius: 130 };

  const resize = () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
    const count = Math.min(68, Math.max(28, Math.floor((width * height) / 18000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      r: Math.random() * 2 + 1.4
    }));
  };

  window.addEventListener('resize', resize);
  resize();

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = a.x - mouse.x;
        const dy = a.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius && dist > 0) {
          const force = (mouse.radius - dist) / mouse.radius;
          a.x += (dx / dist) * force * 1.4;
          a.y += (dy / dist) * force * 1.4;
        }
      }

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 245, 212, 0.72)';
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 135) {
          const alpha = (1 - dist / 135) * 0.32;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(155, 93, 229, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  };

  draw();
}

/* ==================== MINI PORTFOLIO CHATBOT ==================== */
function initChatbot() {
  const launcher = document.getElementById('chatLauncher');
  const widget = document.getElementById('chatWidget');
  const closeBtn = document.getElementById('chatCloseBtn');
  const resetBtn = document.getElementById('chatResetBtn');
  const messagesEl = document.getElementById('chatMessages');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  const chips = document.querySelectorAll('.chat-chip');
  const titleEl = document.getElementById('chatTitle');

  if (!launcher || !widget || !messagesEl || !form || !input) return;

  const syncHeaderTitle = () => {
    const brandName = `${profile.brand.prefix || 'sarkar'}${profile.brand.accent || 'hub'}`;
    if (titleEl) titleEl.textContent = `${brandName} AI`;
  };

  const scrollBottom = () => {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const appendMessage = (sender, text, links = []) => {
    const bubble = document.createElement('div');
    bubble.className = `chat-msg ${sender}`;

    const textNode = document.createElement('div');
    textNode.innerHTML = escapeHtml(text).replace(/\n/g, '<br>');
    bubble.appendChild(textNode);

    if (links.length) {
      const linksWrap = document.createElement('div');
      linksWrap.className = 'chat-msg-links';
      links.forEach((lnk) => {
        const a = document.createElement('a');
        a.className = 'chat-msg-link';
        a.href = safeUrl(lnk.href);
        a.textContent = lnk.label;
        if (!lnk.href.startsWith('#')) {
          a.target = '_blank';
          a.rel = 'noopener';
        } else {
          a.addEventListener('click', () => {
            if (window.innerWidth < 600) toggleWidget(false);
          });
        }
        linksWrap.appendChild(a);
      });
      bubble.appendChild(linksWrap);
    }

    messagesEl.appendChild(bubble);
    scrollBottom();
    return bubble;
  };

  const sendWelcome = () => {
    messagesEl.innerHTML = '';
    syncHeaderTitle();
    appendMessage(
      'bot',
      `Hey! I'm the ${profile.brand.prefix}${profile.brand.accent} assistant. Ask me anything about ${profile.hero.fullName}'s skills, AI/ML projects, education, resume, or contact info!`
    );
  };

  const toggleWidget = (forceOpen) => {
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : widget.classList.contains('hidden');
    widget.classList.toggle('hidden', !shouldOpen);
    launcher.setAttribute('aria-expanded', String(shouldOpen));
    if (shouldOpen) {
      syncHeaderTitle();
      if (!messagesEl.children.length) sendWelcome();
      setTimeout(() => input.focus(), 50);
    }
  };

  const handleUserQuery = (rawQuery) => {
    const query = rawQuery.trim();
    if (!query) return;
    if (widget.classList.contains('hidden')) toggleWidget(true);

    appendMessage('user', query);

    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-msg bot';
    typingBubble.innerHTML = '<div class="chat-typing" aria-label="Typing"><span></span><span></span><span></span></div>';
    messagesEl.appendChild(typingBubble);
    scrollBottom();

    setTimeout(() => {
      typingBubble.remove();
      const reply = generateBotReply(query);
      appendMessage('bot', reply.text, reply.links || []);
    }, 320);
  };

  launcher.addEventListener('click', () => toggleWidget());
  closeBtn?.addEventListener('click', () => toggleWidget(false));
  resetBtn?.addEventListener('click', sendWelcome);

  chips.forEach((chip) => {
    chip.addEventListener('click', () => handleUserQuery(chip.dataset.query || chip.textContent));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    handleUserQuery(val);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !widget.classList.contains('hidden')) {
      toggleWidget(false);
    }
  });

  sendWelcome();
}

function generateBotReply(rawQuery) {
  const q = rawQuery.toLowerCase();
  const h = profile.hero || {};
  const a = profile.about || {};
  const c = profile.contact || {};
  const name = h.fullName || 'Sanskar Sahu';

  if (/\b(hi|hello|hey|namaste|yo|hola|sup)\b/.test(q)) {
    return {
      text: `Hi there! 👋 I'm here to help you explore ${name}'s portfolio. Tap a quick topic below or ask about skills, projects, education, or contact links.`,
      links: [
        { label: 'View Projects', href: '#projects' },
        { label: 'Contact Info', href: '#contact' }
      ]
    };
  }

  if (/(resume|cv|download)/.test(q)) {
    const url = h.resumeUrl && h.resumeUrl.trim() ? h.resumeUrl : '#contact';
    return {
      text: url === '#contact'
        ? `${name} hasn't linked a resume file yet—you can request it directly via the contact section!`
        : `Here is ${name}'s resume link. You can also access it anytime from the top navigation bar.`,
      links: [{ label: url === '#contact' ? 'Go to Contact' : 'Open Resume ↗', href: url }]
    };
  }

  if (/(about|who|bio|intro|yourself|sanskar|location|city|university|college|degree)/.test(q)) {
    const detailsText = (a.details || [])
      .slice(0, 4)
      .map((d) => `• ${d.label}: ${d.value}`)
      .join('\n');
    return {
      text: `${a.lead || name}\n\n${detailsText}`,
      links: [{ label: 'About Section', href: '#about' }]
    };
  }

  if (/(skill|tech|stack|language|python|pytorch|tensorflow|ml|ai|framework|tool|c\+\+|java)/.test(q)) {
    const allTags = (profile.skills || []).flatMap((s) => s.tags || []);
    const matchedTag = allTags.find((t) => q.includes(t.toLowerCase()));
    const summary = (profile.skills || [])
      .map((s) => `• ${s.title}: ${(s.tags || []).join(', ')}`)
      .join('\n');

    const prefix = matchedTag
      ? `Yes! ${matchedTag} is part of ${name}'s toolkit.\n\n`
      : `Here is ${name}'s technical stack:\n\n`;

    return {
      text: prefix + summary,
      links: [{ label: 'Explore Skills', href: '#skills' }]
    };
  }

  if (/(project|build|built|work|portfolio|demo|rag|vision|cnn|predict)/.test(q)) {
    const matchedProj = (profile.projects || []).find(
      (p) => q.includes(p.title.toLowerCase()) || (p.tech || []).some((t) => q.includes(t.toLowerCase()))
    );
    if (matchedProj) {
      const links = [{ label: 'See Projects', href: '#projects' }];
      if (matchedProj.githubUrl && matchedProj.githubUrl !== '#') {
        links.push({ label: 'GitHub ↗', href: matchedProj.githubUrl });
      }
      return {
        text: `${matchedProj.title} (${matchedProj.badge})\n${matchedProj.description}\nTech: ${(matchedProj.tech || []).join(', ')}`,
        links
      };
    }

    const list = (profile.projects || [])
      .map((p, i) => `${i + 1}. ${p.title} (${p.badge})`)
      .join('\n');
    return {
      text: `${name}'s featured projects:\n\n${list}`,
      links: [{ label: 'Jump to Projects', href: '#projects' }]
    };
  }

  if (/(education|experience|intern|study|school|timeline|journey|cgpa|grade)/.test(q)) {
    const timelineText = (profile.journey || [])
      .slice(0, 3)
      .map((j) => `• ${j.title} — ${j.org} (${j.date})`)
      .join('\n');
    return {
      text: `${name}'s education & experience highlights:\n\n${timelineText}`,
      links: [{ label: 'View Timeline', href: '#journey' }]
    };
  }

  if (/(cert|achieve|hackathon|award|leetcode|kaggle|coding|research|blog|article|paper)/.test(q)) {
    const achText = (profile.achievements || [])
      .map((ac) => `• ${ac.title} (${ac.issuer})`)
      .join('\n');
    const pubCount = (profile.publications || []).length;
    return {
      text: `Achievements & credentials:\n${achText}${pubCount ? `\n\nPlus ${pubCount} published article/research notes.` : ''}`,
      links: [
        { label: 'Achievements', href: '#achievements' },
        { label: 'Research', href: '#publications' }
      ]
    };
  }

  if (/(contact|email|mail|phone|hire|reach|social|github|linkedin|twitter|instagram|connect)/.test(q)) {
    const links = [{ label: 'Contact Section', href: '#contact' }];
    (c.socials || []).slice(0, 2).forEach((s) => {
      if (s.url && s.url !== '#') links.push({ label: `${s.name} ↗`, href: s.url });
    });
    return {
      text: `You can reach ${name} at ${c.email || 'email in Contact section'}${c.phone ? ` or ${c.phone}` : ''}.\nStatus: ${h.statusBadge}`,
      links
    };
  }

  if (/(edit|change|customize|update)/.test(q)) {
    return {
      text: `You can edit every detail directly on this page! Click the "Edit Profile" button in the top bar to update your photo, bio, skills, projects, and links.`,
      links: []
    };
  }

  return {
    text: `I can tell you about ${name}'s skills, AI/ML projects, education, achievements, resume, or contact links. Try tapping one of the quick buttons below!`,
    links: [
      { label: 'Projects', href: '#projects' },
      { label: 'Skills', href: '#skills' },
      { label: 'Contact', href: '#contact' }
    ]
  };
}


/* ==================== OWNER LOCK / SUPABASE AUTH ==================== */
function initOwnerLock() {
  const applyOwnerState = (unlocked) => {
    document.querySelectorAll('.owner-only').forEach((el) => el.classList.toggle('hidden', !unlocked));
  };

  const backdrop = document.getElementById('pwBackdrop');
  const modal = document.querySelector('.pw-modal');
  const form = document.getElementById('pwForm');
  const emailInput = document.getElementById('pwEmail');
  const pwInput = document.getElementById('pwInput');
  const pwError = document.getElementById('pwError');
  const pwEyeBtn = document.getElementById('pwEyeBtn');

  const openPasswordModal = () => {
    backdrop?.classList.remove('hidden');
    document.body.classList.add('modal-open');
    if (pwError) pwError.classList.add('hidden');
    setTimeout(() => emailInput?.focus(), 80);
  };
  const closePasswordModal = () => {
    backdrop?.classList.add('hidden');
    document.body.classList.remove('modal-open');
  };

  // The editor is unlocked only when Supabase confirms a real signed-in session.
  supabaseClient?.auth.getSession().then(({ data }) => {
    const signedIn = !!data?.session?.user;
    sessionStorage.setItem(OWNER_SESSION_KEY, signedIn ? 'true' : 'false');
    applyOwnerState(signedIn);
  });

  let clickCount = 0;
  let clickTimer = null;
  document.getElementById('footerText')?.addEventListener('click', () => {
    clickCount++;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clickCount = 0; }, 700);
    if (clickCount >= 3) { clickCount = 0; openPasswordModal(); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      if (sessionStorage.getItem(OWNER_SESSION_KEY) === 'true') {
        document.getElementById('editorBackdrop')?.classList.remove('hidden');
        document.body.classList.add('modal-open');
      } else openPasswordModal();
    }
  });

  if (pwEyeBtn && pwInput) {
    pwEyeBtn.addEventListener('click', () => {
      const show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      pwEyeBtn.textContent = show ? '🙈' : '👁️';
    });
  }

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!supabaseClient) {
      if (pwError) { pwError.textContent = 'Cloud login is unavailable. Refresh the page.'; pwError.classList.remove('hidden'); }
      return;
    }
    const email = (emailInput?.value || '').trim();
    const password = pwInput?.value || '';
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Signing in...'; }
    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      sessionStorage.setItem(OWNER_SESSION_KEY, 'true');
      await loadCloudProfile();
      await saveProfileToCloud(); // Creates the first cloud copy if none exists.
      applyOwnerState(true);
      closePasswordModal();
      renderAll();
      showToast('Owner signed in. Cloud sync is enabled.');
      setTimeout(() => {
        const editor = document.getElementById('editorBackdrop');
        if (editor) { editor.classList.remove('hidden'); document.body.classList.add('modal-open'); populateEditorFields(); }
      }, 250);
    } catch (error) {
      console.error('Supabase sign-in error:', error);
      if (pwError) { pwError.textContent = 'Sign-in failed. Check your email and password.'; pwError.classList.remove('hidden'); }
      if (modal) { modal.classList.remove('shake'); void modal.offsetWidth; modal.classList.add('shake'); }
      if (pwInput) { pwInput.value = ''; pwInput.focus(); }
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Sign In'; }
    }
  });

  backdrop?.addEventListener('click', (e) => { if (e.target === backdrop) closePasswordModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop && !backdrop.classList.contains('hidden')) closePasswordModal();
  });
}

