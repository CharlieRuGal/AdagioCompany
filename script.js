// Helpers
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

// Mobile nav toggle
const hamburger = $('#hamburger');
const navLinks = $('#navLinks');
hamburger?.addEventListener('click', () => {
  const expanded = hamburger.getAttribute('aria-expanded') === 'true';
  hamburger.setAttribute('aria-expanded', String(!expanded));
  navLinks.classList.toggle('hide');
});

// Set current year
$('#year').textContent = new Date().getFullYear();

// Navbar underline + shrink on scroll
const underline = $('.nav-underline');
function positionUnderline(el){
  const rect = el.getBoundingClientRect();
  underline.style.width = rect.width + 'px';
  underline.style.left = (rect.left + window.scrollX) + 'px';
}
$$('.nav-link').forEach(link => {
  link.addEventListener('mouseenter', () => positionUnderline(link));
});
document.addEventListener('mouseleave', () => underline.style.width = 0);

window.addEventListener('scroll', () => {
  const header = $('.header');
  header.classList.toggle('shrink', window.scrollY > 10);
  underline.style.width = 0;
});

// Hide nav links on small screens
function syncNav(){
  if (window.innerWidth < 920) {
    navLinks.classList.add('hide');
  } else {
    navLinks.classList.remove('hide');
    hamburger?.setAttribute('aria-expanded','false');
  }
}
syncNav();
window.addEventListener('resize', syncNav);

// Parallax hero
const hero = $('.parallax');
hero?.addEventListener('pointermove', e => {
  const rect = hero.getBoundingClientRect();
  const x = (e.clientX - rect.left)/rect.width - .5;
  const y = (e.clientY - rect.top)/rect.height - .5;
  hero.style.backgroundPosition = `${50 + x*2}% ${50 + y*2}%`;
});

// Reveal animations
const io = new IntersectionObserver((entries) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('visible');
      io.unobserve(en.target);
    }
  });
}, {threshold: .18});
$$('.reveal, .reveal-up').forEach(el => io.observe(el));

/* ===========================
   GALLERY (tabs + lightbox)
   =========================== */

// (Re)asigna listeners de lightbox dentro de un contenedor concreto
function bindLightbox(root = document){
  const imgs = root.querySelectorAll('.gallery-grid img');
  imgs.forEach(img => {
    if (img.dataset.lbBound) return;
    img.dataset.lbBound = '1';
    if (img.classList.contains('gallery-video__thumb')) return;
    img.addEventListener('click', () => {
      const lightbox = $('#lightbox'), lightboxImg = $('#lightboxImg');
      lightboxImg.src = img.currentSrc || img.src;
      lightbox.showModal();
    });
  });
}

// Inicializa el video de una caja concreta (clic para reproducir)
function bindGalleryVideo(root = document){
  root.querySelectorAll('.gallery-video').forEach(box => {
    if (box.dataset.vBound) return;
    box.dataset.vBound = '1';

    const videoId = box.getAttribute('data-yt');
    const btn = box.querySelector('.gallery-video__btn');
    if (!videoId || !btn) return;

    btn.addEventListener('click', () => {
      const src = `https://www.youtube.com/embed/${videoId}?autoplay=1&controls=0&modestbranding=1&rel=0&playsinline=1`;
      const iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.title = 'Video';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.setAttribute('allowfullscreen', '');
      box.innerHTML = '';
      box.appendChild(iframe);
    }, { once:true });
  });
}

// Pestañas (chips)
function showGallery(targetSel){
  if (!targetSel) return;
  const target = $(targetSel);
  if (!target) return;
  $$('.gallery-set').forEach(g => g.classList.remove('show'));
  target.classList.add('show');
  bindLightbox(target);
  bindGalleryVideo(target);
}

$$('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    showGallery(chip.getAttribute('data-target'));
  });
});

// Lightbox cerrar
const lightbox = $('#lightbox'), lightboxImg = $('#lightboxImg');
$('[data-lightbox-close]').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', e => {
  const rect = lightboxImg.getBoundingClientRect();
  const inImage = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
  if (!inImage) lightbox.close();
});

// Endurecer imágenes (referrer + placeholder)
const PLACEHOLDER_SVG = `data:image/svg+xml;utf8,
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'>
  <defs>
    <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0%' stop-color='%23151517'/>
      <stop offset='100%' stop-color='%230f0f10'/>
    </linearGradient>
  </defs>
  <rect width='1200' height='800' fill='url(%23g)'/>
  <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
        fill='%23D4AF37' font-family='Montserrat, Arial' font-size='38'>Imagen no disponible</text>
</svg>`.replace(/\n/g,'');

function hardenImages(root=document){
  root.querySelectorAll('img').forEach(img => {
    if (!img.getAttribute('referrerpolicy')) img.setAttribute('referrerpolicy','no-referrer');
    if (img.dataset.harden) return;
    img.dataset.harden = '1';
    img.addEventListener('error', () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = '1';
      img.src = PLACEHOLDER_SVG;
      img.removeAttribute('srcset');
      img.style.objectFit = 'cover';
    }, {once:true});
  });
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  const current = $('.gallery-set.show') || $('#gal-formacion');
  bindLightbox(current);
  bindGalleryVideo(current);
  // Enlaza también el video final fuera de pestañas
  bindGalleryVideo(document);
  hardenImages(document);
});

/* ===========================
   Modals + Ripple + Toast
   =========================== */
// Modals
$$('[data-open]').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-open');
    const dialog = document.getElementById(id);
    if (dialog?.showModal) dialog.showModal();
  });
});
$$('[data-close]').forEach(btn => btn.addEventListener('click', () => btn.closest('dialog')?.close()));

// Ripple
function addRipple(e){
  const btn = e.currentTarget;
  const ink = document.createElement('span');
  ink.className = 'ripple-ink';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ink.style.width = ink.style.height = size + 'px';
  ink.style.left = (e.clientX - rect.left - size/2) + 'px';
  ink.style.top = (e.clientY - rect.top - size/2) + 'px';
  btn.appendChild(ink);
  setTimeout(()=>ink.remove(), 600);
}
$$('.ripple').forEach(el => el.addEventListener('click', addRipple, {passive:true}));

// Toast
function showToast(text){
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('show');
  setTimeout(()=> t.classList.remove('show'), 3000);
}

// Formularios (demo)
function handleEnroll(e){
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const msg = `¡Gracias, ${data.fullName || 'bailarín/a'}! Recibimos tu matrícula para ${data.program || 'Formación Artística'}. Te contactaremos al ${data.phone || 'teléfono indicado'}.`;
  showToast(msg);
  e.target.reset();
  return false;
}
function handleBooking(e){
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target).entries());
  const msg = `Solicitud recibida de ${d.client || 'cliente'} para el show ${d.show || '(sin especificar)'} el ${d.eventDate || '—'} a las ${d.eventTime || '—'}.`;
  showToast(msg);
  e.target.reset();
  return false;
}