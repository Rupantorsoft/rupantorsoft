/**
 * Rupantorsoft site behaviour.
 * - Sticky header background on scroll
 * - Phone menu drawer
 * - "আমাদের সফটওয়্যার" navbar dropdown and its phone drawer accordions
 * - Scroll-reveal animations
 * - Contact form checks and submission via Formspree
 * - Copyright year in Bengali digits
 */
(() => {
  'use strict';

  const BENGALI_DIGITS = '০১২৩৪৫৬৭৮৯';
  const toBengaliDigits = (value) =>
    String(value).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);

  const MESSAGES = {
    submit: 'সাবমিট করুন',
    sending: 'পাঠানো হচ্ছে...',
    error: 'দুঃখিত, পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    nameMissing: 'আপনার নাম লিখুন।',
    emailMissing: 'আপনার ইমেইল লিখুন।',
    emailInvalid: 'ইমেইলটি ঠিক নেই। যেমন: name@example.com',
    phoneInvalid: 'নম্বরটি ঠিক নেই। যেমন: 01712345678',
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
    const header = button?.closest('[data-header]');
    const menu = document.getElementById(button?.getAttribute('aria-controls') ?? '');
    if (!button || !header || !menu) return;

    const iconOpen = button.querySelector('[data-icon-open]');
    const iconClose = button.querySelector('[data-icon-close]');
    const isOpen = () => header.classList.contains('menu-open');

    const setOpen = (open) => {
      // styles.css shows the drawer while the header has this class.
      header.classList.toggle('menu-open', open);
      header.dispatchEvent(new Event('menuchange'));
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? MESSAGES.menuClose : MESSAGES.menuOpen);
      // The menu fills the screen, so the page behind it must not scroll.
      document.documentElement.style.overflow = open ? 'hidden' : '';
      iconOpen?.classList.toggle('hidden', open);
      iconClose?.classList.toggle('hidden', !open);
    };

    button.addEventListener('click', () => setOpen(!isOpen()));
    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        button.focus();
      }
    });
    // Close the drawer once the desktop navbar takes over.
    const breakpoint = button.dataset.menuBreakpoint || '1280px';
    window.matchMedia(`(min-width: ${breakpoint})`).addEventListener('change', (e) => e.matches && setOpen(false));
  }

  function initDropdowns() {
    const dropdowns = document.querySelectorAll('[data-dropdown]');
    if (!dropdowns.length) return;

    const setOpen = (dropdown, open) => {
      dropdown.classList.toggle('is-open', open);
      dropdown.querySelector('[data-dropdown-toggle]')?.setAttribute('aria-expanded', String(open));
    };
    // Inside the phone drawer the same menus are accordions: they stay as the visitor left them.
    const inDrawer = () => Boolean(document.querySelector('[data-header].menu-open'));
    const closeAll = (except) =>
      dropdowns.forEach((dropdown) => dropdown !== except && setOpen(dropdown, false));

    dropdowns.forEach((dropdown) => {
      const toggle = dropdown.querySelector('[data-dropdown-toggle]');
      toggle?.addEventListener('click', (event) => {
        event.stopPropagation();
        const open = !dropdown.classList.contains('is-open');
        if (!inDrawer()) closeAll(dropdown);
        setOpen(dropdown, open);
      });
      // Close when keyboard focus leaves the dropdown.
      dropdown.addEventListener('focusout', (event) => {
        if (!inDrawer() && !dropdown.contains(event.relatedTarget)) setOpen(dropdown, false);
      });
    });

    document.addEventListener('click', (event) => {
      if (!inDrawer() && !event.target.closest('[data-dropdown]')) closeAll();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || inDrawer()) return;
      dropdowns.forEach((dropdown) => {
        if (!dropdown.classList.contains('is-open')) return;
        setOpen(dropdown, false);
        dropdown.querySelector('[data-dropdown-toggle]')?.focus();
      });
    });
    // The drawer opens with the software list unfolded; the desktop bar starts with everything closed.
    document.querySelector('[data-header]')?.addEventListener('menuchange', () => {
      closeAll();
      if (inDrawer()) setOpen(dropdowns[0], true);
    });
  }

  function initReveal() {
    const items = document.querySelectorAll('.reveal, [data-draw]');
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
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    items.forEach((el, i) => {
      if (el.matches('.reveal')) el.style.transitionDelay = `${(i % 4) * 80}ms`;
      observer.observe(el);
    });
  }

  function initContactForm() {
    const form = document.querySelector('[data-contact-form]');
    const status = document.querySelector('[data-form-status]');
    const success = document.querySelector('[data-form-success]');
    if (!form || !status || !success || !window.fetch) return;

    // A service link picks that service here; the link itself scrolls to the form.
    document.querySelectorAll('[data-service]').forEach((link) =>
      link.addEventListener('click', () => {
        showSuccess(false);
        const choice = [...form.elements.service].find((radio) => radio.value === link.dataset.service);
        if (choice) choice.checked = true;
      })
    );

    const submit = form.querySelector('[data-submit]');
    const label = form.querySelector('[data-submit-label]');
    const setBusy = (busy) => {
      submit.disabled = busy;
      submit.setAttribute('aria-busy', String(busy));
      label.textContent = busy ? MESSAGES.sending : MESSAGES.submit;
      form.querySelector('[data-submit-idle]').classList.toggle('hidden', busy);
      form.querySelector('[data-submit-busy]').classList.toggle('hidden', !busy);
    };
    const showSuccess = (shown) => {
      form.hidden = shown;
      success.hidden = !shown;
    };

    // Our own messages next to each field, instead of the browser's pop-up.
    form.noValidate = true;
    const fields = [...form.querySelectorAll('[aria-describedby]')];
    const check = (field) => {
      const error = document.getElementById(field.getAttribute('aria-describedby'));
      const missing = field.required && !field.value.trim();
      const invalid = missing || !field.validity.valid;
      field.setAttribute('aria-invalid', String(invalid));
      error.hidden = !invalid;
      error.textContent = invalid ? MESSAGES[`${field.name}${missing ? 'Missing' : 'Invalid'}`] : '';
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
      status.hidden = true;
      const data = new FormData(form);
      if (!data.get('phone')) data.delete('phone');
      setBusy(true);

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(`Formspree responded ${response.status}`);
        form.reset();
        showSuccess(true);
        success.focus({ preventScroll: true });
        success.scrollIntoView({ block: 'center' });
      } catch (error) {
        console.error(error);
        status.textContent = MESSAGES.error;
        status.hidden = false;
      } finally {
        setBusy(false);
      }
    });

    success.querySelector('[data-form-again]').addEventListener('click', () => {
      showSuccess(false);
      form.elements.name.focus();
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
  initContactForm();
  initYear();
})();
