// ============================================================
// SAYT SOZLAMALARI — shu yerni o'zgartiring, hamma joyda yangilanadi
// (logotip, preloader, footer, aloqa bo'limi, telefon havolalari)
// ============================================================
const SITE_CONFIG = {
  name: '4EVER One',                     // Brend nomi (logotip, preloader, footer)
  phone: '+998 90 123 45 67',            // Ko'rinadigan format
  phoneHref: '+998901234567',            // tel: havolasi uchun, bo'shliqsiz
  telegramHandle: '@ustabarber',
  telegramUrl: 'https://t.me/ustabarber',
  instagramHandle: '@ustabarber',
  instagramUrl: 'https://instagram.com/ustabarber',
  mapQuery: 'Tashkent',
};
// ============================================================

// Central data source — services & styles.
// Field names are language-neutral; display text comes from i18n.js via key lookup.

const SERVICES = [
  { id: 'classic', icon: 'fa-scissors', price: 60000, duration: 30 },
  { id: 'fade',    icon: 'fa-scissors', price: 80000, duration: 45 },
  { id: 'beard',   icon: 'fa-mug-hot',  price: 45000, duration: 20 },
  { id: 'combo',   icon: 'fa-star',     price: 110000, duration: 60 },
  { id: 'kids',    icon: 'fa-child',    price: 40000, duration: 25 },
  { id: 'royal',   icon: 'fa-crown',    price: 150000, duration: 75 },
];

const STYLES = [
  { id: 'crop',      icon: 'fa-scissors',   price: 65000,  duration: 35 },
  { id: 'pompadour', icon: 'fa-wind',       price: 85000,  duration: 45 },
  { id: 'undercut',  icon: 'fa-bolt',       price: 80000,  duration: 40 },
  { id: 'texture',   icon: 'fa-brush',      price: 90000,  duration: 45 },
  { id: 'slickback', icon: 'fa-water',      price: 85000,  duration: 40 },
  { id: 'buzz',      icon: 'fa-circle-dot', price: 50000,  duration: 20 },
];

// Simple top-view silhouette line-art per style (viewBox 0 0 64 64).
// Kept abstract/geometric on purpose — no stock photography, matches the site's line-art signature.
const STYLE_SVG = {
  crop: `<circle cx="32" cy="34" r="20" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <g stroke="currentColor" stroke-width="1.3" stroke-linecap="round">
      <line x1="20" y1="17" x2="17" y2="12"/><line x1="26" y1="14" x2="24" y2="8"/>
      <line x1="32" y1="13" x2="32" y2="7"/><line x1="38" y1="14" x2="40" y2="8"/>
      <line x1="44" y1="17" x2="47" y2="12"/>
    </g>`,
  pompadour: `<circle cx="32" cy="36" r="19" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <path d="M13 30 C 18 8, 46 8, 51 30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M20 26 C 25 14, 39 14, 44 26" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity=".6"/>`,
  undercut: `<circle cx="32" cy="34" r="20" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <path d="M32 14 C 22 14, 15 22, 14 32" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity=".4"/>
    <path d="M32 12 C 44 12, 51 20, 52 30 C 44 24, 38 22, 32 22 Z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.3"/>`,
  texture: `<circle cx="32" cy="34" r="20" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <g stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round">
      <path d="M16 24 L22 18 L27 23 L33 16 L38 22 L44 15 L49 21"/>
    </g>`,
  slickback: `<circle cx="32" cy="34" r="20" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <g stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-opacity=".85">
      <path d="M14 26 C 24 18, 40 18, 51 24"/>
      <path d="M15 32 C 25 24, 41 24, 50 30"/>
      <path d="M17 38 C 26 31, 40 31, 48 36"/>
    </g>`,
  buzz: `<circle cx="32" cy="34" r="20" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <g fill="currentColor" fill-opacity=".8">
      <circle cx="24" cy="20" r="1"/><circle cx="32" cy="17" r="1"/><circle cx="40" cy="20" r="1"/>
      <circle cx="19" cy="26" r="1"/><circle cx="45" cy="26" r="1"/><circle cx="28" cy="21" r="1"/><circle cx="36" cy="21" r="1"/>
    </g>`,
};

// Working hours used to generate time slots
const OPEN_HOUR = 9;
const CLOSE_HOUR = 21;
const SLOT_STEP_MIN = 30;
