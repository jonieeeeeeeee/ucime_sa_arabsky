# Arabčina pre Slovákov · تعلّم العربية

Full-stack Next.js app na precvičovanie arabského písania pre slovenských študentov.

## Stack

- **Next.js 14** (App Router, TypeScript)
- **TailwindCSS** pre štýlovanie
- **Prisma ORM** + **Vercel Postgres** pre databázu
- **NextAuth.js** (CredentialsProvider) pre autentifikáciu
- **Anthropic API** pre AI generovanie slovíčok
- Canvas drawing s **Pointer Events API** (prst, Apple Pencil, myš)

---

## Lokálny vývoj

### 1. Klonovanie a inštalácia

```bash
git clone <tvoj-repo>
cd arabic-slovak-practice
npm install
```

### 2. Nastavenie `.env.local`

Skopíruj `.env.example` → `.env.local` a vyplň:

```env
# Vercel Postgres (alebo lokálna PostgreSQL)
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require"

# Vygeneruj: openssl rand -base64 32
NEXTAUTH_SECRET="super-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Z console.anthropic.com
ANTHROPIC_API_KEY="sk-ant-..."
```

### 3. Inicializácia databázy

```bash
npm run db:push   # vytvoriť tabuľky podľa schémy
```

### 4. Spustenie

```bash
npm run dev
# → http://localhost:3000
```

---

## Nasadenie na Vercel

### 1. Vytvor Vercel Postgres databázu

V Vercel dashboarde → **Storage** → **Create** → **Postgres**.  
Skopíruj `DATABASE_URL` a `DIRECT_URL` z panela.

### 2. Environment Variables na Vercel

V nastaveniach projektu → **Environment Variables** pridaj:

| Kľúč | Hodnota |
|------|---------|
| `DATABASE_URL` | z Vercel Postgres |
| `DIRECT_URL` | z Vercel Postgres |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://tvoj-projekt.vercel.app` |
| `ANTHROPIC_API_KEY` | z console.anthropic.com |

### 3. Deploy

```bash
npx vercel --prod
# alebo prepoj GitHub repo v Vercel dashboarde
```

### 4. Inicializácia DB po nasadení

```bash
npx vercel env pull .env.local   # stiahni env
npm run db:push                   # pushnúť schému
```

---

## Štruktúra projektu

```
src/
├── app/
│   ├── page.tsx              # hlavná stránka (cvičenie)
│   ├── login/page.tsx        # prihlásenie
│   ├── register/page.tsx     # registrácia
│   ├── dashboard/page.tsx    # dashboard progresu
│   └── api/
│       ├── auth/             # NextAuth + registrácia
│       ├── progress/         # písmená, slovíčka, kresby, reset
│       └── words/            # AI generovanie slovíčok
├── components/
│   ├── PracticeClient.tsx    # hlavný cvičebný UI
│   ├── canvas/               # DrawingCanvas (pointer events)
│   ├── letters/              # LetterPicker (grid klikateľných písmen)
│   ├── vocabulary/           # VocabPanel
│   ├── dashboard/            # DashboardClient
│   └── ui/                   # Navbar, Providers
├── hooks/
│   └── useProgress.ts        # hook na sync progresu do DB
└── lib/
    ├── arabic-data.ts        # všetky písmená a slovíčka
    ├── auth.ts               # NextAuth config
    └── prisma.ts             # Prisma singleton
```

---

## Funkcie

- ✒ **Kreslenie** – prst, Apple Pencil (tlak citlivosť), myš
- 🔤 **Letter Picker** – klikateľná mriežka všetkých 30 arabských písmen
- 📖 **Slovná zásoba** – 20 zabudovaných + AI generovanie ďalších
- 👁 **Ghost model** – polopriesvitný vzor pod plátnom
- 💾 **Ukladanie kresieb** – PNG stiahnutie + uloženie do DB
- 📊 **Dashboard** – progress písmen, naučené slovíčka, galéria kresieb
- 🔐 **Autentifikácia** – registrácia/prihlásenie, JWT session
- ✨ **AI slovíčka** – načítanie nových tematických slov cez Anthropic API
