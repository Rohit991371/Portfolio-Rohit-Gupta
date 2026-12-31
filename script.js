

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
  window.scrollTo({ top: 0, behavior: 'smooth' });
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
/**
 * Medium's RSS feed at https://medium.com/feed/@username is CORS-blocked for
 * direct browser fetch. We use the rss2json.com API (free, no key needed) which
 * proxies and converts the feed to JSON — works from a static site with no backend.
 */
const MEDIUM_USERNAME = 'rohit.gupta1604004';
const RSS2JSON_URL =
  'https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@' +
  MEDIUM_USERNAME +
  '&count=6';

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

function truncate(str, maxLen) {
  const clean = stripHtml(str);
  return clean.length > maxLen ? clean.substring(0, maxLen).trimEnd() + '…' : clean;
}

function renderBlogCards(items) {
  const grid = document.getElementById('blogGrid');
  if (!items || items.length === 0) {
    grid.innerHTML =
      '<div class="blog-empty"><i class="fab fa-medium"></i>' +
      '<p>No articles found. <a href="https://medium.com/@' +
      MEDIUM_USERNAME +
      '" target="_blank" style="color:var(--accent)">Visit Medium</a> to read my latest posts.</p></div>';
    return;
  }

  grid.innerHTML = items
    .map(function (item) {
      const imageHtml = item.thumbnail
        ? '<div class="blog-card-image"><img src="' +
          item.thumbnail +
          '" alt="' +
          item.title.replace(/"/g, '&quot;') +
          '" loading="lazy" onerror="this.parentElement.innerHTML=\'<i class=\\\"fab fa-medium\\\"></i>\'"></div>'
        : '<div class="blog-card-image"><i class="fab fa-medium"></i></div>';

      const desc = truncate(item.description || item.content || '', 130);

      return (
        '<div class="blog-card">' +
        imageHtml +
        '<div class="blog-card-body">' +
        '<div class="blog-card-date">' + formatDate(item.pubDate) + '</div>' +
        '<div class="blog-card-title">' + item.title + '</div>' +
        (desc ? '<div class="blog-card-desc">' + desc + '</div>' : '') +
        '<a href="' + item.link + '" target="_blank" rel="noopener" class="blog-card-link">' +
        'Read article <i class="fas fa-arrow-right"></i></a>' +
        '</div></div>'
      );
    })
    .join('');

}

function loadMediumFeed() {
  fetch(RSS2JSON_URL)
    .then(function (res) {
      if (!res.ok) throw new Error('Network response not ok');
      return res.json();
    })
    .then(function (data) {
      if (data.status === 'ok' && data.items && data.items.length > 0) {
        renderBlogCards(data.items);
      } else {
        renderBlogCards([]);
      }
    })
    .catch(function () {
      const grid = document.getElementById('blogGrid');
      grid.innerHTML =
        '<div class="blog-empty"><i class="fab fa-medium"></i>' +
        '<p><a href="https://medium.com/@' +
        MEDIUM_USERNAME +
        '" target="_blank" style="color:var(--accent)">Read them on Medium</a></p></div>';
    });
}

/* ─── Contact form ───────────────────────────────────────────────────────────── */
document.getElementById('contactForm').addEventListener('submit', function (event) {
  event.preventDefault();
  const btn = this.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';

  emailjs
    .sendForm('service_j8q1nhk', 'template_nvlnj1t', this)
    .then(
      function () {
        btn.innerHTML = '<i class="fas fa-check"></i> Sent!';
        btn.style.background = '#4ade80';
        document.getElementById('contactForm').reset();
        setTimeout(function () {
          btn.disabled = false;
          btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
          btn.style.background = '';
        }, 3000);
      },
      function () {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
        alert('Something went wrong. Please try emailing me directly at rohit.gupta1604004@gmail.com');
      }
    );
});

/* ─── Init ───────────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', loadMediumFeed);
