/* ====== Globals & Helpers ====== */
const body = document.body;
const themeToggle = document.getElementById('theme-toggle');
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');
const yearEl = document.getElementById('year');
const typeTarget = document.getElementById('type-target');
const langToggle = document.getElementById('lang-toggle');

/* ====== Year ====== */
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ====== Theme (dark/light) ====== */
if (localStorage.getItem('theme') === 'dark') {
  body.classList.add('dark');
  themeToggle.textContent = '☀️';
} else {
  themeToggle.textContent = '🌙';
}
themeToggle.addEventListener('click', () => {
  body.classList.toggle('dark');
  const isDark = body.classList.contains('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  themeToggle.textContent = isDark ? '☀️' : '🌙';
});

/* ====== Mobile Menu ====== */
menuToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('show');
  menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

/* Close mobile nav when link clicked */
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('show'); menuToggle.setAttribute('aria-expanded', 'false');
}));

/* ====== Smooth scroll for internal links ====== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href.length > 1) {
      e.preventDefault();
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({behavior:'smooth', block:'start'});
    }
  });
});

/* ====== Typing effect (hero) ====== */
const phrases = [
  "Hi, I'm Santhosh — Web Developer.",
  "I build responsive interfaces.",
  "I create performant web apps."
];
let tIndex = 0, charIndex = 0, forward = true, phraseDelay = 1200;

function typeLoop() {
  const current = phrases[tIndex];
  if (forward) {
    charIndex++;
    if (charIndex <= current.length) {
      typeTarget.textContent = current.slice(0, charIndex);
      setTimeout(typeLoop, 40);
    } else {
      forward = false;
      setTimeout(typeLoop, phraseDelay);
    }
  } else {
    charIndex--;
    if (charIndex >= 0) {
      typeTarget.textContent = current.slice(0, charIndex);
      setTimeout(typeLoop, 25);
    } else {
      forward = true;
      tIndex = (tIndex + 1) % phrases.length;
      setTimeout(typeLoop, 300);
    }
  }
}
typeLoop();

/* ====== Reveal on scroll ====== */
const revealEls = document.querySelectorAll('.fade-in, .slide-up, .skills-card .skill-fill');
function revealOnScroll() {
  const trigger = window.innerHeight * 0.85;
  revealEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < trigger) {
      if (el.classList.contains('skill-fill')) {
        const fill = el.getAttribute('data-fill');
        el.style.width = fill + '%';
      } else {
        el.classList.add('visible');
      }
    }
  });
}
window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

/* ====== Modal logic ====== */
document.querySelectorAll('[data-modal-target]').forEach(btn=>{
  btn.addEventListener('click', ()=> {
    const modal = document.querySelector(btn.dataset.modalTarget);
    if (modal) openModal(modal);
  });
});
document.querySelectorAll('[data-close]').forEach(btn=>{
  btn.addEventListener('click', ()=> {
    const modal = btn.closest('.modal');
    if (modal) closeModal(modal);
  });
});
function openModal(modal){
  modal.removeAttribute('hidden');
  modal.classList.add('open');
  // trap focus: simple
  modal.querySelector('[data-close]')?.focus();
}
function closeModal(modal){
  modal.setAttribute('hidden', '');
  modal.classList.remove('open');
}

/* close modal on overlay click or escape */
document.addEventListener('click', (e)=>{
  if (e.target.classList.contains('modal')) closeModal(e.target);
});
document.addEventListener('keydown', (e)=>{
  if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(m=>closeModal(m));
});

/* ====== Testimonials simple carousel ====== */
let tIndexTest = 0;
const tests = document.querySelectorAll('.testimonial');
const prevTest = document.getElementById('prev-test');
const nextTest = document.getElementById('next-test');
function showTest(i){
  tests.forEach(t=>t.classList.remove('active'));
  tests[(i+tests.length)%tests.length].classList.add('active');
}
prevTest?.addEventListener('click', ()=>{ tIndexTest = (tIndexTest-1); showTest(tIndexTest); });
nextTest?.addEventListener('click', ()=>{ tIndexTest = (tIndexTest+1); showTest(tIndexTest); });

/* ====== Contact form client-side helper ====== */
const contactForm = document.getElementById('contact-form');
const formNote = document.getElementById('form-note');
if (contactForm){
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    // Default behavior: submits to Formspree via form action. We do a progressive enhancement:
    // Optionally submit via fetch to show client-side success before redirect.
    const action = contactForm.getAttribute('action');
    if (action && action.includes('formspree.io')) {
      // gather form data:
      const fd = new FormData(contactForm);
      try {
        formNote.textContent = 'Sending...';
        const res = await fetch(action, {method:'POST', body:fd, headers:{'Accept':'application/json'}});
        if (res.ok) {
          formNote.textContent = 'Thanks — message sent!';
          contactForm.reset();
        } else {
          const data = await res.json();
          formNote.textContent = data?.error || 'Submission failed. Try again.';
        }
      } catch(err){
        formNote.textContent = 'Network error. You can email directly at your-email@example.com';
      }
    } else {
      // If no Formspree configured, just show success message locally:
      formNote.textContent = 'Form submission is not configured. Replace action with your Formspree endpoint.';
      contactForm.reset();
    }
  });
}

/* ====== Language toggle (simple) ====== */
const translations = {
  en: {cta:'View Projects', download:'Download CV'},
  hi: {cta:'प्रोजेक्ट देखें', download:'सीवी डाउनलोड करें'}
};
let currentLang = 'en';
langToggle.addEventListener('click', ()=>{
  currentLang = currentLang === 'en' ? 'hi' : 'en';
  langToggle.textContent = currentLang.toUpperCase();
  // update example text
  document.querySelector('.hero-cta .btn.primary').textContent = translations[currentLang].cta;
  document.getElementById('download-resume').textContent = translations[currentLang].download;
});

/* ====== Register service worker (PWA) ====== */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/service-worker.js');
      // console.log('SW registered');
    } catch (err) {
      // console.warn('SW register failed', err);
    }
  });
}
