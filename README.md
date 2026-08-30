# Onlayn do‘kon

React + Vite, Supabase va shadcn/ui asosida qurilgan onlayn do‘kon.

| Sahifa | Manzil | Kim ko‘ra oladi |
|---|---|---|
| Homepage | `/` | hamma |
| Product Page | `/product/:id` | hamma |
| Cart Page | `/cart` | hamma |
| Login Page | `/login` | hamma |
| Success Page | `/success` | hamma |
| Admin dashboard | `/admin` | **faqat login qilganlar** |

Savatcha Context API orqali boshqariladi va `localStorage`ga saqlanadi —
sahifa yangilansa ham yo‘qolmaydi.

---

## 1. Supabase loyihasini tayyorlash

**a) Loyiha yarating.** [supabase.com](https://supabase.com) → *New project*.
Region sifatida Frankfurt yoki Londonni tanlang — O‘zbekistondan eng tez
ishlaydigani shular.

**b) Jadvalni yarating.** Chap menyudan **SQL Editor** → *New query* →
`supabase/schema.sql` faylini to‘liq nusxalab qo‘ying → **Run**.

Bu buyruq `products` jadvalini, xavfsizlik qoidalarini va 6 ta namuna
mahsulotni yaratadi.

**c) Admin hisobini yarating.** **Authentication** → **Users** →
*Add user* → *Create new user*:

```
Email:    admin@dokon.uz          (o‘z emailingizni yozing)
Password: ...                      (kamida 6 ta belgi)
```

☑️ **Auto Confirm User** katagini albatta belgilang. Aks holda Supabase
tasdiqlash xati yuboradi va siz tizimga kira olmaysiz.

> Xohlasangiz, admin qo‘shmasdan ham saytdagi **Kirish → Ro‘yxatdan o‘ting**
> formasi orqali hisob yaratishingiz mumkin. Buning uchun **Authentication →
> Sign In / Providers → Email** bo‘limida *Confirm email* ni o‘chirib qo‘ying.

**d) Kalitlarni oling.** **Project Settings** → **API**:

| Supabase’dagi nomi | `.env` dagi nomi |
|---|---|
| Project URL | `VITE_SUPABASE_URL` |
| `anon` `public` | `VITE_SUPABASE_ANON_KEY` |

> `service_role` kalitini hech qachon frontendga qo‘ymang. U barcha xavfsizlik
> qoidalarini chetlab o‘tadi va brauzerdan ko‘rinib turadi.

---

## 2. Kompyuterda ishga tushirish

