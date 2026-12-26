/**
 * Portfolio site interactions (v2 design)
 * - Sticky header + progress
 * - Mobile nav
 * - Contact form mailto
 * - Footer year
 * - Reveal on scroll
 * - Custom cursor
 * - Magnetic hover
 * - Card tilt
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
  const progress = document.getElementById('scroll-progress');

  if (yearEl) yearEl.textContent = new Date().getFullYear();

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
      menu.classList.contains('open') ? closeMenu() : openMenu();
    });
    navLinks.forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); toggle.focus(); }
    });
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (menu.classList.contains('open') && t instanceof Node && !menu.contains(t) && !toggle.contains(t)) closeMenu();
    });
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (window.innerWidth > 900) closeMenu(); }, 100);
    });
  }

  // Contact form mailto
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const get = (n) => {
        const el = form.elements.namedItem(n);
        return el && 'value' in el ? String(el.value).trim() : '';
      };
      const nameVal = get('name');
      const emailVal = get('email');
      const subjectVal = get('subject');
      const messageVal = get('message');
      if (!nameVal || !emailVal || !subjectVal || !messageVal) {
        showNote('Please fill in all fields before sending.', 'error'); return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        showNote('Please enter a valid email address.', 'error'); return;
      }
      const mailSubject = `[Portfolio] ${subjectVal}`;
      const mailBody = `Hi Muhammad,\n\n${messageVal}\n\n---\nName: ${nameVal}\nEmail: ${emailVal}`;
      const mailto = `mailto:vickzee16@gmail.com?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
      showNote('Opening your email app...', 'success');
      window.location.href = mailto;
      setTimeout(() => {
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

  // Reveal on scroll
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealTargets = [
      '.about-card','.skill-card','.service-card','.timeline-item','.project-card','.edu-card',
      '.contact-card','.contact-form-wrap','.soft-skills-wrap','.testimonial-card','.brands-panel','.skills-highlight','.stat','.faq-item'
    ].join(',');
    const elements = Array.from(document.querySelectorAll(revealTargets));
    elements.forEach((el) => el.classList.add('reveal'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    elements.forEach((el) => observer.observe(el));
  }

  // Custom cursor
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (dot && ring && canHover && !prefersReduced) {
    document.body.classList.add('has-custom-cursor');
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let raf = null;

    const render = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.classList.add('visible');
      ring.classList.add('visible');
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
      dot.classList.remove('visible');
      ring.classList.remove('visible');
    });
    window.addEventListener('mouseenter', () => {
      dot.classList.add('visible');
      ring.classList.add('visible');
    });

    const interactiveSelector = 'a, button, input, textarea, .project-card, .skill-card, .contact-card, .social-btn, .brand-chip, .tag, .soft-pill';
    document.querySelectorAll(interactiveSelector).forEach((el) => {
      el.addEventListener('mouseenter', () => { ring.classList.add('hovering'); dot.classList.add('hovering'); });
      el.addEventListener('mouseleave', () => { ring.classList.remove('hovering'); dot.classList.remove('hovering'); });
    });

    document.addEventListener('mousedown', () => { ring.classList.add('pressing'); });
    document.addEventListener('mouseup', () => { ring.classList.remove('pressing'); });
  }

  // Magnetic buttons
  if (canHover && !prefersReduced) {
    const magnets = document.querySelectorAll('.btn-primary, .btn-secondary, .social-btn, .back-to-top');
    magnets.forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // Tilt for profile/project cards
  if (canHover && !prefersReduced) {
    const tiltCards = document.querySelectorAll('.profile-card, .project-card');
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rotY = (px - 0.5) * 8;
        const rotX = (0.5 - py) * 8;
        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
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
