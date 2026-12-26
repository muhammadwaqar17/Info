/**
 * Portfolio site interactions
 * - Sticky header
 * - Mobile navigation
 * - Contact form (mailto fallback)
 * - Footer year
 * - Subtle reveal-on-scroll animations
 */
(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const form = document.getElementById('contact-form');
  const formNote = document.getElementById('form-note');
  const yearEl = document.getElementById('year');

  // Footer year
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Sticky header + scroll progress
  const progress = document.getElementById('scroll-progress');
  const onScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    if (progress) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      progress.style.width = pct + '%';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const openMenu = () => {
    if (!toggle || !menu) return;
    toggle.classList.add('active');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
  };

  const closeMenu = () => {
    if (!toggle || !menu) return;
    toggle.classList.remove('active');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Close when clicking a nav link
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      const isOpen = menu.classList.contains('open');
      if (!isOpen) return;
      const target = e.target;
      if (target instanceof Node && !menu.contains(target) && !toggle.contains(target)) {
        closeMenu();
      }
    });

    // Reset menu state when resizing to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 900) {
          closeMenu();
        }
      }, 100);
    });
  }

  // Contact form -> mailto fallback (no backend required)
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.elements.namedItem('name');
      const email = form.elements.namedItem('email');
      const subject = form.elements.namedItem('subject');
      const message = form.elements.namedItem('message');

      const nameVal = name && 'value' in name ? String(name.value).trim() : '';
      const emailVal = email && 'value' in email ? String(email.value).trim() : '';
      const subjectVal = subject && 'value' in subject ? String(subject.value).trim() : '';
      const messageVal = message && 'value' in message ? String(message.value).trim() : '';

      if (!nameVal || !emailVal || !subjectVal || !messageVal) {
        showNote('Please fill in all fields before sending.', 'error');
        return;
      }

      if (!isValidEmail(emailVal)) {
        showNote('Please enter a valid email address.', 'error');
        return;
      }

      const mailSubject = `[Portfolio] ${subjectVal}`;
      const mailBody = [
        `Hi Muhammad,`,
        '',
        messageVal,
        '',
        '---',
        `Name: ${nameVal}`,
        `Email: ${emailVal}`
      ].join('\n');

      const mailto = `mailto:vickzee16@gmail.com?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

      showNote('Opening your email app...', 'success');
      window.location.href = mailto;

      // Soft reset after a moment
      window.setTimeout(() => {
        form.reset();
        showNote('If your email app did not open, you can email me directly at vickzee16@gmail.com.', 'success');
      }, 1200);
    });
  }

  function showNote(text, type) {
    if (!formNote) return;
    formNote.textContent = text;
    formNote.className = 'form-note ' + (type || '');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // Subtle reveal-on-scroll
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealTargets = [
      '.about-card',
      '.skill-card',
      '.service-card',
      '.timeline-item',
      '.project-card',
      '.edu-card',
      '.contact-card',
      '.contact-form-wrap',
      '.soft-skills-wrap',
      '.testimonial-card',
      '.brands-panel',
      '.skills-highlight',
      '.faq-item',
      '.stat'
    ].join(',');

    const elements = Array.from(document.querySelectorAll(revealTargets));
    elements.forEach((el) => {
      el.classList.add('reveal');
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach((el) => observer.observe(el));
  }

  // Testimonials slider
  const track = document.getElementById('testimonial-track');
  const slider = document.getElementById('testimonial-slider');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const dots = Array.from(document.querySelectorAll('#testimonial-dots .slider-dot'));
  if (track && slider && prevBtn && nextBtn && dots.length) {
    const slides = Array.from(track.children);
    let index = 0;
    let timer = null;

    const slidesPerView = () => (window.innerWidth <= 900 ? 1 : 2);
    const maxIndex = () => Math.max(0, slides.length - slidesPerView());

    const update = () => {
      index = Math.max(0, Math.min(index, maxIndex()));
      const gap = parseFloat(getComputedStyle(track).gap || '20') || 20;
      const slideW = slides[0] ? slides[0].getBoundingClientRect().width : 0;
      track.style.transform = `translateX(-${Math.round(index * (slideW + gap))}px)`;
      dots.forEach((d, i) => {
        const active = i === index;
        d.classList.toggle('active', active);
        d.setAttribute('aria-pressed', String(active));
      });
    };

    const go = (next) => { index = next; update(); };
    const next = () => { index >= maxIndex() ? go(0) : go(index + 1); };
    const prev = () => { index <= 0 ? go(maxIndex()) : go(index - 1); };

    nextBtn.addEventListener('click', () => { next(); restart(); });
    prevBtn.addEventListener('click', () => { prev(); restart(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { go(i); restart(); }));

    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const start = () => { if (prefersReduced || timer) return; timer = setInterval(next, 4200); };
    const restart = () => { stop(); start(); };

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', start);

    window.addEventListener('resize', () => {
      window.clearTimeout(window.__sliderResizeTimer);
      window.__sliderResizeTimer = window.setTimeout(update, 80);
    });

    update();
    start();
  }

})();
