

/* ─── Navbar scroll ─────────────────────────────────────────────────────────── */
let ticking = false;

function updateNavbar() {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 100) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  ticking = false;
}

window.addEventListener('scroll', function () {
  if (!ticking) {
    requestAnimationFrame(updateNavbar);
    ticking = true;
  }
});

/* ─── Scroll-to-top button ───────────────────────────────────────────────────── */
const mybutton = document.getElementById('myBtn');

window.addEventListener('scroll', function () {
  if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
    mybutton.style.display = 'block';
  } else {
    mybutton.style.display = 'none';
  }
}, { passive: true });

function topFunction() {
  window.scrollTo({ top: 0 }); // CSS handles smooth scrolling
}

/* ─── Section reveal ─────────────────────────────────────────────────────────── */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion && 'IntersectionObserver' in window) {
  const revealer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll('.section > .container').forEach(function (el) {
    el.classList.add('reveal');
    revealer.observe(el);
  });
}

/* ─── Active section in navigation ───────────────────────────────────────────── */
const navAnchors = document.querySelectorAll('.nav-links a');
function updateActiveLink() {
  let current = 'home';
  document.querySelectorAll('section[id]').forEach(function (section) {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section.id;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = 'contact';
  navAnchors.forEach(function (a) {
    const on = a.getAttribute('href') === '#' + current;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateActiveLink, { passive: true });
updateActiveLink();

/* ─── Mobile menu ────────────────────────────────────────────────────────────── */
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.querySelector('.nav-links');

function setMenu(open) {
  navLinks.classList.toggle('active', open);
  mobileMenuBtn.setAttribute('aria-expanded', String(open));
  mobileMenuBtn.innerHTML = '<i class="fas fa-' + (open ? 'times' : 'bars') + '"></i>';
}
setMenu(false);

mobileMenuBtn.addEventListener('click', function (e) {
  e.stopPropagation();
  setMenu(!navLinks.classList.contains('active'));
});
document.addEventListener('click', function (e) {
  if (!navLinks.contains(e.target) || e.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && navLinks.classList.contains('active')) {
    setMenu(false);
    mobileMenuBtn.focus();
  }
});

/* ─── Medium RSS feed ────────────────────────────────────────────────────────── */
// Medium's feed is CORS-blocked in the browser, so rss2json converts it to JSON.
const MEDIUM_URL = 'https://medium.com/@rohit.gupta1604004';
const RSS2JSON_URL =
  'https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@rohit.gupta1604004';

function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function isWebUrl(url) {
  return typeof url === 'string' && url.indexOf('https://') === 0;
}

function placeholderIcon() {
  const icon = makeEl('i', 'fab fa-medium');
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

// Feed content is third-party, so it is parsed in an inert document and
// inserted as text only.
function parseArticle(item) {
  const doc = new DOMParser().parseFromString(item.content || item.description || '', 'text/html');
  const images = Array.from(doc.querySelectorAll('img'))
    .map(function (img) { return img.getAttribute('src'); })
    .filter(function (src) { return isWebUrl(src) && src.indexOf('/_/stat') === -1; });
  const paragraph = Array.from(doc.querySelectorAll('p'))
    .map(function (p) { return p.textContent.trim(); })
    .find(function (t) { return t.length > 40; });
  const text = paragraph || doc.body.textContent.trim();
  return {
    image: isWebUrl(item.thumbnail) ? item.thumbnail : images[0],
    excerpt: text.length > 130 ? text.slice(0, 130).trimEnd() + '…' : text,
  };
}

function blogCard(item) {
  const info = parseArticle(item);
  const card = makeEl('article', 'blog-card');

  const media = makeEl('div', 'blog-card-image');
  if (info.image) {
    const img = makeEl('img');
    img.src = info.image;
    img.alt = '';
    img.loading = 'lazy';
    img.width = 400;
    img.height = 170;
    img.addEventListener('error', function () { media.replaceChildren(placeholderIcon()); });
    media.appendChild(img);
  } else {
    media.appendChild(placeholderIcon());
  }

  const body = makeEl('div', 'blog-card-body');
  const date = new Date(String(item.pubDate).replace(' ', 'T'));
  if (!isNaN(date)) {
    body.appendChild(makeEl('p', 'blog-card-date',
      date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })));
  }
  const title = new DOMParser().parseFromString(item.title || '', 'text/html').body.textContent;
  body.appendChild(makeEl('h3', 'blog-card-title', title));
  body.appendChild(makeEl('p', 'blog-card-desc', info.excerpt));
  const link = makeEl('a', 'blog-card-link', 'Read article');
  link.href = isWebUrl(item.link) ? item.link : MEDIUM_URL;
  link.target = '_blank';
  link.rel = 'noopener';
  link.setAttribute('aria-label', 'Read article: ' + title);
  body.appendChild(link);

  card.append(media, body);
  return card;
}

function showBlogFallback() {
  const box = makeEl('p', 'blog-empty', 'Articles could not be loaded right now. ');
  const link = makeEl('a', '', 'Read them on Medium');
  link.href = MEDIUM_URL;
  link.target = '_blank';
  link.rel = 'noopener';
  box.appendChild(link);
  document.getElementById('blogGrid').replaceChildren(box);
}

function loadMediumFeed() {
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, 8000);
  fetch(RSS2JSON_URL, { signal: controller.signal })
    .then(function (res) {
      if (!res.ok) throw new Error('Feed request failed');
      return res.json();
    })
    .then(function (data) {
      if (data.status !== 'ok' || !data.items || !data.items.length) throw new Error('Empty feed');
      const cards = data.items.slice(0, 3).map(blogCard);
      document.getElementById('blogGrid').replaceChildren(...cards);
    })
    .catch(showBlogFallback)
    .finally(function () { clearTimeout(timer); });
}

/* ─── Contact form ───────────────────────────────────────────────────────────── */
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const submitButton = contactForm.querySelector('button[type="submit"]');
const fields = ['name', 'email', 'message'].map(function (id) { return document.getElementById(id); });
const FALLBACK = 'Please email me at rohit.gupta1604004@gmail.com.';
let sending = false;
let lastSent = 0;

function errorFor(field) {
  const value = field.value.trim();
  if (!value) return 'Enter your ' + field.name + '.';
  if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    return 'Enter a valid email address, like name@example.com.';
  }
  if (field.name === 'message' && value.length < 10) return 'Write at least 10 characters.';
  return '';
}

function validateField(field) {
  const error = errorFor(field);
  document.getElementById(field.id + '-error').textContent = error;
  field.setAttribute('aria-invalid', String(Boolean(error)));
  return !error;
}

function setStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = 'form-status' + (type ? ' ' + type : '');
}

