/**
 * Rupantorsoft site behaviour.
 * - Sticky header background on scroll
 * - Mobile navigation toggle
 * - "আমাদের সফটওয়্যার" navbar dropdown (hover on desktop, tap on touch)
 * - Scroll-reveal animations
 * - Homepage hero: the sketch-to-product slider
 * - Contact form checks and submission via Formspree
 * - Copyright year in Bengali digits
 */
(() => {
  'use strict';

  const BENGALI_DIGITS = '০১২৩৪৫৬৭৮৯';
  const toBengaliDigits = (value) =>
    String(value).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);

  const MESSAGES = {
    sending: 'পাঠানো হচ্ছে...',
    success: 'ধন্যবাদ! আমরা ২৪ ঘণ্টার মধ্যে আপনার সাথে যোগাযোগ করব।',
    error: 'দুঃখিত, পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    nameMissing: 'আপনার নাম লিখুন।',
    emailMissing: 'আপনার ইমেইল লিখুন।',
    emailInvalid: 'ইমেইলটি ঠিক নেই। যেমন: name@example.com',
    messageMissing: 'আপনার ভাবনাটা অল্প কথায় লিখুন।',
    menuOpen: 'মেনু খুলুন',
    menuClose: 'মেনু বন্ধ করুন',
  };

  function initHeader() {
    const header = document.querySelector('[data-header]');
    if (!header) return;

    // Dark (homepage) header gains a background on scroll; light header gains a shadow.
    const SCROLLED =
      header.dataset.header === 'light'
        ? ['shadow-md', 'shadow-slate-900/5']
        : ['bg-ink-950/80', 'backdrop-blur-lg', 'border-b', 'border-white/10'];
    const update = () => {
      const scrolled = window.scrollY > 10 || header.classList.contains('menu-open');
      SCROLLED.forEach((cls) => header.classList.toggle(cls, scrolled));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    header.addEventListener('menuchange', update);
  }

  function initMobileMenu() {
    const button = document.querySelector('[data-menu-toggle]');
    const menu = document.getElementById(button?.getAttribute('aria-controls') ?? '');
    if (!button || !menu) return;

    const iconOpen = button.querySelector('[data-icon-open]');
    const iconClose = button.querySelector('[data-icon-close]');

    const setOpen = (open) => {
      menu.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? MESSAGES.menuClose : MESSAGES.menuOpen);
      // The menu fills the screen, so the page behind it must not scroll.
      document.documentElement.style.overflow = open ? 'hidden' : '';
      const header = button.closest('[data-header]');
      header?.classList.toggle('menu-open', open);
      header?.dispatchEvent(new Event('menuchange'));
      iconOpen?.classList.toggle('hidden', open);
      iconClose?.classList.toggle('hidden', !open);
    };

    button.addEventListener('click', () => setOpen(menu.hidden));
    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !menu.hidden) {
        setOpen(false);
        button.focus();
      }
    });
    // Close the mobile menu once the desktop navbar takes over (md on the homepage, lg on SaaS pages).
    const breakpoint = button.dataset.menuBreakpoint || '768px';
    window.matchMedia(`(min-width: ${breakpoint})`).addEventListener('change', (e) => e.matches && setOpen(false));
  }

  function initDropdowns() {
    const dropdowns = document.querySelectorAll('[data-dropdown]');
    if (!dropdowns.length) return;

    const setOpen = (dropdown, open) => {
      dropdown.classList.toggle('is-open', open);
      dropdown.querySelector('[data-dropdown-toggle]')?.setAttribute('aria-expanded', String(open));
    };
    const closeAll = (except) =>
      dropdowns.forEach((dropdown) => dropdown !== except && setOpen(dropdown, false));

    dropdowns.forEach((dropdown) => {
      const toggle = dropdown.querySelector('[data-dropdown-toggle]');
      toggle?.addEventListener('click', (event) => {
        event.stopPropagation();
        const open = !dropdown.classList.contains('is-open');
        closeAll(dropdown);
        setOpen(dropdown, open);
      });
      // Close when keyboard focus leaves the dropdown.
      dropdown.addEventListener('focusout', (event) => {
        if (!dropdown.contains(event.relatedTarget)) setOpen(dropdown, false);
      });
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('[data-dropdown]')) closeAll();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      dropdowns.forEach((dropdown) => {
        if (!dropdown.classList.contains('is-open')) return;
        setOpen(dropdown, false);
        dropdown.querySelector('[data-dropdown-toggle]')?.focus();
      });
    });
  }

  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );

    items.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 80}ms`;
      observer.observe(el);
    });
  }

  function initMorph() {
    const morph = document.querySelector('[data-morph]');
    const range = morph?.querySelector('[data-morph-range]');
    if (!morph || !range) return;

    const show = (value) => morph.style.setProperty('--split', `${value}%`);
    let frame = 0;
    range.addEventListener('input', () => {
      cancelAnimationFrame(frame);
      show(range.value);
    });

    // Once, on load: the sketch turns into the product and stops part-way, so it is clear both are there.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = 100;
    const to = Number(range.value);
    const DURATION = 1400;
    let start = 0;
    const step = (now) => {
      start ||= now;
      const t = Math.min((now - start) / DURATION, 1);
      const value = from + (to - from) * (1 - (1 - t) ** 3);
      range.value = String(value);
      show(value);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    show(from);
    frame = requestAnimationFrame(step);
  }

  function initContactForm() {
    const form = document.querySelector('[data-contact-form]');
    const status = document.querySelector('[data-form-status]');
    if (!form || !status || !window.fetch) return;

    const submit = form.querySelector('[type="submit"]');
    const showStatus = (text, tone) => {
      status.textContent = text;
      status.dataset.tone = tone;
      status.hidden = false;
    };

    // Our own messages next to each field, instead of the browser's pop-up.
    form.noValidate = true;
    const fields = [...form.querySelectorAll('[aria-describedby]')];
    const check = (field) => {
      const error = document.getElementById(field.getAttribute('aria-describedby'));
      const empty = !field.value.trim();
      const invalid = empty || !field.validity.valid;
      field.setAttribute('aria-invalid', String(invalid));
      error.hidden = !invalid;
      error.textContent = invalid ? MESSAGES[`${field.name}${empty ? 'Missing' : 'Invalid'}`] : '';
      return !invalid;
    };
    fields.forEach((field) => {
      field.addEventListener('blur', () => field.value && check(field));
      field.addEventListener('input', () => field.getAttribute('aria-invalid') === 'true' && check(field));
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const wrong = fields.filter((field) => !check(field));
      if (wrong.length) {
        wrong[0].focus();
        return;
      }
      submit.disabled = true;
      showStatus(MESSAGES.sending, 'info');

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(`Formspree responded ${response.status}`);
        form.reset();
        showStatus(MESSAGES.success, 'success');
      } catch (error) {
        console.error(error);
        showStatus(MESSAGES.error, 'error');
      } finally {
        submit.disabled = false;
      }
    });
  }

  function initYear() {
    const year = toBengaliDigits(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = year;
    });
  }

  initHeader();
  initMobileMenu();
  initDropdowns();
  initReveal();
  initMorph();
  initContactForm();
  initYear();
})();
