# Online Do'kon 🛒

Vite + React + TypeScript + Tailwind + **shadcn/ui** asosida qurilgan onlayn do'kon.
Autentifikatsiya va ma'lumotlar bazasi — **Supabase**. Savatcha — **React Context API + localStorage**.

---

## Admin kirish (login / parol)

| | Email | Parol |
|---|---|---|
| **Haqiqiy admin** (Supabase) | `okeyo7016@gmail.com` | `Nuri344xan` |
| **Demo admin** (`.env` bo'sh bo'lsa) | `admin@shop.uz` | `admin123` |

> Haqiqiy admin: shu email/parol bilan saytdan ro'yxatdan o'ting, keyin Supabase SQL Editor'da:
> `update public.profiles set role='admin' where email='okeyo7016@gmail.com';`
> (Batafsil — 2-bo'lim.)

---

## Rollar

| Rol | Kim | Huquqlar |
|---|---|---|
| **admin** | Faqat **1 kishi** (SQL orqali tayinlanadi, DB darajasida cheklangan) | Mahsulot qo'shish/tahrirlash + **sotuvchilarni boshqarish** |
| **seller** (sotuvchi) | Admin panel orqali admin tayinlaydi | Mahsulot qo'shish/tahrirlash |
| **customer** (mijoz) | Saytdan **o'zi ro'yxatdan o'tadi** | Faqat xarid qilish |

Yangi ro'yxatdan o'tган har kim avtomatik **customer** bo'ladi.

---

## Sahifalar

| Sahifa | Yo'l | Tavsif |
|---|---|---|
| Homepage | `/` | Barcha mahsulotlar karta ko'rinishida (nom, narx, rasm) |
| Product Page | `/product/:id` | Mahsulot nomi, rasmi, narxi, to'liq tavsifi + "Savatchaga qo'shish" |
| Cart Page | `/cart` | Savatcha, umumiy narx, "Sotib olish" |
| Login | `/login` | Email + parol |
| Register | `/register` | Email + parol + parol tasdig'i (kod/OTP yo'q) |
| Success | `/success` | "Tabriklaymiz! Sizning buyurtmangiz..." (faqat login qilinganlar) |
| Admin panel | `/admin` | Mahsulot qo'shish (admin + sotuvchi) · Sotuvchilar boshqaruvi (faqat admin) |

**Himoya:**
- `/admin` — faqat `admin` yoki `seller` (aks holda "Ruxsat yo'q")
- Sotuvchilar bo'limi — faqat `admin`
- `/success` — faqat login qilinganlar
- Login qilmagan foydalanuvchi savatchada "Sotib olish"ни bossa → `/login`
- DB (RLS): mahsulot yozish faqat `admin`/`seller`, o'qish — hammaga

