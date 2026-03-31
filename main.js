/* ===================================================
   MAIN.JS — Portfólio RM
   =================================================== */

(function () {
  'use strict';

  /* --------------------------------------------------
     NAV — scroll spy + sticky effect + hamburger
  -------------------------------------------------- */

  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  const allNavLinks = document.querySelectorAll('.nav-links a');

  // Sticky + glassmorphism on scroll
  function handleNavScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // Hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', String(!isOpen));
      hamburger.setAttribute('aria-label', isOpen ? 'Abrir menu' : 'Fechar menu');
      navLinks.classList.toggle('nav-open');
      document.body.classList.toggle('no-scroll');
    });

    // Close on link click (mobile)
    allNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Abrir menu');
        navLinks.classList.remove('nav-open');
        document.body.classList.remove('no-scroll');
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('nav-open')) {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Abrir menu');
        navLinks.classList.remove('nav-open');
        document.body.classList.remove('no-scroll');
        hamburger.focus();
      }
    });
  }

  // Scroll spy
  const sections = document.querySelectorAll('section[id]');

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          allNavLinks.forEach(a => a.classList.remove('active'));
          const link = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
          if (link) link.classList.add('active');
        }
      });
    },
    { threshold: 0.35 }
  );

  sections.forEach(s => spyObserver.observe(s));

  /* --------------------------------------------------
     SCROLL REVEAL — Intersection Observer
  -------------------------------------------------- */

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* --------------------------------------------------
     STAT COUNTERS — animated counting on reveal
  -------------------------------------------------- */

  function animateCounter(el) {
    const target  = parseInt(el.getAttribute('data-target'), 10);
    const suffix  = el.getAttribute('data-suffix') || '';
    const duration = 1500; // ms
    const startTime = performance.now();

    function easeOutExpo(t) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function tick(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOutExpo(progress);
      const current  = Math.round(eased * target);

      // Format thousands
      el.textContent = target >= 1000
        ? current.toLocaleString('pt-BR') + suffix
        : current + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const counter = entry.target.querySelector('.stat-number[data-target]');
          if (counter) animateCounter(counter);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('.stat-card').forEach(card => counterObserver.observe(card));

  /* --------------------------------------------------
     PROTOCOL TABS
  -------------------------------------------------- */

  const tabButtons = document.querySelectorAll('.tab-btn[role="tab"]');
  const tabPanels  = document.querySelectorAll('.tab-panel[role="tabpanel"]');

  function activateTab(selectedBtn) {
    tabButtons.forEach(btn => {
      btn.setAttribute('aria-selected', 'false');
    });
    tabPanels.forEach(panel => {
      panel.hidden = true;
    });

    selectedBtn.setAttribute('aria-selected', 'true');
    const targetId = selectedBtn.getAttribute('data-target');
    const targetPanel = document.getElementById(targetId);
    if (targetPanel) {
      targetPanel.hidden = false;
      // Smooth fade-in
      targetPanel.style.animation = 'none';
      targetPanel.offsetHeight; // reflow
      targetPanel.style.animation = 'slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) both';
    }
  }

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn));

    // Keyboard navigation within tablist
    btn.addEventListener('keydown', (e) => {
      const btns = Array.from(tabButtons);
      const idx  = btns.indexOf(btn);
      let newIdx;

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        newIdx = (idx + 1) % btns.length;
        btns[newIdx].focus();
        activateTab(btns[newIdx]);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        newIdx = (idx - 1 + btns.length) % btns.length;
        btns[newIdx].focus();
        activateTab(btns[newIdx]);
      } else if (e.key === 'Home') {
        e.preventDefault();
        btns[0].focus();
        activateTab(btns[0]);
      } else if (e.key === 'End') {
        e.preventDefault();
        btns[btns.length - 1].focus();
        activateTab(btns[btns.length - 1]);
      }
    });
  });

  /* --------------------------------------------------
     CONTACT FORM — validation + mock submit
  -------------------------------------------------- */

  const form       = document.getElementById('contact-form');
  const submitBtn  = document.getElementById('submit-btn');
  const feedback   = document.getElementById('form-feedback');

  if (!form) return;

  function getErrorMessage(input) {
    if (input.validity.valueMissing) return 'Este campo é obrigatório.';
    if (input.validity.typeMismatch && input.type === 'email') return 'Digite um e-mail válido.';
    if (input.validity.tooShort) return `Mínimo de ${input.minLength} caracteres.`;
    return 'Valor inválido.';
  }

  function showFieldError(input, message) {
    clearFieldError(input);
    input.classList.add('error');
    input.setAttribute('aria-invalid', 'true');

    const errorEl = document.createElement('span');
    errorEl.className = 'field-error';
    errorEl.id = `error-${input.id}`;
    errorEl.textContent = message;
    input.setAttribute('aria-describedby', errorEl.id);
    input.parentNode.appendChild(errorEl);
  }

  function clearFieldError(input) {
    input.classList.remove('error');
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    const existing = input.parentNode.querySelector('.field-error');
    if (existing) existing.remove();
  }

  function validateField(input) {
    if (!input.checkValidity()) {
      showFieldError(input, getErrorMessage(input));
      return false;
    }
    clearFieldError(input);
    return true;
  }

  // Validate on blur
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const fields = Array.from(form.querySelectorAll('input, select, textarea'));
    const allValid = fields.map(f => validateField(f)).every(Boolean);

    if (!allValid) {
      const firstError = form.querySelector('.error');
      if (firstError) firstError.focus();
      return;
    }

    // Show spinner
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span> Enviando...';

    // Simulate async send
    setTimeout(() => {
      form.innerHTML = `
        <div class="form-success" role="status">
          <div class="form-success-icon" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <h3>Mensagem enviada!</h3>
          <p>Obrigado pelo contato. Retornarei em breve.</p>
        </div>
      `;
    }, 1200);
  });

  /* --------------------------------------------------
     SMOOTH SCROLL — respect prefers-reduced-motion
  -------------------------------------------------- */

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.scrollBehavior = 'auto';
  }

  /* --------------------------------------------------
     GALLERY CARDS — stagger delay via CSS var
  -------------------------------------------------- */

  // Already handled via --i CSS custom property in HTML
  // Ensure they trigger via the revealObserver registered above

})();