function setSending(state) {
  sending = state;
  submitButton.disabled = state;
  submitButton.innerHTML = state
    ? '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending…'
    : '<i class="fas fa-paper-plane" aria-hidden="true"></i> Send Message';
}

fields.forEach(function (field) {
  field.addEventListener('input', function () {
    if (field.getAttribute('aria-invalid') === 'true') validateField(field);
  });
});

contactForm.addEventListener('submit', function (event) {
  event.preventDefault();
  if (sending) return;
  setStatus('');

  // Honeypot: people never see this field, simple bots fill it.
  if (document.getElementById('website').value) {
    contactForm.reset();
    setStatus('Message sent.', 'success');
    return;
  }

  const invalid = fields.filter(function (field) { return !validateField(field); });
  if (invalid.length) {
    invalid[0].focus();
    return;
  }
  if (Date.now() - lastSent < 30000) {
    setStatus('Your message was just sent. Wait a moment before sending another.', 'error');
    return;
  }
  if (!window.emailjs) {
    setStatus('The form could not load. ' + FALLBACK, 'error');
    return;
  }

  setSending(true);
  emailjs.sendForm('service_j8q1nhk', 'template_nvlnj1t', contactForm).then(
    function () {
      lastSent = Date.now();
      contactForm.reset();
      setSending(false);
      setStatus('Message sent. I will get back to you by email.', 'success');
    },
    function () {
      setSending(false);
      setStatus('Message not sent. ' + FALLBACK, 'error');
    }
  );
});

if (window.emailjs) emailjs.init('w8qe42-ktNFhTr5tT');
document.getElementById('myBtn').addEventListener('click', topFunction);

/* ─── Init ───────────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', loadMediumFeed);