### DEMO REJIM
`.env` bo'sh bo'lsa, sayt localStorage bilan ishlaydi (Supabase'siz sinash uchun).
Demo admin: `admin@shop.uz` / `admin123`. Demo sotuvchilar ham qo'llab-quvvatlanadi.

---

## 1. Lokal ishga tushirish

```bash
npm install
cp .env.example .env      # .env ichini Supabase kalitlari bilan to'ldiring
npm run dev               # http://localhost:5173
```

Build: `npm run build` · Preview: `npm run preview`

---

## 2. Supabase'ni sozlash

1. **supabase.com** → **New project** → parol va region tanlang.
2. **Project Settings → API** → nusxa oling:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon`/`publishable` key → `VITE_SUPABASE_ANON_KEY`
3. Loyiha ildizida `.env`:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_xxx
   ```
4. **SQL Editor → New query** → [`supabase/schema.sql`](supabase/schema.sql) ni to'liq qo'ying → **Run**.
   Bu `products` + `profiles` jadvallari, trigger, `is_admin()`/`is_staff()` funksiyalari va
   RLS siyosatlarini yaratadi.
5. **Authentication → Sign In / Providers → Email** → **"Confirm email"** ni **o'chiring**
   (ro'yxatdan o'tishda email tasdiqlash so'ralmasligi uchun).
6. **Adminни tayinlang:** shu email bilan saytdan ro'yxatdan o'ting, so'ng SQL Editor'da:
   ```sql
   update public.profiles set role = 'admin'
   where email = 'okeyo7016@gmail.com';
   ```
   Tekshirish: `select email, role from public.profiles order by role;`

> `service_role` kaliti frontendда **ishlatilmaydi** va Git'ga yuklanmaydi. Faqat public
> (anon/publishable) kalit ishlatiladi — yozishни RLS + `is_staff()` himoya qiladi.

### Sotuvchi qo'shish
1. Sotuvchi bo'ladigan odam saytdan oddiy ro'yxatdan o'tadi (customer bo'ladi).
2. Admin **/admin → "Sotuvchilar"** bo'limida uning emailini kiritadi → "Sotuvchi qilish".
3. (Yoki qo'lda: `update public.profiles set role='seller' where email='...';`)

---

## 3. Ma'lumotlar bazasi tuzilishi

### `products`
| Ustun | Tur | Izoh |
|---|---|---|
| `id` | `uuid` | PK, `gen_random_uuid()` |
| `name` | `text` | NOT NULL |
| `price` | `numeric` | `>= 0`, NOT NULL |
| `image_url` | `text` | NOT NULL |
| `description` | `text` | NOT NULL |
| `created_at` | `timestamptz` | `now()` |

### `profiles`  (har bir `auth.users` uchun 1 qator)
| Ustun | Tur | Izoh |
|---|---|---|
| `id` | `uuid` | PK → `auth.users(id)` on delete cascade |
| `email` | `text` | |
| `role` | `text` | `admin` \| `seller` \| `customer` (default `customer`) |
| `created_at` | `timestamptz` | `now()` |

- **Trigger** `on_auth_user_created` — signup'да avtomatik `profiles` qatori (`customer`).
- **Unique index** `profiles_single_admin` — DB darajasida faqat **1 ta** `admin`.
- **RLS** `profiles`: har kim o'zini ko'radi; admin hammani ko'radi; faqat admin `role`ни
  o'zgartiradi va API orqali hech qachon `admin` qila olmaydi.
- **RLS** `products`: `select` — hammaga; `insert/update/delete` — `is_staff()` (admin/seller).

To'liq SQL — [`supabase/schema.sql`](supabase/schema.sql).

---

## 4. GitHub'ga yuklash

```bash
git init
git add .
git commit -m "Online do'kon"
git branch -M main
git remote add origin https://github.com/<foydalanuvchi>/online-dokon.git
git push -u origin main
```

`.gitignore` `node_modules`, `dist`, `.env` ni chiqarib tashlaydi.

---

## 5. Vercel'ga deploy

1. **vercel.com** → **Add New → Project** → repozitoriyni **Import**.
2. Framework: **Vite** (avtomatik). Build: `npm run build`, Output: `dist`.
3. **Environment Variables** (Production/Preview/Development):
   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | `https://xxxx.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | `sb_publishable_xxx` |
4. **Deploy**. Har `git push` avtomatik qayta deploy qiladi.
5. Supabase → **Authentication → URL Configuration → Site URL** ga Vercel domenини qo'shing.

[`vercel.json`](vercel.json) SPA rewrite'ни ta'minlaydi (`/product/123` to'g'ridan-to'g'ri ochilganда 404 bermaydi).

---

## 6. Topshiriladigan ishlar

- [ ] **GitHub havolasi**
- [ ] **Vercel havolasi**
- [ ] **Admin email + parol** — yuqoridagi "Admin kirish" jadvali
- [ ] **Jadval strukturasi** — 3-bo'lim + [`supabase/schema.sql`](supabase/schema.sql)
- [ ] **Skrinshotlar** — Homepage, Product Page, Cart Page, Admin Dashboard, Success Page

---

## Loyiha tuzilishi

```
src/
├── components/
│   ├── ui/                 # shadcn: button, card, input, label, textarea, badge, separator, skeleton
│   ├── Navbar.tsx
│   ├── ProductCard.tsx
│   └── ProtectedRoute.tsx  # requireStaff / requireAdmin
├── context/
│   ├── AuthContext.tsx     # user, role, isAdmin, isStaff (+ demo fallback)
│   └── CartContext.tsx     # savatcha, localStorage
├── lib/
│   ├── supabase.ts         # klient + isDemo
│   ├── api.ts              # getProducts / getProduct / addProduct
│   ├── sellers.ts          # getSellers / addSellerByEmail / removeSeller
│   └── utils.ts            # cn(), formatPrice()
├── pages/
│   ├── HomePage.tsx  ProductPage.tsx  CartPage.tsx
│   ├── LoginPage.tsx  RegisterPage.tsx  SuccessPage.tsx
│   └── AdminDashboard.tsx  # mahsulot formasi + Sotuvchilar boshqaruvi
├── App.tsx
└── main.tsx
supabase/schema.sql
```
