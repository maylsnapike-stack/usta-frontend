// Sayt bo'yicha markaziy ma'lumotlar: xizmatlar, uslublar va kontakt sozlamalari.
// Narx/nomlarni shu yerda o'zgartirsangiz, saytda avtomatik yangilanadi.
// DIQQAT: haqiqiy buyurtma yuborilganda backend'dagi (MongoDB) narxlar ishlatiladi —
// shuning uchun bu yerni o'zgartirganda backend/utils/seedServices.js faylini ham
// mos ravishda yangilab, bir marta qayta ishga tushirish kerak (README'da yozilgan).

const SERVICES = [
  { id: 'classic', price: 60000, icon: 'fa-scissors' },
  { id: 'fade', price: 80000, icon: 'fa-fire' },
  { id: 'beard', price: 25000, icon: 'fa-user-tie' },
  { id: 'wash', price: 10000, icon: 'fa-droplet' },
  { id: 'kids', price: 40000, icon: 'fa-child' },
];

const STYLES = [
  { id: 'crop', price: 25000, icon: 'fa-scissors', duration: 35, photo: 'images/styles/crop.jpg' },
  { id: 'pompadour', price: 25000, icon: 'fa-wind', duration: 40, photo: 'images/styles/pompadour.jpg' },
  { id: 'undercut', price: 25000, icon: 'fa-layer-group', duration: 40, photo: 'images/styles/undercut.jpg' },
  { id: 'texture', price: 25000, icon: 'fa-brush', duration: 40, photo: 'images/styles/texture.jpg' },
  { id: 'slickback', price: 25000, icon: 'fa-arrows-left-right', duration: 35, photo: 'images/styles/slickback.jpg' },
  { id: 'buzz', price: 25000, icon: 'fa-circle-dot', duration: 20, photo: 'images/styles/buzz.jpg' },
];

// Ish vaqti va band qilish uchun vaqt oraliqlari (Aloqa bo'limidagi "09:00 - 22:30" bilan mos)
const OPEN_HOUR = 9;      // ish boshlanish soati
const CLOSE_HOUR = 22.5;  // ish tugash soati (22:30)
const SLOT_STEP_MIN = 30; // har bir vaqt slotining uzunligi (daqiqa)

const SITE_CONFIG = {
  name: '4EVER One',
  phone: '+998 97 447 24 80',
  phoneHref: '+998974472480',
  // Telegram/Instagram hali ochilmagan — tayyor bo'lgach shu ikkitasini to'ldirib,
  // showTelegram / showInstagram qiymatlarini true qilib qo'ysangiz, saytda avtomatik
  // qayta paydo bo'ladi.
  showTelegram: false,
  showInstagram: false,
  telegramUrl: '',
  telegramHandle: '',
  instagramUrl: '',
  instagramHandle: '',
  mapQuery: "Chegara ko'chasi 13, Ko'kmoyin MFY, O'rta Chirchiq tumani, Toshkent viloyati",
  mapLink: 'https://maps.app.goo.gl/p6waxc5qBCFPaiiJ7',
};

// Har bir uslub uchun oddiy chizma (line-art) belgi — real fotosurat emas.
// Haqiqiy ustaxonangizda olingan fotosuratlarni yuborsangiz, keyinroq shularning
// o'rniga qo'yib beraman (mualliflik huquqi tozaligi uchun internetdan tasodifiy
// rasm olib qo'ymayman).
const STYLE_SVG = {
  crop: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M32 10c-11 0-18 8-18 20 0 9 4 16 8 20l2-10c0-6 3-11 8-11s8 5 8 11l2 10c4-4 8-11 8-20 0-12-7-20-18-20z" stroke="currentColor" stroke-width="1.6"/><path d="M18 24c4-3 9-4 14-4s10 1 14 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  pompadour: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 34c0-14 7-24 16-24s16 10 16 24c0 10-4 17-8 21l-1-9c0-6-3-10-7-10s-7 4-7 10l-1 9c-4-4-8-11-8-21z" stroke="currentColor" stroke-width="1.6"/><path d="M18 20c6-6 12-9 14-9s8 3 14 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  undercut: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 30c0-11 5-19 12-19s12 8 12 19c0 10-3 17-7 21l-1-14h-8l-1 14c-4-4-7-11-7-21z" stroke="currentColor" stroke-width="1.6"/><path d="M20 30h24" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 3"/></svg>`,
  texture: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 32c0-12 6-21 14-21s14 9 14 21c0 9-3 16-7 20l-1-9c0-6-3-10-6-10s-6 4-6 10l-1 9c-4-4-7-11-7-20z" stroke="currentColor" stroke-width="1.6"/><path d="M22 18c2 3 2 6 0 9M32 14c2 3 2 7 0 10M42 18c-2 3-2 6 0 9" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  slickback: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 30c0-12 6-21 14-21s14 9 14 21c0 10-4 17-8 21l-1-11c0-5-2-9-5-9s-5 4-5 9l-1 11c-4-4-8-11-8-21z" stroke="currentColor" stroke-width="1.6"/><path d="M18 22c8-2 20-2 28 0" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  buzz: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="30" r="15" stroke="currentColor" stroke-width="1.6"/><path d="M24 44c1 6 4 9 8 9s7-3 8-9" stroke="currentColor" stroke-width="1.6"/><path d="M20 24h24M20 28h24M20 32h24" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity=".6"/></svg>`,
};