[Node.js 20+](https://nodejs.org/) kerak.

```bash
npm install

cp .env.example .env      # Windows: copy .env.example .env
# .env faylini oching va kalitlaringizni yozing

npm run dev
```

Sayt ochiladi: <http://localhost:5173>

---

## 3. GitHub’ga yuklash

```bash
git init
git add .
git commit -m "Onlayn do'kon: React + Supabase + shadcn/ui"
git branch -M main
git remote add origin https://github.com/FOYDALANUVCHI/onlayn-dokon.git
git push -u origin main
```

`.env` fayli `.gitignore` ichida — kalitlaringiz GitHub’ga tushmaydi.
Buni `git status` bilan tekshirib ko‘ring: ro‘yxatda `.env` ko‘rinmasligi kerak.

---

## 4. Vercel’ga joylash

1. [vercel.com](https://vercel.com) → **Add New** → **Project** → GitHub
   repozitoriyangizni tanlang.
2. Vercel Vite’ni o‘zi tanib oladi. Sozlamalarni o‘zgartirish shart emas:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Environment Variables** bo‘limiga ikkita o‘zgaruvchini qo‘shing:

   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | `https://xxxx.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOi...` |

4. **Deploy**.

> ⚠️ Eng ko‘p uchraydigan xato: `.env` faylini Vercel’ga qo‘shishni unutish.
> U holda sayt ochiladi-yu, lekin oq ekran ko‘rsatadi. Brauzerda F12 → Console
> ochsangiz, `VITE_SUPABASE_URL topilmadi` degan xabar turadi.

`vercel.json` fayli allaqachon qo‘shilgan. U bo‘lmasa, `/product/123` kabi
manzilni to‘g‘ridan-to‘g‘ri ochganda Vercel 404 qaytaradi — chunki bu React
Router ichidagi manzil, serverda bunday fayl yo‘q.

---

## 5. Ma’lumotlar bazasi tuzilishi

### `products` jadvali

| Ustun | Turi | Izoh |
|---|---|---|
| `id` | `uuid` | Asosiy kalit, `gen_random_uuid()` bilan avtomatik |
| `name` | `text` | Mahsulot nomi, bo‘sh bo‘lishi mumkin emas |
| `price` | `numeric(12,2)` | Narxi so‘mda, manfiy bo‘lishi mumkin emas |
| `image_url` | `text` | Rasm havolasi |
| `description` | `text` | To‘liq tavsif |
| `created_at` | `timestamptz` | Qo‘shilgan vaqti, `now()` bilan avtomatik |

Narx uchun `float` emas, `numeric` ishlatilgan. `float` da `0.1 + 0.2`
aniq `0.3` bermaydi va vaqt o‘tishi bilan narxlar siljib ketadi.

### Xavfsizlik qoidalari (RLS)

| Amal | Kimga ruxsat |
|---|---|
| `select` | `anon`, `authenticated` — do‘konni ko‘rish uchun login shart emas |
| `insert` | faqat `authenticated` |
| `update` | faqat `authenticated` |
| `delete` | faqat `authenticated` |

RLS yoqilmasa, `anon` kaliti bilan istalgan odam mahsulotlaringizni o‘chirib
yuborishi mumkin edi. Admin panelidagi himoya faqat frontendda — asosiy
himoya shu qoidalar.

### Foydalanuvchilar

Alohida jadval yaratilmagan. Supabase’ning o‘zida `auth.users` jadvali bor va
autentifikatsiya to‘liq shu orqali ishlaydi.

---

## 6. Loyiha tuzilishi

```
src/
  context/
    AuthContext.tsx     Supabase auth: kirish, chiqish, sessiyani kuzatish
    CartContext.tsx     Savatcha: Context API + localStorage
  components/
    ui/                 shadcn/ui komponentlari
    Header.tsx          Navigatsiya va savatchadagi mahsulotlar soni
    Layout.tsx          Har bir sahifadagi umumiy ramka
    ProductCard.tsx     Bosh sahifadagi mahsulot kartasi
    ProtectedRoute.tsx  /admin ni himoyalaydi
  pages/
    HomePage.tsx        Mahsulotlar ro‘yxati
    ProductPage.tsx     Bitta mahsulot + savatchaga qo‘shish
    CartPage.tsx        Savatcha, umumiy narx, sotib olish
    LoginPage.tsx       Kirish va ro‘yxatdan o‘tish
    SuccessPage.tsx     Xarid tugagani haqidagi xabar
    AdminPage.tsx       Mahsulot qo‘shish formasi
  lib/
    supabase.ts         Supabase ulanishi
    format.ts           Narxni "1 290 000 so‘m" ko‘rinishida yozish
supabase/
  schema.sql            Jadval, RLS qoidalari va namuna mahsulotlar
screenshots/            Topshiriq uchun skrinshotlar
```

Dizaynni o‘zgartirmoqchi bo‘lsangiz, `src/index.css` dagi rang
o‘zgaruvchilaridan boshlang. Butun sayt shulardan rang oladi.

---

## 7. Sotib olish jarayoni qanday ishlaydi

Topshiriq sharti:

> Agar foydalanuvchi login qilmagan bo‘lsa, Login Page sahifasiga o‘tadi.
> Agar foydalanuvchi login qilgan bo‘lsa, Success Page sahifasiga kiradi.

Amalda bu shunday bajarilgan:

```
Savatcha → "Sotib olish"
   │
   ├── login qilmagan → /login → kirgandan keyin /cart ga qaytadi
   │                             va xarid avtomatik yakunlanadi → /success
   │
   └── login qilgan   → /success
```

Login’dan keyin to‘g‘ridan-to‘g‘ri `/success` ga yuborilmaydi. Agar shunday
qilinsa, savatcha tozalanmay qolar va Success sahifasi buyurtma ro‘yxatini
ko‘rsata olmas edi — shuning uchun ikkala yo‘l ham bitta funksiyaga
(`completePurchase`) olib boradi.

---

## 8. Topshiriladigan ishlar

| Talab | Holati |
|---|---|
| GitHub havolasi | 3-bo‘limdan keyin oling |
| Vercel havolasi | 4-bo‘limdan keyin oling |
| Admin email va paroli | 1c-bo‘limda o‘zingiz yaratasiz |
| Jadval strukturasi | `supabase/schema.sql` + 5-bo‘lim |
| Skrinshotlar | `screenshots/` papkasida |

`screenshots/` papkasidagi rasmlar shu loyihaning ishlayotgan holatidan
olingan. Vercel’ga joylab bo‘lganingizdan keyin ularni o‘z saytingizdan
qayta olganingiz ma’qul — u holda skrinshotda o‘z mahsulotlaringiz va o‘z
manzilingiz ko‘rinadi.

---

## 9. Xatolar va yechimlari

**Oq ekran, konsolda `VITE_SUPABASE_URL topilmadi`**
`.env` fayli yaratilmagan yoki Vercel’da o‘zgaruvchilar qo‘shilmagan.
Vercel’da o‘zgaruvchi qo‘shgandan keyin loyihani **qayta deploy qiling** —
eski build eski qiymatlar bilan qurilgan.

**Mahsulotlar ko‘rinmayapti, lekin xato ham yo‘q**
`schema.sql` ishga tushirilmagan bo‘lishi mumkin. Supabase → **Table Editor**
da `products` jadvali va uning ichidagi qatorlarni tekshiring.

**Login qilaman, lekin "Email not confirmed" chiqadi**
Foydalanuvchi tasdiqlanmagan. Supabase → Authentication → Users → o‘sha
foydalanuvchi → *Confirm email*. Yoki yangi foydalanuvchini **Auto Confirm
User** belgisi bilan yarating.

**Admin panelda "new row violates row-level security policy"**
Sessiya tugagan. Saytdan chiqib, qaytadan kiring. Agar takrorlansa,
`schema.sql` dagi `insert` qoidasi yaratilganini tekshiring.

**`/product/...` manzilini to‘g‘ridan-to‘g‘ri ochsam 404**
`vercel.json` fayli repozitoriyada yo‘q yoki deploy’ga tushmagan.

---

## Keyingi qadamlar

Topshiriqda talab qilinmagan, lekin loyihani kuchaytiradigan narsalar:

1. **Buyurtmalarni saqlash.** Hozir "Sotib olish" hech qayerga yozilmaydi.
   `supabase/schema.sql` oxirida tayyor `orders` va `order_items` jadvallari
   izohga olingan holda turibdi.
2. **Alohida admin roli.** Hozir topshiriq shartiga ko‘ra har qanday login
   qilgan foydalanuvchi admin panelga kira oladi. Haqiqiy do‘konda `profiles`
   jadvali va `is_admin` ustuni kerak bo‘ladi.
3. **Rasmni yuklash.** Hozir rasm URL orqali kiritiladi. Supabase Storage
   fayl yuklash imkonini beradi.
4. **Qidiruv va kategoriyalar.** Mahsulotlar soni 20 dan oshsa kerak bo‘ladi.
#   o n l i n e - d o k o n  
 #   o n l i n e - d o k o n 2  
 