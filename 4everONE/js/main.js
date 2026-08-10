document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Preloader ---------- */
  window.addEventListener('load', () => {
    setTimeout(() => document.getElementById('preloader').classList.add('loaded'), 500);
  });

  /* ---------- Navbar scroll state ---------- */
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');
  const progress = document.getElementById('scroll-progress');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 40);
    backToTop.classList.toggle('visible', y > 500);

    const h = document.documentElement;
    const scrollPercent = (h.scrollTop || document.body.scrollTop) / ((h.scrollHeight || document.body.scrollHeight) - h.clientHeight) * 100;
    progress.style.width = scrollPercent + '%';
  });

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.getElementById('menu-toggle');
  const menuClose = document.getElementById('menu-close');
  const mobileMenu = document.getElementById('mobile-menu');

  function openMobileMenu() {
    mobileMenu.classList.add('open');
    document.body.classList.add('no-scroll');
  }
  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }
  menuToggle.addEventListener('click', openMobileMenu);
  menuClose.addEventListener('click', closeMobileMenu);
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileMenu));

  /* ---------- Language switcher ---------- */
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));

  /* ---------- Toast ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer;
  window.showToast = (msg) => {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
  };

  /* ---------- Site config: one place to rename the brand / edit contact info ---------- */
  window.applySiteConfig = function () {
    if (typeof SITE_CONFIG === 'undefined') return;

    document.title = `${SITE_CONFIG.name} — Premium Barbershop`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', `${SITE_CONFIG.name} — zamonaviy va nafis erkaklar sartaroshxonasi. Onlayn band qiling, professional ustalar bilan tanishing.`);
    document.querySelectorAll('[data-config="name"]').forEach(el => { el.textContent = SITE_CONFIG.name; });

    const phoneLink = document.getElementById('contact-phone-link');
    const phoneText = document.getElementById('contact-phone-text');
    if (phoneLink) phoneLink.href = 'tel:' + SITE_CONFIG.phoneHref;
    if (phoneText) phoneText.textContent = SITE_CONFIG.phone;

    const tgLink = document.getElementById('contact-telegram-link');
    const tgFooter = document.getElementById('footer-telegram-link');
    if (SITE_CONFIG.showTelegram) {
      const tgText = document.getElementById('contact-telegram-text');
      if (tgLink) { tgLink.href = SITE_CONFIG.telegramUrl; tgLink.classList.remove('hidden'); }
      if (tgText) tgText.textContent = SITE_CONFIG.telegramHandle;
      if (tgFooter) { tgFooter.href = SITE_CONFIG.telegramUrl; tgFooter.classList.remove('hidden'); }
    } else {
      if (tgLink) tgLink.classList.add('hidden');
      if (tgFooter) tgFooter.classList.add('hidden');
    }

    const igLink = document.getElementById('contact-instagram-link');
    const igFooter = document.getElementById('footer-instagram-link');
    if (SITE_CONFIG.showInstagram) {
      const igText = document.getElementById('contact-instagram-text');
      if (igLink) { igLink.href = SITE_CONFIG.instagramUrl; igLink.classList.remove('hidden'); }
      if (igText) igText.textContent = SITE_CONFIG.instagramHandle;
      if (igFooter) { igFooter.href = SITE_CONFIG.instagramUrl; igFooter.classList.remove('hidden'); }
    } else {
      if (igLink) igLink.classList.add('hidden');
      if (igFooter) igFooter.classList.add('hidden');
    }

    const mapFrame = document.getElementById('map-iframe');
    if (mapFrame) mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(SITE_CONFIG.mapQuery)}&output=embed`;
    const mapOpenLink = document.getElementById('map-open-link');
    if (mapOpenLink) mapOpenLink.href = SITE_CONFIG.mapLink;
  };
  applySiteConfig();

  function fmtPrice(n) { return n.toLocaleString('fr-FR').replace(/,/g, ' '); }

  // All bookable items = the 6 core services + the 6 named styles, each individually selectable.
  function allBookableItems() {
    return [
      ...SERVICES.map(s => ({ ...s, group: 'services' })),
      ...STYLES.map(s => ({ ...s, group: 'styles' })),
    ];
  }

  function iconMarkup(item) {
    if (item.group === 'styles' && item.photo) {
      return `<span class="sc-icon sc-icon-photo"><img src="${item.photo}" alt="${item.id}" onerror="this.parentElement.innerHTML='${STYLE_SVG[item.id].replace(/'/g, "\\'")}'"></span>`;
    }
    if (item.group === 'styles') {
      return `<span class="sc-icon">${STYLE_SVG[item.id]}</span>`;
    }
    return `<span class="sc-icon"><i class="fa-solid ${item.icon}"></i></span>`;
  }

  function buildServiceItem(item) {
    const nameKey = item.group === 'services' ? `services.${item.id}.name` : `styles.${item.id}.name`;
    const label = document.createElement('label');
    label.className = 'service-check-item';
    label.innerHTML = `
      <input type="checkbox" value="${item.id}">
      ${iconMarkup(item)}
      <span class="sc-body">
        <span class="sc-name">${t(nameKey)}</span>
        <span class="sc-price">${fmtPrice(item.price)} so'm</span>
      </span>
    `;
    return label;
  }

  /* ---------- Dynamic content: service checklist + style grid ---------- */
  window.renderDynamicContent = function () {
    // Preserve current selection across language switches
    const prevChecked = new Set(
      Array.from(document.querySelectorAll('#service-checks input:checked')).map(el => el.value)
    );

    const wrap = document.getElementById('service-checks');
    wrap.innerHTML = '';

    const coreTitle = document.createElement('p');
    coreTitle.className = 'service-group-title col-span-full';
    coreTitle.style.gridColumn = '1 / -1';
    coreTitle.textContent = t('booking.group.services');
    wrap.appendChild(coreTitle);

    SERVICES.forEach(s => {
      const label = buildServiceItem({ ...s, group: 'services' });
      const input = label.querySelector('input');
      input.checked = prevChecked.has(s.id);
      label.classList.toggle('checked', input.checked);
      input.addEventListener('change', () => { label.classList.toggle('checked', input.checked); updateTotal(); });
      wrap.appendChild(label);
    });

    const styleTitle = document.createElement('p');
    styleTitle.className = 'service-group-title';
    styleTitle.style.gridColumn = '1 / -1';
    styleTitle.textContent = t('booking.group.styles');
    wrap.appendChild(styleTitle);

    STYLES.forEach(s => {
      const label = buildServiceItem({ ...s, group: 'styles' });
      const input = label.querySelector('input');
      input.checked = prevChecked.has(s.id);
      label.classList.toggle('checked', input.checked);
      input.addEventListener('change', () => { label.classList.toggle('checked', input.checked); updateTotal(); });
      wrap.appendChild(label);
    });

    updateTotal();

    // Style grid (gallery)
    const grid = document.getElementById('style-grid');
    grid.innerHTML = '';
    STYLES.forEach(s => {
      const card = document.createElement('div');
      card.className = 'style-card reveal visible';
      card.dataset.id = s.id;
      const cardIcon = s.photo
        ? `<div class="style-icon style-icon-photo"><img src="${s.photo}" alt="${s.id}" onerror="this.parentElement.innerHTML='<svg viewBox=\\'0 0 64 64\\' xmlns=\\'http://www.w3.org/2000/svg\\'>${STYLE_SVG[s.id].replace(/'/g, "\\'")}</svg>'"></div>`
        : `<div class="style-icon"><svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${STYLE_SVG[s.id]}</svg></div>`;
      card.innerHTML = `
        ${cardIcon}
        <h3>${t('styles.' + s.id + '.name')}</h3>
        <p>${t('styles.' + s.id + '.desc')}</p>
        <span class="style-price">${fmtPrice(s.price)} so'm</span>
      `;
      card.addEventListener('click', () => openStyleModal(s));
      grid.appendChild(card);
    });
  };

  function updateTotal() {
    const checked = Array.from(document.querySelectorAll('#service-checks input:checked')).map(el => el.value);
    const items = allBookableItems().filter(i => checked.includes(i.id));
    const total = items.reduce((sum, i) => sum + i.price, 0);
    const totalRow = document.getElementById('total-row');
    const totalPriceEl = document.getElementById('total-price');
    if (items.length > 0) {
      totalRow.classList.remove('hidden');
      totalPriceEl.textContent = fmtPrice(total) + " so'm";
    } else {
      totalRow.classList.add('hidden');
    }
  }

  // "I'll decide in person" disables the checklist entirely
  const decideCheckbox = document.getElementById('decideInPerson');
  const serviceChecksWrap = document.getElementById('service-checks');
  decideCheckbox.addEventListener('change', () => {
    serviceChecksWrap.classList.toggle('disabled-group', decideCheckbox.checked);
    if (decideCheckbox.checked) {
      serviceChecksWrap.querySelectorAll('input:checked').forEach(el => { el.checked = false; el.dispatchEvent(new Event('change')); });
    }
  });

  renderDynamicContent();
  applyTranslations();

  /* ---------- Style modal ---------- */
  const modal = document.getElementById('style-modal');
  let modalStyleId = null;
  function openStyleModal(style) {
    modalStyleId = style.id;
    const photoWrap = document.getElementById('modal-photo-wrap');
    const photoEl = document.getElementById('modal-photo-el');
    const iconWrap = document.getElementById('modal-icon-wrap');
    if (style.photo) {
      photoEl.src = style.photo;
      photoEl.onerror = () => { photoWrap.classList.add('hidden'); iconWrap.classList.remove('hidden'); };
      photoWrap.classList.remove('hidden');
      iconWrap.classList.add('hidden');
    } else {
      photoWrap.classList.add('hidden');
      iconWrap.classList.remove('hidden');
    }
    document.getElementById('modal-icon-el').className = `fa-solid ${style.icon}`;
    document.getElementById('modal-name').textContent = t('styles.' + style.id + '.name');
    document.getElementById('modal-desc').textContent = t('styles.' + style.id + '.desc');
    document.getElementById('modal-time').textContent = style.duration + ' ' + t('services.min');
    document.getElementById('modal-price').textContent = fmtPrice(style.price) + " so'm";
    document.getElementById('modal-face').textContent = t('styles.' + style.id + '.face');
    document.getElementById('modal-care').textContent = t('styles.' + style.id + '.care');
    modal.classList.add('open');
    document.body.classList.add('no-scroll');
  }
  function closeStyleModal() {
    modal.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }
  document.getElementById('modal-close').addEventListener('click', closeStyleModal);
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.classList.contains('modal-backdrop')) closeStyleModal(); });
  document.getElementById('modal-book-btn').addEventListener('click', () => {
    // Pre-select this style in the booking checklist, then jump to the form
    decideCheckbox.checked = false;
    serviceChecksWrap.classList.remove('disabled-group');
    const target = serviceChecksWrap.querySelector(`input[value="${modalStyleId}"]`);
    if (target && !target.checked) { target.checked = true; target.dispatchEvent(new Event('change')); }
    closeStyleModal();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeStyleModal(); });

  /* ---------- Booking system ---------- */
  const dateInput = document.getElementById('bookingDate');
  const timeSlotsWrap = document.getElementById('time-slots');
  const form = document.getElementById('booking-form');
  const successBox = document.getElementById('booking-success');
  let selectedTime = null;

  // Backend server manzili — MongoDB'ga yozish va Telegram xabar yuborish shu orqali ishlaydi
  const API_BASE_URL = 'https://usta-backend-1.onrender.com/api';

  // Frontend'dagi xizmat kodlarini (masalan "classic") backend'dagi haqiqiy MongoDB ID'lariga moslashtirish
  let serviceIdMap = {};
  fetch(`${API_BASE_URL}/services`)
    .then((res) => res.json())
    .then((json) => {
      if (json.success) {
        json.data.forEach((s) => { serviceIdMap[s.slug] = s._id; });
      }
    })
    .catch((err) => console.error('Xizmatlarni yuklashda xato:', err));

  // Restrict date to today .. +30 days
  const today = new Date();
  const minDateStr = today.toISOString().split('T')[0];
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);
  dateInput.min = minDateStr;
  dateInput.max = maxDate.toISOString().split('T')[0];

  /* ---------- Optional customer photo (camera or gallery) ---------- */
  let selectedPhotoBase64 = null;
  const photoEmptyEl = document.getElementById('photo-upload-empty');
  const photoPreviewWrap = document.getElementById('photo-preview-wrap');
  const photoPreviewImg = document.getElementById('photo-preview-img');
  const photoRemoveBtn = document.getElementById('photo-remove-btn');
  const photoInputCamera = document.getElementById('photo-input-camera');
  const photoInputGallery = document.getElementById('photo-input-gallery');

  function resizeImageFile(file, maxSize = 900, quality = 0.75) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Faylni o\'qib bo\'lmadi'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Rasmni ochib bo\'lmadi'));
        img.onload = () => {
          let { width, height } = img;
          if (width > height && width > maxSize) { height = Math.round(height * (maxSize / width)); width = maxSize; }
          else if (height > maxSize) { width = Math.round(width * (maxSize / height)); height = maxSize; }
          const canvas = document.createElement('canvas');
          canvas.width = width; canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function handlePhotoFile(file) {
    if (!file) return;
    resizeImageFile(file)
      .then((dataUrl) => {
        selectedPhotoBase64 = dataUrl;
        photoPreviewImg.src = dataUrl;
        photoEmptyEl.classList.add('hidden');
        photoPreviewWrap.classList.remove('hidden');
      })
      .catch(() => showToast("Rasmni yuklab bo'lmadi, boshqa rasm tanlang"));
  }

  if (photoInputCamera) photoInputCamera.addEventListener('change', (e) => handlePhotoFile(e.target.files[0]));
  if (photoInputGallery) photoInputGallery.addEventListener('change', (e) => handlePhotoFile(e.target.files[0]));
  if (photoRemoveBtn) photoRemoveBtn.addEventListener('click', () => {
    selectedPhotoBase64 = null;
    photoInputCamera.value = '';
    photoInputGallery.value = '';
    photoPreviewWrap.classList.add('hidden');
    photoEmptyEl.classList.remove('hidden');
  });

  function getBookings() {
    try { return JSON.parse(localStorage.getItem('usta_bookings') || '[]'); }
    catch { return []; }
  }
  function saveBooking(b) {
    const all = getBookings();
    all.push(b);
    localStorage.setItem('usta_bookings', JSON.stringify(all));
  }

  async function generateSlots(dateStr) {
    timeSlotsWrap.innerHTML = '';
    selectedTime = null;
    if (!dateStr) return;

    let bookedTimes = [];
    try {
      const res = await fetch(`${API_BASE_URL}/bookings/availability?date=${dateStr}`);
      const json = await res.json();
      if (json.success) bookedTimes = json.data;
    } catch (err) {
      console.error('Bandlikni tekshirishda xato:', err);
    }

    const isToday = dateStr === minDateStr;
    const nowMinutes = today.getHours() * 60 + today.getMinutes();

    for (let m = OPEN_HOUR * 60; m < CLOSE_HOUR * 60; m += SLOT_STEP_MIN) {
      const h = String(Math.floor(m / 60)).padStart(2, '0');
      const min = String(m % 60).padStart(2, '0');
      const timeStr = `${h}:${min}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'time-slot';
      btn.textContent = timeStr;

      const isPast = isToday && m <= nowMinutes;
      const isTaken = bookedTimes.includes(timeStr);

      if (isPast || isTaken) {
        btn.classList.add('disabled');
      } else {
        btn.addEventListener('click', () => {
          timeSlotsWrap.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
          btn.classList.add('selected');
          selectedTime = timeStr;
        });
      }
      timeSlotsWrap.appendChild(btn);
    }
  }

  dateInput.addEventListener('change', () => generateSlots(dateInput.value));

  // Live validation
  const firstName = document.getElementById('firstName');
  const lastName = document.getElementById('lastName');
  const phone = document.getElementById('phone');
  const phoneRegex = /^(\+?998)?\s?(\d{2})\s?\d{3}\s?\d{2}\s?\d{2}$/;

  function validateField(input, isValid) {
    input.classList.toggle('invalid', !isValid);
  }
  firstName.addEventListener('input', () => validateField(firstName, firstName.value.trim().length >= 2));
  lastName.addEventListener('input', () => validateField(lastName, lastName.value.trim().length >= 2));
  phone.addEventListener('input', () => validateField(phone, phoneRegex.test(phone.value.trim())));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fnValid = firstName.value.trim().length >= 2;
    const lnValid = lastName.value.trim().length >= 2;
    const phValid = phoneRegex.test(phone.value.trim());
    const date = dateInput.value;
    const decide = decideCheckbox.checked;
    const selectedIds = Array.from(document.querySelectorAll('#service-checks input:checked')).map(el => el.value);

    validateField(firstName, fnValid);
    validateField(lastName, lnValid);
    validateField(phone, phValid);

    if (!fnValid || !lnValid || !phValid || !date) {
      showToast(t('booking.toast.filled'));
      return;
    }
    if (!decide && selectedIds.length === 0) {
      showToast(t('booking.toast.service'));
      return;
    }
    if (!selectedTime) {
      showToast(t('booking.toast.slot'));
      return;
    }

    const items = allBookableItems().filter(i => selectedIds.includes(i.id));
    const total = items.reduce((sum, i) => sum + i.price, 0);

    // Frontend kodlarini ("classic" kabi) backend'dagi haqiqiy MongoDB ID'lariga o'giramiz
    const mongoServiceIds = decide ? [] : selectedIds.map((id) => serviceIdMap[id]).filter(Boolean);

    // Telefon raqamini backend kutgan aniq formatga keltiramiz: +998XXXXXXXXX
    let normalizedPhone = phone.value.trim().replace(/[\s\-()]/g, '');
    if (!normalizedPhone.startsWith('+')) {
      normalizedPhone = normalizedPhone.startsWith('998') ? '+' + normalizedPhone : '+998' + normalizedPhone;
    }

    const payload = {
      firstName: firstName.value.trim(),
      lastName: lastName.value.trim(),
      phone: normalizedPhone,
      decideInPerson: decide,
      serviceIds: mongoServiceIds,
      date,
      time: selectedTime,
      photo: selectedPhotoBase64 || undefined,
    };

    let response, result;
    try {
      response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      result = await response.json();
    } catch (err) {
      showToast("Server bilan bog'lanib bo'lmadi. Backend ishlab turganini tekshiring.");
      return;
    }

    if (!response.ok || !result.success) {
      if (response.status === 409) {
        showToast(t('booking.toast.taken'));
      } else {
        showToast(result.message || 'Xatolik yuz berdi. Qaytadan urinib ko\'ring.');
      }
      generateSlots(date);
      return;
    }

    const nameStr = `${payload.firstName} ${payload.lastName}`;
    let summary;
    if (decide) {
      summary = t('booking.summary.decide')
        .replace('{name}', nameStr).replace('{date}', formatDateHuman(date)).replace('{time}', selectedTime);
    } else {
      const serviceNames = items.map(i => t((i.group === 'services' ? 'services.' : 'styles.') + i.id + '.name')).join(', ');
      summary = t('booking.summary')
        .replace('{name}', nameStr).replace('{date}', formatDateHuman(date)).replace('{time}', selectedTime)
        .replace('{service}', serviceNames)
        + '\n' + t('booking.summary.total').replace('{total}', fmtPrice(total));
    }
    document.getElementById('success-summary').textContent = summary;

    form.classList.add('hidden');
    successBox.classList.remove('hidden');
    requestAnimationFrame(() => {
      successBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.getElementById('new-booking-btn').addEventListener('click', () => {
    form.reset();
    form.classList.remove('hidden');
    successBox.classList.add('hidden');
    timeSlotsWrap.innerHTML = `<p class="text-grey text-xs font-mono" data-i18n="booking.pickdate">${t('booking.pickdate')}</p>`;
    [firstName, lastName, phone].forEach(f => f.classList.remove('invalid'));
    serviceChecksWrap.classList.remove('disabled-group');
    document.querySelectorAll('#service-checks .service-check-item').forEach(el => el.classList.remove('checked'));
    document.getElementById('total-row').classList.add('hidden');
    selectedTime = null;
    // Photo state ham tozalanadi
    selectedPhotoBase64 = null;
    if (photoInputCamera) photoInputCamera.value = '';
    if (photoInputGallery) photoInputGallery.value = '';
    photoPreviewWrap.classList.add('hidden');
    photoEmptyEl.classList.remove('hidden');
  });

  function formatDateHuman(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString(currentLang === 'ru' ? 'ru-RU' : 'uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  // If a service was pre-selected via gallery modal link, scroll handles it; select stays default.
});