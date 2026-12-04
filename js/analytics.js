// Vercel Web Analytics (page views, referrers, countries, devices, plus a few interaction events) and
// Speed Insights (real-visitor Core Web Vitals). Both scripts only exist on Vercel deployments once each is
// enabled in the project dashboard, so they load off localhost only. Every page loads this module.
const SCRIPTS = Object.freeze(['/_vercel/insights/script.js', '/_vercel/speed-insights/script.js']);
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '']);
const CHAPTER_SELECTOR = '[data-chapter]';
const CHAPTER_VISIBLE_RATIO = 0.5;

/* Off on localhost and on the GitHub Pages mirror (astroanand-6e.github.io), where the Vercel scripts don't exist. */
const isLocal = LOCAL_HOSTS.has(location.hostname) || location.hostname.endsWith('.github.io');

function installQueue() {
  window.va = window.va || function queue(...args) {
    (window.vaq = window.vaq || []).push(args);
  };
  window.si = window.si || function queue(...args) {
    (window.siq = window.siq || []).push(args);
  };
}

function loadScripts() {
  SCRIPTS.forEach((src) => {
    const script = document.createElement('script');
    script.defer = true;
    script.src = src;
    script.onerror = () => console.warn(`Analytics script failed to load: ${src}`);
    document.head.append(script);
  });
}

export function track(name, data) {
  if (isLocal) return;
  window.va('event', data ? { name, data } : { name });
}

function linkLabel(link) {
  const href = link.getAttribute('href') || '';
  if (href.endsWith('.pdf')) return 'resume';
  if (href.startsWith('mailto:')) return 'email';
  if (link.host && link.host !== location.host) return link.host.replace(/^www\./, '');
  return null;
}

/* Which project a click belongs to: the card's title on the home page, or the project page's slug. */
function projectOf(link) {
  const card = link.closest('.work-card');
  const title = card?.querySelector('h3')?.textContent;
  if (title) return title.split(':')[0].trim().slice(0, 40);
  const page = location.pathname.match(/^\/projects\/([^/]+)/);
  return page ? page[1] : null;
}

function onClick(event) {
  const link = event.target.closest && event.target.closest('a[href]');
  if (!link) return;
  const project = projectOf(link);
  if (project) {
    const kind = link.host && link.host !== location.host ? link.host.replace(/^www\./, '') : 'case study';
    track('Project', { project, link: kind });
    return;
  }
  const label = linkLabel(link);
  if (label) track('Link', { label });
}

/* How far down each page visitors get: one event per page per 25% step. */
const SCROLL_STEPS = Object.freeze([25, 50, 75, 100]);

function watchScrollDepth() {
  const sent = new Set();
  const check = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max <= 0) return;
    const pct = (scrollY / max) * 100;
    SCROLL_STEPS.forEach((step) => {
      if (pct + 1 < step || sent.has(step)) return;
      sent.add(step);
      track('Scroll', { depth: `${step}%`, page: location.pathname });
    });
    if (sent.size === SCROLL_STEPS.length) removeEventListener('scroll', onScroll);
  };
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; check(); });
  };
  addEventListener('scroll', onScroll, { passive: true });
}

/* Optional Microsoft Clarity (free heatmaps and anonymised session replays). Paste the project id from
   clarity.microsoft.com to turn it on; empty means off. */
const CLARITY_ID = '';

function loadClarity() {
  if (!CLARITY_ID) return;
  window.clarity = window.clarity || function queue(...args) {
    (window.clarity.q = window.clarity.q || []).push(args);
  };
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  document.head.append(script);
}

function watchChapters() {
  const seen = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const id = entry.target.dataset.chapter;
      if (!entry.isIntersecting || seen.has(id)) return;
      seen.add(id);
      track('Chapter', { id });
    });
  }, { threshold: CHAPTER_VISIBLE_RATIO });
  document.querySelectorAll(CHAPTER_SELECTOR).forEach((el) => observer.observe(el));
}

function init() {
  if (isLocal) return;
  installQueue();
  loadScripts();
  document.addEventListener('click', onClick);
  window.addEventListener('break', () => track('Break it'));
  window.addEventListener('theme', (event) => track('Theme', { to: String(event.detail?.theme ?? event.detail ?? '') }));
  if ('IntersectionObserver' in window) watchChapters();
  watchScrollDepth();
  loadClarity();
}

init();
