# LocalLens MVP

> A full-stack, location-aware recommendation platform for discovering trusted local places — doctors, restaurants, attractions, and more.

---

## Project Structure

```
X Recomendar/
├── client/          # React + Vite + TailwindCSS frontend
├── server/          # Node.js + Express + Prisma backend
└── render.yaml      # Render deployment config
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, TailwindCSS 4 |
| Routing | React Router DOM v7 |
| Maps | Leaflet.js + OpenStreetMap |
| Backend | Node.js + Express 5 |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT (separate user/admin tokens) |
| Images | Cloudinary |
| Email | SendGrid |
| Deployment | Render (backend) |

---

## Quick Start

### 1. Backend Setup

```bash
cd server
cp .env.example .env
# Fill in all environment variables in .env
npm install
npx prisma migrate dev --name init
npm run dev
```

Server runs on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Client runs on `http://localhost:5173`

---

## Environment Variables

See `server/.env.example` for all required variables:

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET`, `JWT_REFRESH_SECRET` — User JWT secrets
- `ADMIN_JWT_SECRET` — Admin JWT secret
- `CLOUDINARY_*` — Cloudinary credentials
- `SENDGRID_API_KEY` — SendGrid API key
- `CLIENT_URL` — Frontend URL (for CORS + email links)

---

## Creating the First Admin

Since there's no admin registration UI (by design), create the first admin directly in the database:

```bash
cd server
node -e "
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
bcrypt.hash('your-admin-password', 12).then(hash => {
  return prisma.adminUser.create({
    data: { name: 'Admin', email: 'admin@locallens.app', passwordHash: hash }
  });
}).then(a => { console.log('Admin created:', a.email); process.exit(0); });
"
```

Then log in at `/admin/login`.

---

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/auth/me`

### Listings
- `GET /api/listings?category=&city=&lat=&lng=&radius=&minRating=&priceLevel=&openNow=&sort=&page=&limit=`
- `GET /api/listings/:id`

### Search & Recommendations
- `GET /api/search?q=&categoryId=&lat=&lng=`
- `GET /api/search/recommendations?lat=&lng=&radius=&limit=`

### Reviews
- `GET /api/listings/:id/reviews`
- `POST /api/listings/:id/reviews` (auth)
- `PUT /api/reviews/:id` (owner)
- `DELETE /api/reviews/:id` (owner)

### Favorites
- `POST /api/favorites` `{ listingId }` (toggle)
- `GET /api/favorites/check/:listingId`

### User Profile
- `GET /api/users/me`
- `PUT /api/users/me` (multipart)
- `GET/PUT /api/users/me/preferences`
- `GET /api/users/me/favorites`

### Admin
- `POST /api/admin/auth/login`
- `GET /api/admin/stats`
- `GET/DELETE /api/admin/users/:id`
- `GET/POST/PUT/DELETE /api/admin/listings`
- `GET/DELETE /api/admin/reviews/:id`
- `GET/POST/PUT/DELETE /api/admin/categories`

---

## Recommendation Algorithm

Listings are scored using a weighted formula:

```
score = 0.40 × rating_score
      + 0.20 × popularity_score (review count)
      + 0.20 × preference_match (user prefs vs listing)
      + 0.10 × proximity_score
      + 0.10 × trending_score (interactions in last 7 days)
```

Recommendation labels: **Top Rated**, **Trending**, **Matches Your Taste**, **Nearby**, **Popular**

---

## Deployment (Render)

1. Push to GitHub
2. Create a new Render Web Service pointing to this repo
3. Set build command: `cd server && npm install && npx prisma generate`
4. Set start command: `cd server && node server.js`
5. Add all environment variables from `.env.example`
6. For the frontend, deploy the `client/` folder to Vercel with:
   - Build: `npm run build`
   - Output: `dist`
   - Set `VITE_API_URL` to your Render service URL

---

## Features

- ✅ User authentication (register, login, JWT refresh, password reset via email)
- ✅ Admin authentication (separate entity, separate JWT)
- ✅ User profiles with Cloudinary image upload
- ✅ User preferences (cuisines, budget, distance, dietary, medical)
- ✅ Listings with 10 categories
- ✅ Location-based filtering (Haversine distance)
- ✅ Search by name, category, city
- ✅ Filters: rating, price, open now, distance
- ✅ Personalized recommendation engine
- ✅ Reviews (create, edit, delete) with live rating recalculation
- ✅ Favorites (toggle, persist)
- ✅ User interaction tracking (VIEW, SAVE, SEARCH, REVIEW)
- ✅ Admin dashboard with stats
- ✅ Admin CRUD: listings, categories, users, reviews
- ✅ Leaflet.js + OpenStreetMap integration
- ✅ Mobile-responsive design
- ✅ Dark theme with glassmorphism
