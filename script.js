/* ============================================================
   APEX FITNESS — script.js
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Nav: frosted glass on scroll ---------- */
  const nav = document.getElementById('nav');

  function onNavScroll() {
    nav.classList.toggle('nav--scrolled', window.scrollY > 50);
  }
  window.addEventListener('scroll', onNavScroll, { passive: true });
  onNavScroll();

  /* ---------- Smooth scroll (offset for fixed nav) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const navH = nav.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: top, behavior: 'smooth' });
      // close mobile menu if open
      closeMobileMenu();
    });
  });

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function openMobileMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    if (hamburger.classList.contains('open')) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMobileMenu();
  });

  /* ---------- Reveal animations (IntersectionObserver) ---------- */
  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ---------- Counter animation ---------- */
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-counter'), 10);
    const duration = 2000;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.floor(easeOutCubic(progress) * target);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target;
      }
    }
    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-counter]').forEach(function (el) {
    counterObserver.observe(el);
  });

  /* ---------- Active nav link tracking ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__link:not(.nav__link--cta)');

  const activeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(function (link) {
          const href = link.getAttribute('href').slice(1);
          link.classList.toggle('active', href === id);
        });
      }
    });
  }, { threshold: 0.4, rootMargin: '-80px 0px -80px 0px' });

  sections.forEach(function (section) {
    activeObserver.observe(section);
  });

  /* ---------- Button ripple effect ---------- */
  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.max(rect.width, rect.height) * 2;

      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      ripple.style.cssText =
        'width:' + size + 'px;height:' + size + 'px;' +
        'left:' + (x - size / 2) + 'px;top:' + (y - size / 2) + 'px;';

      btn.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 700);
    });
  });

  /* ---------- Form validation ---------- */
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const formSuccess = document.getElementById('formSuccess');

  const validators = {
    name: function (val) {
      if (!val.trim()) return 'Please enter your full name.';
      if (val.trim().length < 2) return 'Name must be at least 2 characters.';
      return '';
    },
    email: function (val) {
      if (!val.trim()) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Please enter a valid email address.';
      return '';
    },
    interest: function (val) {
      if (!val) return 'Please select a program you\'re interested in.';
      return '';
    }
  };

  function getGroup(fieldId) {
    return document.getElementById('fg-' + fieldId);
  }
  function getError(fieldId) {
    return document.getElementById(fieldId + '-error');
  }

  function validateField(fieldId) {
    const field = document.getElementById(fieldId);
    const group = getGroup(fieldId);
    const errorEl = getError(fieldId);
    if (!validators[fieldId] || !group) return true;

    const msg = validators[fieldId](field.value);
    if (msg) {
      group.classList.add('form-group--invalid');
      group.classList.remove('form-group--valid');
      errorEl.textContent = msg;
      return false;
    } else {
      group.classList.remove('form-group--invalid');
      group.classList.add('form-group--valid');
      errorEl.textContent = '';
      return true;
    }
  }

  // Per-field blur validation
  ['name', 'email', 'interest'].forEach(function (id) {
    const field = document.getElementById(id);
    if (!field) return;

    field.addEventListener('blur', function () {
      validateField(id);
    });

    // Live re-validate only once field was touched as invalid
    field.addEventListener('input', function () {
      const group = getGroup(id);
      if (group && group.classList.contains('form-group--invalid')) {
        validateField(id);
      }
    });
  });

  // Submit
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const nameOk  = validateField('name');
    const emailOk = validateField('email');
    const intOk   = validateField('interest');

    if (!nameOk || !emailOk || !intOk) {
      // Focus first invalid field
      ['name', 'email', 'interest'].forEach(function (id) {
        const group = getGroup(id);
        if (group && group.classList.contains('form-group--invalid')) {
          document.getElementById(id).focus();
          return false;
        }
      });
      return;
    }

    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simulate async submit (replace with real fetch in production)
    setTimeout(function () {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
      form.reset();
      ['name', 'email', 'interest'].forEach(function (id) {
        const group = getGroup(id);
        if (group) {
          group.classList.remove('form-group--valid', 'form-group--invalid');
        }
      });
      formSuccess.hidden = false;
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Hide success after 6 seconds
      setTimeout(function () { formSuccess.hidden = true; }, 6000);
    }, 1400);
  });

  /* ---------- Parallax hero orbs on mouse move ---------- */
  const orbs = document.querySelectorAll('.hero__orb');
  let ticking = false;
  let mouseX = 0;
  let mouseY = 0;

  const multipliers = [0.018, -0.014, 0.025];

  document.addEventListener('mousemove', function (e) {
    mouseX = (e.clientX / window.innerWidth  - 0.5);
    mouseY = (e.clientY / window.innerHeight - 0.5);
    if (!ticking) {
      requestAnimationFrame(function () {
        orbs.forEach(function (orb, i) {
          const m = multipliers[i] || 0.02;
          const dx = mouseX * window.innerWidth  * m;
          const dy = mouseY * window.innerHeight * m;
          // preserve existing translate for orb-3
          if (i === 2) {
            orb.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
          } else {
            orb.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
          }
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

})();
