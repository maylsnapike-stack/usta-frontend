# 4EVER One — Backend (Node.js + Express + MongoDB)

## Ishga tushirish

```bash
cd backend
npm install
cp .env.example .env
```

`.env` faylini oching va to'ldiring:

1. **MONGODB_URI** — [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) da bepul cluster yarating,
   "Connect → Drivers" bo'limidan ulanish satrini oling.
2. **JWT_SECRET** — terminalda generatsiya qiling:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
3. **CLIENT_URL** — frontend qaysi manzilda ishlasa, o'shani yozing (masalan Live Server: `http://127.0.0.1:5500`)
4. **TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID** — pastga qarang
5. **SEED_ADMIN_USERNAME / SEED_ADMIN_PASSWORD** — birinchi admin login/paroli

So'ng:

```bash
npm run seed:admin        # birinchi admin hisobini yaratadi
node utils/seedServices.js  # xizmatlar/uslublar ro'yxatini bazaga yozadi
npm run dev                # serverni ishga tushiradi (http://localhost:5000)
```

## Telegram bot sozlash

1. Telegram'da **@BotFather** ga yozing → `/newbot` → nom bering → sizga **BOT_TOKEN** beradi
2. O'zingiz yaratgan botga `/start` deb yozing
3. Brauzerda oching: `https://api.telegram.org/bot<TOKEN>/getUpdates`
4. Javobdagi `"chat":{"id": ... }` qiymati — sizning **CHAT_ID**
5. Ikkalasini ham `.env` ga yozing — boshqa hech narsa qilish shart emas,
   har bir yangi buyurtmada avtomatik xabar keladi.

## API yo'llari

| Metod | Yo'l | Kirish |
|---|---|---|
| GET | `/api/health` | Ochiq |
| GET | `/api/services` | Ochiq |
| POST | `/api/bookings` | Ochiq (limitlangan) |
| GET | `/api/bookings/availability?date=YYYY-MM-DD` | Ochiq |
| POST | `/api/auth/login` | Ochiq (limitlangan) |
| GET | `/api/admin/bookings` | Faqat admin (token) |
| PATCH | `/api/admin/bookings/:id/status` | Faqat admin |
| DELETE | `/api/admin/bookings/:id` | Faqat admin |
| GET | `/api/admin/stats` | Faqat admin |
| POST/PUT/DELETE | `/api/services` | Faqat admin |

Admin yo'llariga so'rov yuborishda header qo'shing:
`Authorization: Bearer <login orqali olingan token>`

## Xavfsizlik bo'yicha nima qilingan

- **Parollar** — hech qachon ochiq matnda saqlanmaydi, `bcrypt` bilan hash qilinadi (cost 12)
- **JWT** — admin panel uchun, muddati cheklangan (`.env` orqali sozlanadi)
- **Login qulflash** — 5 marta noto'g'ri urinishdan so'ng hisob 15 daqiqaga bloklanadi
- **Rate limiting** — umumiy API, booking, va login uchun alohida limitlar (brute-force va spam'ga qarshi)
- **Helmet** — xavfsizlik HTTP headerlari
- **CORS** — faqat `.env` da ko'rsatilgan frontend manzilidan so'rovlarga ruxsat
- **Mongo sanitize** — `$gt`, `$where` kabi NoSQL-injection urinishlari tozalanadi
- **HPP** — parametrlarni takrorlash orqali hujumlardan himoya
- **Validatsiya** — har bir kirish maydoni (`express-validator`) serverda qayta tekshiriladi — frontend validatsiyasiga ishonilmaydi
- **Narx serverda hisoblanadi** — mijoz brauzerdan yuborgan narx hech qachon ishonch bilan qabul qilinmaydi, backend bazadan o'zi hisoblaydi
- **Ikki marta band qilishning oldi bazada olinadi** — `Booking` kolleksiyasida `(date, time)` uchun unique indeks bor, shuning uchun bir vaqtda ikkita so'rov kelsa ham faqat bittasi saqlanadi
- **Xatoliklar** — production rejimida ichki xato tafsilotlari (stack trace) mijozga hech qachon yuborilmaydi, faqat serverning o'z logiga yoziladi
- **`.env` fayli** — `.gitignore` ichida, git'ga hech qachon yuborilmaydi

## Production'ga chiqarishdan oldin tekshiring

- [ ] `.env` dagi barcha "CHANGE_THIS" qiymatlarini almashtirdingizmi?
- [ ] `NODE_ENV=production` qilib qo'yildimi?
- [ ] Server HTTPS orqali ishlaydimi (Render/Railway/VPS + nginx + Let's Encrypt)?
- [ ] MongoDB Atlas'da faqat kerakli IP manzillarga ruxsat berilganmi (Network Access)?
- [ ] Admin paroli kuchli (kamida 12+ belgi, tasodifiy)mi?
